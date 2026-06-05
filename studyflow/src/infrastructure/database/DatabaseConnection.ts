/**
 * 实验八：应用数据库 - 数据库连接管理
 * 使用 better-sqlite3 实现SQLite数据库连接
 *
 * 数据字典说明：
 * - questions表：存储生成的题目，包含运算数、运算符、正确答案、难度
 * - answers表：存储用户作答记录，包含答案、是否正确、用时
 * - practice_sessions表：存储每次练习会话的统计数据
 * - user_stats表：存储用户累计统计数据
 */

import Database from 'better-sqlite3';
import * as path from 'path';
import * as fs from 'fs';

export class DatabaseConnection {
  private static instance: DatabaseConnection;
  private db: Database.Database;
  private dbPath: string;

  private constructor(dbPath?: string) {
    this.dbPath = dbPath || path.join(process.cwd(), 'data', 'studyflow.db');
    // 确保目录存在
    const dir = path.dirname(this.dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    this.db = new Database(this.dbPath);
    // 开启WAL模式（提高并发性能）
    this.db.pragma('journal_mode = WAL');
    // 开启外键约束
    this.db.pragma('foreign_keys = ON');
  }

  /**
   * 获取单例数据库连接
   */
  static getInstance(dbPath?: string): DatabaseConnection {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection(dbPath);
    }
    return DatabaseConnection.instance;
  }

  /**
   * 获取底层数据库对象
   */
  getDb(): Database.Database {
    return this.db;
  }

  /**
   * 开启事务
   */
  beginTransaction(): void {
    this.db.prepare('BEGIN').run();
  }

  /**
   * 提交事务
   */
  commit(): void {
    this.db.prepare('COMMIT').run();
  }

  /**
   * 回滚事务
   */
  rollback(): void {
    this.db.prepare('ROLLBACK').run();
  }

  /**
   * 在事务中执行操作
   */
  transaction<T>(fn: () => T): T {
    const txn = this.db.transaction(fn);
    return txn();
  }

  /**
   * 关闭数据库连接
   */
  close(): void {
    this.db.close();
    DatabaseConnection.instance = undefined as any;
  }

  /**
   * 重置单例（测试用）
   */
  static reset(): void {
    if (DatabaseConnection.instance) {
      try { DatabaseConnection.instance.db.close(); } catch {}
      DatabaseConnection.instance = undefined as any;
    }
  }
}
