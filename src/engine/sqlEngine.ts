import type { Mission, QueryResultTable, ValidationFeedback } from '../types/sql';
import { DATASETS, type DatasetDefinition } from '../data/datasets';

// Minimal typing for sql.js loaded via public/sql-wasm.js or module
interface SqlJsDatabase {
  run(sql: string): SqlJsDatabase;
  exec(sql: string): { columns: string[]; values: (string | number | null | Uint8Array)[][] }[];
  close(): void;
}

interface SqlJsStatic {
  Database: new () => SqlJsDatabase;
}

let sqlJsPromise: Promise<SqlJsStatic> | null = null;

type InitSqlJsFn = (config?: { locateFile?: (file: string) => string }) => Promise<SqlJsStatic>;

function loadSqlJsScript(): Promise<InitSqlJsFn> {
  return new Promise((resolve, reject) => {
    const win = window as unknown as { initSqlJs?: InitSqlJsFn };
    if (typeof win.initSqlJs === 'function') {
      resolve(win.initSqlJs);
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>('script[src="/sql-wasm.js"]');
    if (existing) {
      existing.addEventListener('load', () => {
        if (typeof win.initSqlJs === 'function') resolve(win.initSqlJs);
        else reject(new Error('No se pudo inicializar initSqlJs desde /sql-wasm.js'));
      });
      existing.addEventListener('error', () => reject(new Error('Error cargando /sql-wasm.js')));
      return;
    }
    const script = document.createElement('script');
    script.src = '/sql-wasm.js';
    script.async = true;
    script.onload = () => {
      if (typeof win.initSqlJs === 'function') resolve(win.initSqlJs);
      else reject(new Error('No se pudo inicializar initSqlJs desde /sql-wasm.js'));
    };
    script.onerror = () => reject(new Error('Error cargando /sql-wasm.js'));
    document.head.appendChild(script);
  });
}

export async function initSqlEngine(): Promise<SqlJsStatic> {
  if (!sqlJsPromise) {
    sqlJsPromise = (async () => {
      const initSqlJs = await loadSqlJsScript();
      return initSqlJs({
        locateFile: (file: string) => `/${file}`,
      });
    })();
  }
  return sqlJsPromise;
}

function createFreshDb(SQL: SqlJsStatic, datasetId: DatasetDefinition['id']): SqlJsDatabase {
  const db = new SQL.Database();
  db.run(DATASETS[datasetId].seedSql);
  return db;
}

export async function runSandboxQuery(
  datasetId: DatasetDefinition['id'],
  sql: string
): Promise<{ result?: QueryResultTable; allResults?: QueryResultTable[]; executionTimeMs: number; error?: string; affectedNotice?: string }> {
  const start = performance.now();
  try {
    const SQL = await initSqlEngine();
    const db = createFreshDb(SQL, datasetId);
    try {
      const results = db.exec(sql);
      const executionTimeMs = Math.max(1, Math.round(performance.now() - start));
      if (results.length === 0) {
        return {
          executionTimeMs,
          affectedNotice: 'Consulta ejecutada correctamente (sin filas devueltas).',
        };
      }
      const last = results[results.length - 1];
      return {
        result: { columns: last.columns, values: last.values },
        allResults: results.map((r) => ({ columns: r.columns, values: r.values })),
        executionTimeMs,
      };
    } finally {
      db.close();
    }
  } catch (err) {
    return {
      executionTimeMs: Math.max(1, Math.round(performance.now() - start)),
      error: translateSqlError(err instanceof Error ? err.message : String(err)),
    };
  }
}

export async function getTablePreview(
  datasetId: DatasetDefinition['id'],
  tableName: string
): Promise<QueryResultTable | null> {
  const res = await runSandboxQuery(datasetId, `SELECT * FROM ${tableName} LIMIT 8;`);
  return res.result ?? null;
}

export async function getExpectedResultForMission(mission: Mission): Promise<QueryResultTable | undefined> {
  const SQL = await initSqlEngine();
  const db = createFreshDb(SQL, mission.datasetId);
  try {
    if (mission.verificationQuery) {
      db.run(mission.solutionSql);
      const res = db.exec(mission.verificationQuery);
      return res[res.length - 1];
    }
    const res = db.exec(mission.solutionSql);
    return res[res.length - 1];
  } finally {
    db.close();
  }
}

function normalizeCell(val: string | number | null | Uint8Array): string {
  if (val === null || val === undefined) return '__NULL__';
  if (typeof val === 'number') {
    // Round floats to 2 decimal places for safe comparison across SQL dialects/rounding
    return Number.isInteger(val) ? String(val) : val.toFixed(2);
  }
  if (val instanceof Uint8Array) return Array.from(val).join(',');
  return String(val).trim();
}

function serializeRow(row: (string | number | null | Uint8Array)[]): string {
  return JSON.stringify(row.map(normalizeCell));
}

function compareResults(
  userRes: QueryResultTable,
  expectedRes: QueryResultTable,
  orderMatters: boolean
): { match: boolean; details: string[] } {
  const details: string[] = [];

  if (userRes.columns.length !== expectedRes.columns.length) {
    details.push(
      `Número de columnas incorrecto: obtuviste ${userRes.columns.length} (${userRes.columns.join(', ')}), pero se esperaban ${expectedRes.columns.length} (${expectedRes.columns.join(', ')}).`
    );
    return { match: false, details };
  }

  const userColsLower = userRes.columns.map((c) => c.toLowerCase());
  const expColsLower = expectedRes.columns.map((c) => c.toLowerCase());
  const colsMismatch = userColsLower.some((c, i) => c !== expColsLower[i]);
  if (colsMismatch) {
    details.push(
      `Los nombres o el orden de las columnas no coinciden. Obtuviste: [${userRes.columns.join(', ')}]. Esperado: [${expectedRes.columns.join(', ')}].`
    );
    return { match: false, details };
  }

  if (userRes.values.length !== expectedRes.values.length) {
    details.push(
      `Cantidad de filas distinta: obtuviste ${userRes.values.length} fila(s), pero se esperaban ${expectedRes.values.length}.`
    );
    return { match: false, details };
  }

  const userRows = userRes.values.map(serializeRow);
  const expRows = expectedRes.values.map(serializeRow);

  if (orderMatters) {
    for (let i = 0; i < expRows.length; i++) {
      if (userRows[i] !== expRows[i]) {
        const sortedUser = [...userRows].sort();
        const sortedExp = [...expRows].sort();
        if (JSON.stringify(sortedUser) === JSON.stringify(sortedExp)) {
          details.push('¡Tienes exactamente los datos correctos, pero el orden (ORDER BY) no coincide con lo solicitado!');
        } else {
          details.push(`Los valores en la fila ${i + 1} no coinciden con el resultado esperado.`);
        }
        return { match: false, details };
      }
    }
    return { match: true, details: [] };
  } else {
    const sortedUser = [...userRows].sort();
    const sortedExp = [...expRows].sort();
    for (let i = 0; i < sortedExp.length; i++) {
      if (sortedUser[i] !== sortedExp[i]) {
        details.push('El contenido de las filas no coincide con el resultado esperado. Revisa tus filtros o cálculos.');
        return { match: false, details };
      }
    }
    return { match: true, details: [] };
  }
}

export async function validateMissionQuery(
  mission: Mission,
  userSql: string
): Promise<ValidationFeedback> {
  const start = performance.now();
  const trimmed = userSql.trim();
  if (!trimmed) {
    return {
      passed: false,
      message: 'Escribe una consulta SQL antes de ejecutar.',
      executionTimeMs: 0,
    };
  }

  try {
    const SQL = await initSqlEngine();

    // 1. Run expected solution on fresh DB
    const expectedDb = createFreshDb(SQL, mission.datasetId);
    let expectedResult: QueryResultTable | undefined;
    try {
      if (mission.verificationQuery) {
        expectedDb.run(mission.solutionSql);
        const res = expectedDb.exec(mission.verificationQuery);
        expectedResult = res[res.length - 1];
      } else {
        const res = expectedDb.exec(mission.solutionSql);
        expectedResult = res[res.length - 1];
      }
    } finally {
      expectedDb.close();
    }

    // 2. Run user SQL on fresh DB
    const userDb = createFreshDb(SQL, mission.datasetId);
    let userResult: QueryResultTable | undefined;
    try {
      if (mission.verificationQuery) {
        userDb.run(trimmed);
        const res = userDb.exec(mission.verificationQuery);
        userResult = res[res.length - 1];
      } else {
        const res = userDb.exec(trimmed);
        userResult = res[res.length - 1];
      }
    } finally {
      userDb.close();
    }

    const executionTimeMs = Math.max(1, Math.round(performance.now() - start));

    if (!userResult) {
      return {
        passed: false,
        message: 'Tu consulta se ejecutó, pero no devolvió ninguna tabla de resultados.',
        expectedResult,
        executionTimeMs,
      };
    }

    if (!expectedResult) {
      return {
        passed: true,
        message: '¡Misión completada!',
        userResult,
        executionTimeMs,
      };
    }

    // Optional keyword check (e.g. ensure they practiced CTE or JOIN when requested)
    const missingKeywords: string[] = [];
    if (mission.requiredKeywords && mission.requiredKeywords.length > 0) {
      const upperSql = trimmed.toUpperCase();
      for (const kw of mission.requiredKeywords) {
        if (!upperSql.includes(kw.toUpperCase())) {
          missingKeywords.push(kw);
        }
      }
    }

    const comparison = compareResults(userResult, expectedResult, Boolean(mission.orderMatters));

    if (!comparison.match) {
      return {
        passed: false,
        message: 'Casi lo logras, pero el resultado aún no coincide.',
        details: comparison.details,
        userResult,
        expectedResult,
        executionTimeMs,
      };
    }

    if (missingKeywords.length > 0) {
      return {
        passed: false,
        message: 'El resultado coincide, pero esta misión busca practicar una cláusula específica.',
        details: [`Intenta resolverlo utilizando: ${missingKeywords.join(', ')}.`],
        userResult,
        expectedResult,
        executionTimeMs,
      };
    }

    return {
      passed: true,
      message: '¡Misión superada! Tu consulta SQL es exacta y eficiente.',
      userResult,
      expectedResult,
      executionTimeMs,
    };
  } catch (err) {
    return {
      passed: false,
      message: 'Error de sintaxis o ejecución en tu consulta SQL.',
      error: translateSqlError(err instanceof Error ? err.message : String(err)),
      executionTimeMs: Math.max(1, Math.round(performance.now() - start)),
    };
  }
}

export function translateSqlError(rawError: string): string {
  const msg = rawError.trim();
  if (msg.includes('no such table:')) {
    const table = msg.split('no such table:')[1]?.trim();
    return `No existe la tabla "${table}". Revisa el Explorador de Esquema a la derecha para ver los nombres exactos.`;
  }
  if (msg.includes('no such column:')) {
    const col = msg.split('no such column:')[1]?.trim();
    return `No existe la columna "${col}". Verifica la ortografía (y si usaste comillas simples para texto en lugar de dobles).`;
  }
  if (msg.includes('syntax error')) {
    return `Error de sintaxis cerca de: ${msg}. Revisa comas, paréntesis, palabras clave o punto y coma.`;
  }
  if (msg.includes('ambiguous column name:')) {
    const col = msg.split('ambiguous column name:')[1]?.trim();
    return `La columna "${col}" existe en más de una tabla del JOIN. Prefíjala con el nombre o alias de la tabla (ej. c.${col}).`;
  }
  return `Error SQLite: ${msg}`;
}
