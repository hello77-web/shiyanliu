import path from 'path';

export interface QuestionConfig {
  defaultCount: number;
  minValue: number;
  maxValue: number;
  defaultDifficulty: 'easy' | 'medium' | 'hard';
  defaultOperation: 'addition' | 'subtraction' | 'multiplication' | 'division';
}

export interface StorageConfig {
  dataDir: string;
  questionsFile: string;
  answersFile: string;
  sessionsFile: string;
  statsFile: string;
}

export interface DifficultyRange {
  easy: { min: number; max: number };
  medium: { min: number; max: number };
  hard: { min: number; max: number };
}

export interface AppConfig {
  question: QuestionConfig;
  storage: StorageConfig;
  difficultyRanges: DifficultyRange;
}

function getEnvNumber(key: string, defaultValue: number): number {
  const value = process.env[key];
  if (value === undefined) return defaultValue;
  const num = parseInt(value, 10);
  return isNaN(num) ? defaultValue : num;
}

function getEnvString(key: string, defaultValue: string): string {
  return process.env[key] ?? defaultValue;
}

export const appConfig: AppConfig = {
  question: {
    defaultCount: getEnvNumber('APP_QUESTION_DEFAULT_COUNT', 10),
    minValue: getEnvNumber('APP_QUESTION_MIN_VALUE', 1),
    maxValue: getEnvNumber('APP_QUESTION_MAX_VALUE', 100),
    defaultDifficulty: getEnvString('APP_QUESTION_DEFAULT_DIFFICULTY', 'medium') as 'easy' | 'medium' | 'hard',
    defaultOperation: getEnvString('APP_QUESTION_DEFAULT_OPERATION', 'addition') as 'addition' | 'subtraction' | 'multiplication' | 'division',
  },
  storage: {
    dataDir: path.resolve(getEnvString('APP_STORAGE_DATA_DIR', './data')),
    questionsFile: getEnvString('APP_STORAGE_QUESTIONS_FILE', 'questions.json'),
    answersFile: getEnvString('APP_STORAGE_ANSWERS_FILE', 'answers.json'),
    sessionsFile: getEnvString('APP_STORAGE_SESSIONS_FILE', 'sessions.json'),
    statsFile: getEnvString('APP_STORAGE_STATS_FILE', 'stats.json'),
  },
  difficultyRanges: {
    easy: {
      min: getEnvNumber('APP_DIFFICULTY_EASY_MIN', 1),
      max: getEnvNumber('APP_DIFFICULTY_EASY_MAX', 10),
    },
    medium: {
      min: getEnvNumber('APP_DIFFICULTY_MEDIUM_MIN', 10),
      max: getEnvNumber('APP_DIFFICULTY_MEDIUM_MAX', 50),
    },
    hard: {
      min: getEnvNumber('APP_DIFFICULTY_HARD_MIN', 50),
      max: getEnvNumber('APP_DIFFICULTY_HARD_MAX', 100),
    },
  },
};

export function getQuestionFilePath(): string {
  return path.join(appConfig.storage.dataDir, appConfig.storage.questionsFile);
}

export function getAnswerFilePath(): string {
  return path.join(appConfig.storage.dataDir, appConfig.storage.answersFile);
}

export function getSessionFilePath(): string {
  return path.join(appConfig.storage.dataDir, appConfig.storage.sessionsFile);
}

export function getStatsFilePath(): string {
  return path.join(appConfig.storage.dataDir, appConfig.storage.statsFile);
}

export function getDifficultyRange(difficulty: 'easy' | 'medium' | 'hard'): { min: number; max: number } {
  return appConfig.difficultyRanges[difficulty];
}