import initSqlJs from 'sql.js';
import { DATASETS } from '../src/data/datasets.ts';
import { MISSIONS } from '../src/data/missions.ts';

const SQL = await initSqlJs();
let passed = 0;
let failed = 0;

for (const mission of MISSIONS) {
  const db = new SQL.Database();
  try {
    db.run(DATASETS[mission.datasetId].seedSql);
    let res;
    if (mission.verificationQuery) {
      db.run(mission.solutionSql);
      res = db.exec(mission.verificationQuery);
    } else {
      res = db.exec(mission.solutionSql);
    }
    const table = res[res.length - 1];
    if (!table || table.values.length === 0) {
      console.error(`❌ Misión #${mission.number} (${mission.title}): devolvió 0 filas`);
      failed++;
    } else {
      console.log(
        `✅ Misión #${String(mission.number).padStart(2, '0')} [${mission.difficulty.padEnd(10)}] ${mission.title} -> ${table.values.length} fila(s), cols: [${table.columns.join(', ')}]`
      );
      passed++;
    }
  } catch (err) {
    console.error(`❌ Misión #${mission.number} (${mission.title}) ERROR:`, err);
    failed++;
  } finally {
    db.close();
  }
}

console.log(`\nResumen: ${passed}/${MISSIONS.length} misiones verificadas correctamente.`);
if (failed > 0) process.exit(1);
