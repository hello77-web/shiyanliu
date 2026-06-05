/**
 * 实验八：应用数据库 - 练习会话Repository
 * 实现每次练习会话统计数据的存储与查询
 */

import { DatabaseConnection } from './DatabaseConnection';
import { SessionStats } from '../../domain/Statistics';
import { randomUUID } from 'crypto';

export interface PracticeSession {
  id: string;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  accuracyRate: number;
  avgTimeMs: number;
  createdAt: string;
}

export interface SessionRow {
  id: string;
  total_questions: number;
  correct_count: number;
  wrong_count: number;
  accuracy_rate: number;
  avg_time_ms: number;
  created_at: string;
}

export class PracticeSessionRepository {
  private conn: DatabaseConnection;

  constructor(conn?: DatabaseConnection) {
    this.conn = conn || DatabaseConnection.getInstance();
  }

  /**
   * 保存练习会话（从SessionStats创建）
   */
  save(stats: SessionStats): string {
    const id = randomUUID();
    this.conn.getDb().prepare(`
      INSERT INTO practice_sessions (id, total_questions, correct_count, wrong_count, accuracy_rate, avg_time_ms)
      VALUES (@id, @total_questions, @correct_count, @wrong_count, @accuracy_rate, @avg_time_ms)
    `).run({
      id,
      total_questions: stats.totalQuestions,
      correct_count: stats.correctCount,
      wrong_count: stats.wrongCount,
      accuracy_rate: stats.accuracyRate,
      avg_time_ms: stats.averageTimeMs,
    });
    return id;
  }

  /**
   * 根据ID查询会话
   */
  findById(id: string): PracticeSession | null {
    const row = this.conn.getDb()
      .prepare('SELECT * FROM practice_sessions WHERE id = ?')
      .get(id) as SessionRow | undefined;
    return row ? this.rowToSession(row) : null;
  }

  /**
   * 查询最近N次练习记录
   */
  findRecent(limit = 10): PracticeSession[] {
    const rows = this.conn.getDb()
      .prepare('SELECT * FROM practice_sessions ORDER BY created_at DESC LIMIT ?')
      .all(limit) as SessionRow[];
    return rows.map(r => this.rowToSession(r));
  }

  /**
   * 统计总练习次数
   */
  countTotal(): number {
    const result = this.conn.getDb()
      .prepare('SELECT COUNT(*) as cnt FROM practice_sessions')
      .get() as { cnt: number };
    return result.cnt;
  }

  /**
   * 查询最高正确率
   */
  getBestAccuracy(): number {
    const result = this.conn.getDb()
      .prepare('SELECT MAX(accuracy_rate) as best FROM practice_sessions')
      .get() as { best: number | null };
    return result.best || 0;
  }

  /**
   * 清空会话表
   */
  deleteAll(): void {
    this.conn.getDb().prepare('DELETE FROM practice_sessions').run();
  }

  private rowToSession(row: SessionRow): PracticeSession {
    return {
      id: row.id,
      totalQuestions: row.total_questions,
      correctCount: row.correct_count,
      wrongCount: row.wrong_count,
      accuracyRate: row.accuracy_rate,
      avgTimeMs: row.avg_time_ms,
      createdAt: row.created_at,
    };
  }
}
