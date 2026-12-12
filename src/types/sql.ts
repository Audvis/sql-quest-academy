export type DifficultyLevel = 'Básico' | 'Intermedio' | 'Avanzado' | 'Experto';

export interface QueryResultTable {
  columns: string[];
  values: (string | number | null | Uint8Array)[][];
}

export interface SchemaColumn {
  name: string;
  type: string;
  pk?: boolean;
  fk?: string;
  notNull?: boolean;
}

export interface SchemaTable {
  name: string;
  description: string;
  columns: SchemaColumn[];
  rowCount?: number;
}

export interface TheoryExample {
  title: string;
  sql: string;
  explanation: string;
}

export interface TheorySection {
  id: string;
  title: string;
  summary: string;
  keyPoints: string[];
  syntax: string;
  examples: TheoryExample[];
  proTip?: string;
  commonMistake?: string;
}

export interface Mission {
  id: string;
  worldId: string;
  number: number;
  title: string;
  story: string;
  objective: string;
  difficulty: DifficultyLevel;
  xpReward: number;
  concepts: string[];
  datasetId: 'academy' | 'ecommerce' | 'analytics';
  starterSql: string;
  solutionSql: string;
  /** If set, runs this SELECT after executing the user's DML/DDL query to verify database state */
  verificationQuery?: string;
  /** Whether row order must match exactly (e.g. when ORDER BY is asked) */
  orderMatters?: boolean;
  /** Keywords expected in the user's SQL (optional gentle check) */
  requiredKeywords?: string[];
  hints: string[];
  theorySnippet: {
    title: string;
    explanation: string;
    syntax: string;
  };
}

export interface World {
  id: string;
  order: number;
  name: string;
  subtitle: string;
  difficulty: DifficultyLevel;
  icon: string;
  accentColor: string;
  description: string;
  datasetId: 'academy' | 'ecommerce' | 'analytics';
  theory: TheorySection[];
}

export interface QuizQuestion {
  id: string;
  worldId: string;
  difficulty: DifficultyLevel;
  question: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  xpReward: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  conditionText: string;
}

export interface MissionProgress {
  completed: boolean;
  stars: number; // 1 to 3
  bestSql: string;
  hintsUsed: number;
  completedAt: string;
}

export interface PlayerProgress {
  xp: number;
  streak: number;
  bestStreak: number;
  missions: Record<string, MissionProgress>;
  completedQuizzes: string[];
  unlockedAchievements: string[];
}

export interface ValidationFeedback {
  passed: boolean;
  message: string;
  details?: string[];
  userResult?: QueryResultTable;
  expectedResult?: QueryResultTable;
  executionTimeMs: number;
  error?: string;
}
