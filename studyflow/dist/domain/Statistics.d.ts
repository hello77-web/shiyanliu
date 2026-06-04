export interface PracticeSession {
    id: string;
    startTime: Date;
    endTime?: Date;
    questionsCompleted: number;
    correctAnswers: number;
    totalTimeMs: number;
    difficulty: string;
}
export interface UserStats {
    userId: string;
    totalPractices: number;
    totalQuestions: number;
    correctAnswers: number;
    accuracyRate: number;
    averageTimeMs: number;
    bestStreak: number;
}
export interface SessionStats {
    totalQuestions: number;
    correctCount: number;
    wrongCount: number;
    accuracyRate: number;
    averageTimeMs: number;
    totalTimeMs: number;
}
//# sourceMappingURL=Statistics.d.ts.map