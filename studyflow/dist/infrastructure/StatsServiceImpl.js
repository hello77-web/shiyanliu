"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StatsServiceImpl = void 0;
class StatsServiceImpl {
    calculateSessionStats(answers) {
        const totalQuestions = answers.length;
        const correctCount = answers.filter(a => a.isCorrect).length;
        const wrongCount = totalQuestions - correctCount;
        const totalTimeMs = answers.reduce((sum, a) => sum + a.timeSpentMs, 0);
        const accuracyRate = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;
        const averageTimeMs = totalQuestions > 0 ? totalTimeMs / totalQuestions : 0;
        return {
            totalQuestions,
            correctCount,
            wrongCount,
            accuracyRate: Math.round(accuracyRate * 100) / 100,
            averageTimeMs: Math.round(averageTimeMs),
            totalTimeMs,
        };
    }
    updateUserStats(session, existingStats) {
        if (!existingStats) {
            return {
                userId: 'default',
                totalPractices: 1,
                totalQuestions: session.questionsCompleted,
                correctAnswers: session.correctAnswers,
                accuracyRate: this.calculateAccuracy(session.correctAnswers, session.questionsCompleted),
                averageTimeMs: session.totalTimeMs,
                bestStreak: 1,
            };
        }
        const newTotalQuestions = existingStats.totalQuestions + session.questionsCompleted;
        const newCorrectAnswers = existingStats.correctAnswers + session.correctAnswers;
        return {
            ...existingStats,
            totalPractices: existingStats.totalPractices + 1,
            totalQuestions: newTotalQuestions,
            correctAnswers: newCorrectAnswers,
            accuracyRate: this.calculateAccuracy(newCorrectAnswers, newTotalQuestions),
            averageTimeMs: Math.round((existingStats.averageTimeMs * existingStats.totalPractices + session.totalTimeMs) /
                (existingStats.totalPractices + 1)),
            bestStreak: Math.max(existingStats.bestStreak, 1),
        };
    }
    calculateAccuracy(correct, total) {
        if (total === 0)
            return 0;
        return Math.round((correct / total) * 10000) / 100;
    }
    async getDailyStats(date) {
        return null;
    }
    async getWeeklyStats(startDate, endDate) {
        return null;
    }
}
exports.StatsServiceImpl = StatsServiceImpl;
//# sourceMappingURL=StatsServiceImpl.js.map