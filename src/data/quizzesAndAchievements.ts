import type { Achievement, QuizQuestion } from '../types/sql';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    worldId: 'world-1',
    difficulty: 'Básico',
    question: '¿Cuál es la forma correcta de filtrar filas donde la columna `calificacion` está vacía (NULL)?',
    options: [
      'WHERE calificacion = NULL',
      'WHERE calificacion IS NULL',
      'WHERE calificacion == NULL',
      'WHERE NULL(calificacion)',
    ],
    correctIndex: 1,
    explanation: 'En SQL, NULL significa "valor desconocido". Cualquier comparación con = NULL devuelve UNKNOWN, por eso siempre se usa IS NULL o IS NOT NULL.',
    xpReward: 40,
  },
  {
    id: 'q2',
    worldId: 'world-2',
    difficulty: 'Básico',
    question: '¿Cuál es el orden lógico en el que el motor SQL evalúa las cláusulas de una consulta?',
    options: [
      'SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY',
      'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY',
      'FROM → SELECT → WHERE → ORDER BY → GROUP BY → HAVING',
      'WHERE → FROM → GROUP BY → SELECT → HAVING → ORDER BY',
    ],
    correctIndex: 1,
    explanation: 'Aunque escribimos SELECT primero, el motor SQL lee primero FROM, filtra filas con WHERE, agrupa con GROUP BY, filtra grupos con HAVING, proyecta SELECT y finalmente ordena con ORDER BY.',
    xpReward: 50,
  },
  {
    id: 'q3',
    worldId: 'world-2',
    difficulty: 'Básico',
    question: '¿Qué error tiene la siguiente consulta?',
    codeSnippet: 'SELECT casa, COUNT(*)\nFROM estudiantes\nWHERE COUNT(*) > 2\nGROUP BY casa;',
    options: [
      'Falta un alias en COUNT(*)',
      'No se puede usar COUNT(*) dentro de WHERE; debe ir en HAVING',
      'GROUP BY debe ir antes de FROM',
      'COUNT(*) no funciona con texto',
    ],
    correctIndex: 1,
    explanation: 'WHERE se ejecuta antes de GROUP BY, así que todavía no existen los conteos por grupo. Para filtrar agregaciones siempre se usa HAVING.',
    xpReward: 50,
  },
  {
    id: 'q4',
    worldId: 'world-3',
    difficulty: 'Intermedio',
    question: 'Tienes 10 clientes y solo 6 han hecho pedidos. ¿Cuántos clientes aparecerán al hacer `clientes LEFT JOIN pedidos` (si cada uno tiene a lo sumo 1 pedido)?',
    options: [
      '6 clientes',
      '4 clientes',
      '10 clientes (4 de ellos con columnas de pedidos en NULL)',
      '0 clientes',
    ],
    correctIndex: 2,
    explanation: 'LEFT JOIN conserva todas las filas de la tabla izquierda (clientes) y completa con NULL cuando no existe coincidencia en la derecha.',
    xpReward: 60,
  },
  {
    id: 'q5',
    worldId: 'world-4',
    difficulty: 'Intermedio',
    question: '¿Cuál es la diferencia principal entre `UNION` y `UNION ALL`?',
    options: [
      'UNION une columnas horizontalmente y UNION ALL verticalmente',
      'UNION elimina filas duplicadas; UNION ALL conserva todas las filas y suele ser más rápido',
      'UNION ALL solo funciona con tablas del mismo nombre',
      'No hay ninguna diferencia',
    ],
    correctIndex: 1,
    explanation: 'UNION realiza un paso adicional de deduplicación (como DISTINCT). Si sabes que no hay duplicados o quieres conservarlos, UNION ALL es más rápido.',
    xpReward: 60,
  },
  {
    id: 'q6',
    worldId: 'world-5',
    difficulty: 'Avanzado',
    question: '¿En qué se diferencia una Window Function (`SUM() OVER (...)`) de `GROUP BY`?',
    options: [
      'Las Window Functions solo funcionan con números enteros',
      'GROUP BY colapsa múltiples filas en una por grupo; las Window Functions mantienen todas las filas originales',
      'Las Window Functions no permiten usar ORDER BY',
      'GROUP BY es exclusivo de SQLite',
    ],
    correctIndex: 1,
    explanation: 'Las Funciones de Ventana calculan agregaciones, rankings o valores previos (LAG/LEAD) sobre una ventana de filas sin reducir el número de filas de salida.',
    xpReward: 80,
  },
  {
    id: 'q7',
    worldId: 'world-5',
    difficulty: 'Avanzado',
    question: 'Si dos vendedores empatan en el 1er lugar de ventas, ¿qué valores asignará `RANK()` a los tres primeros puestos?',
    options: [
      '1, 2, 3',
      '1, 1, 2',
      '1, 1, 3',
      '1, 2, 2',
    ],
    correctIndex: 2,
    explanation: 'RANK() deja huecos tras un empate (1, 1, 3). Si no quieres huecos (1, 1, 2) se usa DENSE_RANK(), y para numeración estricta sin empates (1, 2, 3) se usa ROW_NUMBER().',
    xpReward: 85,
  },
  {
    id: 'q8',
    worldId: 'world-6',
    difficulty: 'Experto',
    question: '¿Qué sucede si ejecutas `UPDATE productos SET precio = 0;` sin cláusula `WHERE`?',
    options: [
      'SQL lanza un error de sintaxis automáticamente',
      'Solo se actualiza el primer producto',
      'Se actualiza el precio a 0 en TODOS los registros de la tabla productos',
      'No cambia ninguna fila',
    ],
    correctIndex: 2,
    explanation: 'Sin WHERE, tanto UPDATE como DELETE afectan a la tabla completa. Buena práctica: prueba primero tu condición WHERE con un SELECT.',
    xpReward: 70,
  },
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-blood',
    title: 'Primera Consulta',
    description: 'Completa tu primera misión SQL.',
    icon: '🎯',
    conditionText: '1 misión completada',
  },
  {
    id: 'world-1-clear',
    title: 'Explorador SELECT',
    description: 'Domina todas las misiones del Mundo 1: Fundamentos.',
    icon: '🚀',
    conditionText: 'Completar Mundo 1',
  },
  {
    id: 'world-2-clear',
    title: 'Maestro de Métricas',
    description: 'Completa todas las misiones de Agregaciones y Grupos.',
    icon: '📊',
    conditionText: 'Completar Mundo 2',
  },
  {
    id: 'world-3-clear',
    title: 'Tejedor de Relaciones',
    description: 'Completa todos los desafíos de JOINs.',
    icon: '🔗',
    conditionText: 'Completar Mundo 3',
  },
  {
    id: 'window-wizard',
    title: 'Hechicero de Ventanas',
    description: 'Supera el Mundo 5 (CTEs y Window Functions).',
    icon: '⚡',
    conditionText: 'Completar Mundo 5',
  },
  {
    id: 'streak-5',
    title: 'En Racha Imparable',
    description: 'Alcanza una racha de 5 aciertos consecutivos.',
    icon: '🔥',
    conditionText: 'Racha de 5+',
  },
  {
    id: 'quiz-scholar',
    title: 'Erudito de la Teoría',
    description: 'Responde correctamente al menos 5 preguntas del Reto Quiz.',
    icon: '🧠',
    conditionText: '5 quizzes correctos',
  },
  {
    id: 'sql-legend',
    title: 'Leyenda SQL',
    description: 'Completa las 24 misiones de Básico a Avanzado.',
    icon: '👑',
    conditionText: '24/24 misiones',
  },
];

