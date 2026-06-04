export type OperationType = 'addition' | 'subtraction' | 'multiplication' | 'division';
export type Difficulty = 'easy' | 'medium' | 'hard';
export interface Question {
    id: string;
    operand1: number;
    operand2: number;
    operation: OperationType;
    answer: number;
    difficulty: Difficulty;
    createdAt: Date;
}
export interface GeneratedQuestionSet {
    questions: Question[];
    totalCount: number;
    difficulty: Difficulty;
    operation: OperationType;
}
export interface QuestionGenerationOptions {
    count: number;
    difficulty: Difficulty;
    operation: OperationType;
}
//# sourceMappingURL=Question.d.ts.map