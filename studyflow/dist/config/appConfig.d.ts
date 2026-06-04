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
    easy: {
        min: number;
        max: number;
    };
    medium: {
        min: number;
        max: number;
    };
    hard: {
        min: number;
        max: number;
    };
}
export interface AppConfig {
    question: QuestionConfig;
    storage: StorageConfig;
    difficultyRanges: DifficultyRange;
}
export declare const appConfig: AppConfig;
export declare function getQuestionFilePath(): string;
export declare function getAnswerFilePath(): string;
export declare function getSessionFilePath(): string;
export declare function getStatsFilePath(): string;
export declare function getDifficultyRange(difficulty: 'easy' | 'medium' | 'hard'): {
    min: number;
    max: number;
};
//# sourceMappingURL=appConfig.d.ts.map