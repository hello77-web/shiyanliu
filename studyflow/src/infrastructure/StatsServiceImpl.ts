import { StatsService } from '../application/StatsService';
import { PracticeSession, UserStats, SessionStats } from '../domain/Statistics';
import { Answer } from '../domain/Answer';

export class StatsServiceImpl implements StatsService {
  calculateSessionStats(answers: Answer[]): SessionStats {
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
  
  updateUserStats(session: PracticeSession, existingStats?: UserStats): UserStats {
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
      averageTimeMs: Math.round(
        (existingStats.averageTimeMs * existingStats.totalPractices + session.totalTimeMs) /
        (existingStats.totalPractices + 1)
      ),
      bestStreak: Math.max(existingStats.bestStreak, 1),
    };
  }
  
  private calculateAccuracy(correct: number, total: number): number {
    if (total === 0) return 0;
    return Math.round((correct / total) * 10000) / 100;
  }
  
  async getDailyStats(date: Date): Promise<UserStats | null> {
    return null;
  }
  
  async getWeeklyStats(startDate: Date, endDate: Date): Promise<UserStats | null> {
    return null;
  }
}