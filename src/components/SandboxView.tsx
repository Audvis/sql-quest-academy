import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Database } from 'lucide-react';
import { DATASETS, type DatasetDefinition } from '../data/datasets';
import { runSandboxQuery } from '../engine/sqlEngine';
import type { QueryResultTable } from '../types/sql';
import { ResultTable } from './ResultTable';
import { SchemaExplorer } from './SchemaExplorer';
import { SqlEditor } from './SqlEditor';

interface SandboxViewProps {
  initialDatasetId?: DatasetDefinition['id'];
  initialSql?: string;
}

const DEFAULT_QUERIES: Record<DatasetDefinition['id'], string> = {
  academy:
    'SELECT casa, COUNT(*) AS alumnos, ROUND(AVG(creditos), 1) AS promedio\nFROM estudiantes\nGROUP BY casa\nORDER BY promedio DESC;',
  ecommerce:
    'SELECT c.nombre, COUNT(p.id) AS pedidos, COALESCE(SUM(p.total), 0) AS total_gastado\nFROM clientes c\nLEFT JOIN pedidos p ON c.id = p.cliente_id\nGROUP BY c.id, c.nombre\nORDER BY total_gastado DESC;',
  analytics:
    'SELECT region, vendedor, mes, monto,\n  SUM(monto) OVER (PARTITION BY vendedor ORDER BY mes) AS acumulado\nFROM ventas_mensuales\nORDER BY vendedor, mes;',
};

export function SandboxView({ initialDatasetId = 'academy', initialSql }: SandboxViewProps) {
  const [datasetId, setDatasetId] = useState<DatasetDefinition['id']>(initialDatasetId);
  const [sql, setSql] = useState<string>(initialSql ?? DEFAULT_QUERIES[initialDatasetId]);
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<QueryResultTable | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [notice, setNotice] = useState<string | undefined>();
  const [execTime, setExecTime] = useState<number | null>(null);

  useEffect(() => {
    if (initialSql) {
      setDatasetId(initialDatasetId);
      setSql(initialSql);
    }
  }, [initialDatasetId, initialSql]);

  const handleRun = async () => {
    setIsRunning(true);
    setError(undefined);
    setNotice(undefined);
    const res = await runSandboxQuery(datasetId, sql);
    setIsRunning(false);
    setExecTime(res.executionTimeMs);
    if (res.error) {
      setError(res.error);
      setResult(undefined);
    } else {
      setResult(res.result);
      setNotice(res.affectedNotice);
    }
  };

  const handleDatasetChange = (nextId: DatasetDefinition['id']) => {
    setDatasetId(nextId);
    setSql(DEFAULT_QUERIES[nextId]);
    setResult(undefined);
    setError(undefined);
    setNotice(undefined);
  };

  const handleInsertSnippet = (text: string) => {
    setSql((prev) => `${prev}${prev.endsWith(' ') || prev.endsWith('\n') || prev === '' ? '' : ' '}${text}`);
  };

  return (
    <div className="flex flex-col lg:h-[calc(100vh-52px)] lg:overflow-hidden">
      {/* Dataset Switcher Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1F2530] bg-[#0D1015] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-widest text-[#C6F135]">
            Laboratorio SQL
          </span>
          <span className="text-[#2C3545]">·</span>
          <span className="text-xs text-[#7F8A9C]">SQLite WebAssembly en vivo</span>
        </div>

        <div className="flex items-center gap-1.5">
          {(Object.keys(DATASETS) as DatasetDefinition['id'][]).map((id) => {
            const active = datasetId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleDatasetChange(id)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'border-[#C6F135]/50 bg-[#C6F135]/10 text-[#C6F135]'
                    : 'border-[#1F2530] bg-[#090B0E] text-[#8B95A5] hover:text-[#F2F4F8]'
                }`}
              >
                <Database className="h-3 w-3" />
                {DATASETS[id].name.split(' ')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Split Workspace */}
      <div className="flex flex-1 flex-col lg:flex-row lg:overflow-hidden">
        <div className="flex min-w-0 flex-1 flex-col lg:overflow-hidden">
          <div className="flex min-h-[240px] flex-1 flex-col border-b border-[#1F2530] lg:h-[52%] lg:flex-none">
            <SqlEditor
              value={sql}
              onChange={setSql}
              onRun={handleRun}
              onReset={() => setSql(DEFAULT_QUERIES[datasetId])}
              isRunning={isRunning}
              runLabel="Ejecutar SQL"
              fileName={`${datasetId}_sandbox.sql`}
              embedded
            />
          </div>

          <div className="flex min-h-[220px] flex-1 flex-col bg-[#0B0E13] lg:overflow-hidden">
            <div className="flex h-9 shrink-0 items-center justify-between border-b border-[#1F2530] bg-[#0F1217] px-3.5">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#98A2B3]">
                Salida
              </span>
              {execTime !== null && (
                <span className="flex items-center gap-1 font-mono text-[11px] text-[#6B7688] tabular-nums">
                  <Clock className="h-3 w-3" /> {execTime} ms
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3.5">
              {error && (
                <div className="flex items-start gap-2 border-l-2 border-[#FB7185] bg-[#161116] px-3.5 py-2.5 text-xs text-[#FDA4AF]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FB7185]" />
                  <span className="font-mono">{error}</span>
                </div>
              )}

              {notice && !error && (
                <div className="flex items-center gap-2 border-l-2 border-[#C6F135] bg-[#121614] px-3.5 py-2.5 text-xs text-[#E8FAD0]">
                  <CheckCircle2 className="h-4 w-4 text-[#C6F135]" />
                  <span>{notice}</span>
                </div>
              )}

              {result && <ResultTable data={result} />}

              {!result && !error && !notice && (
                <div className="flex h-full min-h-[120px] items-center justify-center text-xs text-[#6B7688]">
                  Presiona <strong className="mx-1 text-[#E2E8F0]">Ejecutar SQL</strong> o{' '}
                  <kbd className="mx-1 rounded border border-[#232B38] bg-[#12161E] px-1.5 py-0.5 font-mono text-[10px]">
                    Ctrl + Enter
                  </kbd>
                  para consultar la base de datos.
                </div>
              )}
            </div>
          </div>
        </div>

        <aside className="border-t border-[#1F2530] lg:w-[300px] lg:shrink-0 lg:border-l lg:border-t-0">
          <SchemaExplorer datasetId={datasetId} onInsertSnippet={handleInsertSnippet} embedded />
        </aside>
      </div>
    </div>
  );
}
