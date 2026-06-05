/**
 * 实验八：应用数据库 - 题目Repository
 * 实现题目的CRUD数据库操作
 */

import { DatabaseConnection } from './DatabaseConnection';
import { Question, Difficulty, OperationType } from '../../domain/Question';

export interface QuestionRow {
  id: string;
  operand1: number;
  operand2: number;
  operation: string;
  answer: number;
  difficulty: string;
  created_at: string;
}

export class QuestionRepository {
  private conn: DatabaseConnection;

  constructor(conn?: DatabaseConnection) {
    this.conn = conn || DatabaseConnection.getInstance();
  }

  /**
   * 插入单个题目
   */
  insert(question: Question): void {
    const db = this.conn.getDb();
    db.prepare(`
      INSERT OR REPLACE INTO questions (id, operand1, operand2, operation, answer, difficulty)
      VALUES (@id, @operand1, @operand2, @operation, @answer, @difficulty)
    `).run({
      id: question.id,
      operand1: question.operand1,
      operand2: question.operand2,
      operation: question.operation,
      answer: question.answer,
      difficulty: question.difficulty,
    });
  }

  /**
   * 批量插入题目（事务）
   */
  insertBatch(questions: Question[]): void {
    this.conn.transaction(() => {
      for (const q of questions) {
        this.insert(q);
      }
    });
  }

  /**
   * 根据ID查询题目
   */
  findById(id: string): Question | null {
    const db = this.conn.getDb();
    const row = db.prepare('SELECT * FROM questions WHERE id = ?').get(id) as QuestionRow | undefined;
    return row ? this.rowToQuestion(row) : null;
  }

  /**
   * 查询所有题目
   */
  findAll(limit = 100, offset = 0): Question[] {
    const db = this.conn.getDb();
    const rows = db.prepare('SELECT * FROM questions ORDER BY created_at DESC LIMIT ? OFFSET ?')
      .all(limit, offset) as QuestionRow[];
    return rows.map(r => this.rowToQuestion(r));
  }

  /**
   * 按难度查询
   */
  findByDifficulty(difficulty: Difficulty): Question[] {
    const db = this.conn.getDb();
    const rows = db.prepare('SELECT * FROM questions WHERE difficulty = ? ORDER BY created_at DESC')
      .all(difficulty) as QuestionRow[];
    return rows.map(r => this.rowToQuestion(r));
  }

  /**
   * 按运算类型查询
   */
  findByOperation(operation: OperationType): Question[] {
    const db = this.conn.getDb();
    const rows = db.prepare('SELECT * FROM questions WHERE operation = ? ORDER BY created_at DESC')
      .all(operation) as QuestionRow[];
    return rows.map(r => this.rowToQuestion(r));
  }

  /**
   * 统计题目总数
   */
  count(): number {
    const db = this.conn.getDb();
    const result = db.prepare('SELECT COUNT(*) as cnt FROM questions').get() as { cnt: number };
    return result.cnt;
  }

  /**
   * 删除指定ID题目
   */
  deleteById(id: string): void {
    this.conn.getDb().prepare('DELETE FROM questions WHERE id = ?').run(id);
  }

  /**
   * 清空题目表
   */
  deleteAll(): void {
    this.conn.getDb().prepare('DELETE FROM questions').run();
  }

  private rowToQuestion(row: QuestionRow): Question {
    return {
      id: row.id,
      operand1: row.operand1,
      operand2: row.operand2,
      operation: row.operation as OperationType,
      answer: row.answer,
      difficulty: row.difficulty as Difficulty,
    };
  }
}
