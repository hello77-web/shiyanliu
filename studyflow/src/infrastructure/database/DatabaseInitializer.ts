/**
 * 实验八：应用数据库 - 数据库初始化
 * 负责创建所有表结构、索引
 *
 * 概念设计（E-R模型）：
 * - Question(题目) --1:N--> Answer(答案)
 * - PracticeSession(练习会话) --1:N--> Answer(答案)
 * - User --1:1--> UserStats(统计)
 *
 * 逻辑设计（关系模式）：
 * - questions(id, operand1, operand2, operation, answer, difficulty, created_at)
 * - answers(id, question_id[FK], user_answer, is_correct, time_spent_ms, session_id, submitted_at)
 * - practice_sessions(id, total_questions, correct_count, wrong_count, accuracy_rate, avg_time_ms, created_at)
 * - user_stats(id, total_practices, total_correct, total_wrong, best_accuracy, created_at, updated_at)
 *
 * 物理设计（索引）：
 * - idx_questions_difficulty: 按难度查询题目
 * - idx_questions_operation: 按运算类型查询题目
 * - idx_answers_question_id: 按题目ID查询答案
 * - idx_answers_session_id: 按会话查询答案
 * - idx_answers_submitted_at: 按提交时间查询（时间序列）
 */

import { DatabaseConnection } from './DatabaseConnection';

export class DatabaseInitializer {
  private conn: DatabaseConnection;

  constructor(conn?: DatabaseConnection) {
    this.conn = conn || DatabaseConnection.getInstance();
  }

  /**
   * 初始化所有表和索引
   */
  initialize(): void {
    const db = this.conn.getDb();

    // 创建 questions 表（数据字典：题目信息）
    db.exec(`
      CREATE TABLE IF NOT EXISTS questions (
        id          TEXT PRIMARY KEY,       -- 题目唯一ID（UUID）
        operand1    INTEGER NOT NULL,       -- 第一个运算数（1-99）
        operand2    INTEGER NOT NULL,       -- 第二个运算数（1-99）
        operation   TEXT NOT NULL,          -- 运算类型：addition/subtraction
        answer      INTEGER NOT NULL,       -- 正确答案
        difficulty  TEXT NOT NULL DEFAULT 'easy',  -- 难度：easy/medium/hard
        created_at  DATETIME DEFAULT (datetime('now', 'localtime'))
      )
    `);

    // 创建 practice_sessions 表（数据字典：练习会话统计）
    db.exec(`
      CREATE TABLE IF NOT EXISTS practice_sessions (
        id              TEXT PRIMARY KEY,      -- 会话唯一ID
        total_questions INTEGER NOT NULL,      -- 总题数
        correct_count   INTEGER NOT NULL,      -- 正确数
        wrong_count     INTEGER NOT NULL,      -- 错误数
        accuracy_rate   REAL NOT NULL,         -- 正确率（0-100）
        avg_time_ms     REAL DEFAULT 0,        -- 平均答题时间（毫秒）
        created_at      DATETIME DEFAULT (datetime('now', 'localtime'))
      )
    `);

    // 创建 answers 表（数据字典：用户作答记录）
    db.exec(`
      CREATE TABLE IF NOT EXISTS answers (
        id              TEXT PRIMARY KEY,      -- 答案唯一ID
        question_id     TEXT NOT NULL,         -- 对应题目ID（外键）
        user_answer     INTEGER NOT NULL,      -- 用户答案
        correct_answer  INTEGER NOT NULL,      -- 正确答案（冗余，便于查询）
        is_correct      INTEGER NOT NULL,      -- 是否正确（0/1）
        time_spent_ms   INTEGER DEFAULT 0,     -- 答题用时（毫秒）
        session_id      TEXT,                  -- 所属会话ID（外键）
        submitted_at    DATETIME DEFAULT (datetime('now', 'localtime')),
        FOREIGN KEY (question_id) REFERENCES questions(id),
        FOREIGN KEY (session_id) REFERENCES practice_sessions(id)
      )
    `);

    // 创建 user_stats 表（数据字典：用户累计统计）
    db.exec(`
      CREATE TABLE IF NOT EXISTS user_stats (
        id                TEXT PRIMARY KEY DEFAULT 'default',
        total_practices   INTEGER DEFAULT 0,   -- 累计练习次数
        total_questions   INTEGER DEFAULT 0,   -- 累计答题总数
        total_correct     INTEGER DEFAULT 0,   -- 累计正确数
        total_wrong       INTEGER DEFAULT 0,   -- 累计错误数
        best_accuracy     REAL DEFAULT 0,      -- 历史最高正确率
        created_at        DATETIME DEFAULT (datetime('now', 'localtime')),
        updated_at        DATETIME DEFAULT (datetime('now', 'localtime'))
      )
    `);

    // 物理设计 - 创建索引
    db.exec(`
      CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty);
      CREATE INDEX IF NOT EXISTS idx_questions_operation  ON questions(operation);
      CREATE INDEX IF NOT EXISTS idx_answers_question_id  ON answers(question_id);
      CREATE INDEX IF NOT EXISTS idx_answers_session_id   ON answers(session_id);
      CREATE INDEX IF NOT EXISTS idx_answers_submitted_at ON answers(submitted_at);
      CREATE INDEX IF NOT EXISTS idx_answers_is_correct   ON answers(is_correct);
    `);

    // 初始化 user_stats 默认记录
    db.prepare(`
      INSERT OR IGNORE INTO user_stats (id) VALUES ('default')
    `).run();
  }

  /**
   * 清除所有表（测试用）
   */
  dropAll(): void {
    const db = this.conn.getDb();
    db.exec(`
      DROP TABLE IF EXISTS answers;
      DROP TABLE IF EXISTS practice_sessions;
      DROP TABLE IF EXISTS questions;
      DROP TABLE IF EXISTS user_stats;
    `);
  }
}