export interface RankTier {
  name: string;
  minXp: number;
  badge: string;
}

export const RANK_TIERS: RankTier[] = [
  { name: 'Aprendiz de Tablas', minXp: 0, badge: '🌱' },
  { name: 'Explorador SELECT', minXp: 250, badge: '🧭' },
  { name: 'Analista de Grupos', minXp: 700, badge: '📊' },
  { name: 'Maestro de JOINs', minXp: 1300, badge: '🔗' },
  { name: 'Alquimista de Datos', minXp: 2100, badge: '⚡' },
  { name: 'Arquitecto SQL', minXp: 3000, badge: '🏛️' },
  { name: 'Leyenda Relacional', minXp: 3800, badge: '👑' },
];

export function getPlayerRank(xp: number): { current: RankTier; next: RankTier | null; progressPct: number } {
  let currentIdx = 0;
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (xp >= RANK_TIERS[i].minXp) currentIdx = i;
  }
  const current = RANK_TIERS[currentIdx];
  const next = RANK_TIERS[currentIdx + 1] ?? null;
  if (!next) {
    return { current, next: null, progressPct: 100 };
  }
  const span = next.minXp - current.minXp;
  const progressPct = Math.min(100, Math.max(0, Math.round(((xp - current.minXp) / span) * 100)));
  return { current, next, progressPct };
}
