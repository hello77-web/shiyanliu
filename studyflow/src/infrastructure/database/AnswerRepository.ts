/**
 * 实验八：应用数据库 - 答案Repository
 * 实现用户作答记录的CRUD操作
 */

import { DatabaseConnection } from './DatabaseConnection';
import { Answer } from '../../domain/Answer';

export interface AnswerRow {
  id: string;
  question_id: string;
  user_answer: number;
  correct_answer: number;
  is_correct: number;
  time_spent_ms: number;
  session_id: string | null;
  submitted_at: string;
}

export class AnswerRepository {
  private conn: DatabaseConnection;

  constructor(conn?: DatabaseConnection) {
    this.conn = conn || DatabaseConnection.getInstance();
  }

  /**
   * 插入答案记录
   */
  insert(answer: Answer, sessionId?: string): void {
    const db = this.conn.getDb();
    db.prepare(`
      INSERT INTO answers (id, question_id, user_answer, correct_answer, is_correct, time_spent_ms, session_id)
      VALUES (@id, @question_id, @user_answer, @correct_answer, @is_correct, @time_spent_ms, @session_id)
    `).run({
      id: answer.id,
      question_id: answer.questionId,
      user_answer: answer.userAnswer,
      correct_answer: answer.correctAnswer,
      is_correct: answer.isCorrect ? 1 : 0,
      time_spent_ms: answer.timeSpentMs,
      session_id: sessionId || null,
    });
  }

  /**
   * 批量插入答案（事务）
   */
  insertBatch(answers: Answer[], sessionId?: string): void {
    this.conn.transaction(() => {
      for (const a of answers) {
        this.insert(a, sessionId);
      }
    });
  }

  /**
   * 根据ID查询答案
   */
  findById(id: string): Answer | null {
    const row = this.conn.getDb()
      .prepare('SELECT * FROM answers WHERE id = ?')
      .get(id) as AnswerRow | undefined;
    return row ? this.rowToAnswer(row) : null;
  }

  /**
   * 按题目ID查询所有答案
   */
  findByQuestionId(questionId: string): Answer[] {
    const rows = this.conn.getDb()
      .prepare('SELECT * FROM answers WHERE question_id = ? ORDER BY submitted_at DESC')
      .all(questionId) as AnswerRow[];
    return rows.map(r => this.rowToAnswer(r));
  }

  /**
   * 按会话ID查询答案
   */
  findBySessionId(sessionId: string): Answer[] {
    const rows = this.conn.getDb()
      .prepare('SELECT * FROM answers WHERE session_id = ? ORDER BY submitted_at ASC')
      .all(sessionId) as AnswerRow[];
    return rows.map(r => this.rowToAnswer(r));
  }

  /**
   * 统计总正确数
   */
  countCorrect(): number {
    const result = this.conn.getDb()
      .prepare('SELECT COUNT(*) as cnt FROM answers WHERE is_correct = 1')
      .get() as { cnt: number };
    return result.cnt;
  }

  /**
   * 统计总错误数
   */
  countWrong(): number {
    const result = this.conn.getDb()
      .prepare('SELECT COUNT(*) as cnt FROM answers WHERE is_correct = 0')
      .get() as { cnt: number };
    return result.cnt;
  }

  /**
   * 统计总答题数
   */
  countTotal(): number {
    const result = this.conn.getDb()
      .prepare('SELECT COUNT(*) as cnt FROM answers')
      .get() as { cnt: number };
    return result.cnt;
  }

  /**
   * 清空答案表
   */
  deleteAll(): void {
    this.conn.getDb().prepare('DELETE FROM answers').run();
  }

  private rowToAnswer(row: AnswerRow): Answer {
    return {
      id: row.id,
      questionId: row.question_id,
      userAnswer: row.user_answer,
      correctAnswer: row.correct_answer,
      isCorrect: row.is_correct === 1,
      timeSpentMs: row.time_spent_ms,
    };
  }
}
