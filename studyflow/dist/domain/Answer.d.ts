export interface Answer {
    id: string;
    questionId: string;
    userAnswer: number;
    isCorrect: boolean;
    timeSpentMs: number;
    submittedAt: Date;
}
export interface GradedResult {
    questionId: string;
    userAnswer: number;
    correctAnswer: number;
    isCorrect: boolean;
    timeSpentMs: number;
}
export interface AnswerSubmission {
    questionId: string;
    userAnswer: number;
    timeSpentMs: number;
}
//# sourceMappingURL=Answer.d.ts.map