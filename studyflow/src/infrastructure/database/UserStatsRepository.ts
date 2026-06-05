/**
 * 实验八：应用数据库 - 用户统计Repository
 * 实现用户累计统计数据的存储与更新
 */

import { DatabaseConnection } from './DatabaseConnection';
import { SessionStats } from '../../domain/Statistics';

export interface UserStatsRow {
  id: string;
  total_practices: number;
  total_questions: number;
  total_correct: number;
  total_wrong: number;
  best_accuracy: number;
  created_at: string;
  updated_at: string;
}

export interface UserStats {
  totalPractices: number;
  totalQuestions: number;
  totalCorrect: number;
  totalWrong: number;
  bestAccuracy: number;
  overallAccuracy: number;
}

export class UserStatsRepository {
  private conn: DatabaseConnection;

  constructor(conn?: DatabaseConnection) {
    this.conn = conn || DatabaseConnection.getInstance();
  }

  /**
   * 获取用户累计统计
   */
  getStats(): UserStats {
    const row = this.conn.getDb()
      .prepare("SELECT * FROM user_stats WHERE id = 'default'")
      .get() as UserStatsRow | undefined;

    if (!row) {
      return { totalPractices: 0, totalQuestions: 0, totalCorrect: 0, totalWrong: 0, bestAccuracy: 0, overallAccuracy: 0 };
    }

    const overallAccuracy = row.total_questions > 0
      ? Math.round((row.total_correct / row.total_questions) * 100)
      : 0;

    return {
      totalPractices: row.total_practices,
      totalQuestions: row.total_questions,
      totalCorrect: row.total_correct,
      totalWrong: row.total_wrong,
      bestAccuracy: row.best_accuracy,
      overallAccuracy,
    };
  }

  /**
   * 用新的练习会话统计更新用户统计
   */
  updateWithSession(stats: SessionStats): void {
    const db = this.conn.getDb();

    // 用一条SQL语句原子性地更新所有字段
    db.prepare(`
      UPDATE user_stats SET
        total_practices  = total_practices  + 1,
        total_questions  = total_questions  + @total_questions,
        total_correct    = total_correct    + @correct_count,
        total_wrong      = total_wrong      + @wrong_count,
        best_accuracy    = MAX(best_accuracy, @accuracy_rate),
        updated_at       = datetime('now', 'localtime')
      WHERE id = 'default'
    `).run({
      total_questions: stats.totalQuestions,
      correct_count: stats.correctCount,
      wrong_count: stats.wrongCount,
      accuracy_rate: stats.accuracyRate,
    });
  }

  /**
   * 重置用户统计（测试用）
   */
  reset(): void {
    this.conn.getDb().prepare(`
      UPDATE user_stats SET
        total_practices = 0, total_questions = 0,
        total_correct = 0, total_wrong = 0, best_accuracy = 0
      WHERE id = 'default'
    `).run();
  }
}
