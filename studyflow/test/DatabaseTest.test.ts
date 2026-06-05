/**
 * 实验八：应用数据库 - 单元测试
 * 测试SQLite数据库的CRUD操作、事务、索引等
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import * as path from 'path';
import * as fs from 'fs';
import { DatabaseConnection } from '../src/infrastructure/database/DatabaseConnection';
import { DatabaseInitializer } from '../src/infrastructure/database/DatabaseInitializer';
import { QuestionRepository } from '../src/infrastructure/database/QuestionRepository';
import { AnswerRepository } from '../src/infrastructure/database/AnswerRepository';
import { PracticeSessionRepository } from '../src/infrastructure/database/PracticeSessionRepository';
import { UserStatsRepository } from '../src/infrastructure/database/UserStatsRepository';
import { Question, Difficulty, OperationType } from '../src/domain/Question';
import { Answer } from '../src/domain/Answer';
import { SessionStats } from '../src/domain/Statistics';
import { randomUUID } from 'crypto';

const TEST_DB_PATH = path.join(process.cwd(), 'data', 'test.db');

function makeQuestion(overrides: Partial<Question> = {}): Question {
  return {
    id: randomUUID(),
    operand1: 3,
    operand2: 4,
    operation: 'addition' as OperationType,
    answer: 7,
    difficulty: 'easy' as Difficulty,
    ...overrides,
  };
}

function makeAnswer(questionId: string, isCorrect = true, overrides: Partial<Answer> = {}): Answer {
  return {
    id: randomUUID(),
    questionId,
    userAnswer: isCorrect ? 7 : 99,
    correctAnswer: 7,
    isCorrect,
    timeSpentMs: 1500,
    ...overrides,
  };
}

function makeSessionStats(overrides: Partial<SessionStats> = {}): SessionStats {
  return {
    totalQuestions: 10,
    correctCount: 8,
    wrongCount: 2,
    accuracyRate: 80,
    averageTimeMs: 1500,
    ...overrides,
  };
}

let conn: DatabaseConnection;
let initializer: DatabaseInitializer;
let questionRepo: QuestionRepository;
let answerRepo: AnswerRepository;
let sessionRepo: PracticeSessionRepository;
let userStatsRepo: UserStatsRepository;

beforeAll(() => {
  // 确保数据目录存在
  fs.mkdirSync(path.dirname(TEST_DB_PATH), { recursive: true });
  DatabaseConnection.reset();
  conn = DatabaseConnection.getInstance(TEST_DB_PATH);
  initializer = new DatabaseInitializer(conn);
  initializer.initialize();
  questionRepo = new QuestionRepository(conn);
  answerRepo = new AnswerRepository(conn);
  sessionRepo = new PracticeSessionRepository(conn);
  userStatsRepo = new UserStatsRepository(conn);
});

afterAll(() => {
  DatabaseConnection.reset();
  try { fs.unlinkSync(TEST_DB_PATH); } catch {}
  try { fs.unlinkSync(TEST_DB_PATH + '-wal'); } catch {}
  try { fs.unlinkSync(TEST_DB_PATH + '-shm'); } catch {}
});

beforeEach(() => {
  // 每个测试前清空所有表
  answerRepo.deleteAll();
  sessionRepo.deleteAll();
  questionRepo.deleteAll();
  userStatsRepo.reset();
});

// ============================================================
// 测试1: 数据库初始化
// ============================================================
describe('DatabaseInitializer (数据库初始化)', () => {
  it('应该成功创建所有表', () => {
    const db = conn.getDb();
    const tables = db.prepare(
      "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
    ).all() as { name: string }[];
    const tableNames = tables.map(t => t.name);
    expect(tableNames).toContain('questions');
    expect(tableNames).toContain('answers');
    expect(tableNames).toContain('practice_sessions');
    expect(tableNames).toContain('user_stats');
  });

  it('应该创建索引', () => {
    const db = conn.getDb();
    const indexes = db.prepare(
      "SELECT name FROM sqlite_master WHERE type='index' AND name LIKE 'idx_%'"
    ).all() as { name: string }[];
    expect(indexes.length).toBeGreaterThanOrEqual(5);
  });

  it('应该创建默认user_stats记录', () => {
    const stats = userStatsRepo.getStats();
    expect(stats.totalPractices).toBe(0);
    expect(stats.totalQuestions).toBe(0);
  });
});

// ============================================================
// 测试2: QuestionRepository CRUD
// ============================================================
describe('QuestionRepository (题目数据访问)', () => {
  it('应该能插入题目', () => {
    const q = makeQuestion();
    questionRepo.insert(q);
    expect(questionRepo.count()).toBe(1);
  });

  it('应该能根据ID查询题目', () => {
    const q = makeQuestion({ operand1: 5, operand2: 6, answer: 11 });
    questionRepo.insert(q);
    const found = questionRepo.findById(q.id);
    expect(found).not.toBeNull();
    expect(found?.operand1).toBe(5);
    expect(found?.operand2).toBe(6);
    expect(found?.answer).toBe(11);
  });

  it('查询不存在的ID应该返回null', () => {
    const result = questionRepo.findById('non-existent');
    expect(result).toBeNull();
  });

  it('应该能批量插入题目（事务）', () => {
    const questions = Array.from({ length: 10 }, () => makeQuestion());
    questionRepo.insertBatch(questions);
    expect(questionRepo.count()).toBe(10);
  });

  it('应该能按难度查询', () => {
    questionRepo.insert(makeQuestion({ difficulty: 'easy' as Difficulty }));
    questionRepo.insert(makeQuestion({ difficulty: 'hard' as Difficulty }));
    const easy = questionRepo.findByDifficulty('easy');
    expect(easy).toHaveLength(1);
    expect(easy[0].difficulty).toBe('easy');
  });

  it('应该能按运算类型查询', () => {
    questionRepo.insert(makeQuestion({ operation: 'addition' as OperationType }));
    questionRepo.insert(makeQuestion({ operation: 'subtraction' as OperationType, answer: -1 }));
    const additions = questionRepo.findByOperation('addition');
    expect(additions).toHaveLength(1);
    expect(additions[0].operation).toBe('addition');
  });

  it('应该能删除题目', () => {
    const q = makeQuestion();
    questionRepo.insert(q);
    questionRepo.deleteById(q.id);
    expect(questionRepo.count()).toBe(0);
  });
});

// ============================================================
// 测试3: AnswerRepository CRUD
// ============================================================
describe('AnswerRepository (答案数据访问)', () => {
  it('应该能插入答案', () => {
    const q = makeQuestion();
    questionRepo.insert(q);
    const a = makeAnswer(q.id);
    answerRepo.insert(a);
    expect(answerRepo.countTotal()).toBe(1);
  });

  it('应该能按题目ID查询答案', () => {
    const q = makeQuestion();
    questionRepo.insert(q);
    answerRepo.insert(makeAnswer(q.id, true));
    answerRepo.insert(makeAnswer(q.id, false));
    const answers = answerRepo.findByQuestionId(q.id);
    expect(answers).toHaveLength(2);
  });

  it('应该正确统计正确/错误数', () => {
    const q = makeQuestion();
    questionRepo.insert(q);
    answerRepo.insert(makeAnswer(q.id, true));
    answerRepo.insert(makeAnswer(q.id, true));
    answerRepo.insert(makeAnswer(q.id, false));
    expect(answerRepo.countCorrect()).toBe(2);
    expect(answerRepo.countWrong()).toBe(1);
  });
});

// ============================================================
// 测试4: PracticeSessionRepository
// ============================================================
describe('PracticeSessionRepository (会话统计)', () => {
  it('应该能保存练习会话', () => {
    const stats = makeSessionStats();
    const id = sessionRepo.save(stats);
    expect(id).toBeTruthy();
    expect(sessionRepo.countTotal()).toBe(1);
  });

  it('应该能根据ID查询会话', () => {
    const stats = makeSessionStats({ accuracyRate: 90 });
    const id = sessionRepo.save(stats);
    const found = sessionRepo.findById(id);
    expect(found).not.toBeNull();
    expect(found?.accuracyRate).toBe(90);
    expect(found?.correctCount).toBe(stats.correctCount);
  });

  it('应该能查询最近练习记录', () => {
    sessionRepo.save(makeSessionStats());
    sessionRepo.save(makeSessionStats({ accuracyRate: 90 }));
    const recent = sessionRepo.findRecent(5);
    expect(recent).toHaveLength(2);
  });

  it('应该能获取最高正确率', () => {
    sessionRepo.save(makeSessionStats({ accuracyRate: 70 }));
    sessionRepo.save(makeSessionStats({ accuracyRate: 95 }));
    expect(sessionRepo.getBestAccuracy()).toBe(95);
  });
});

// ============================================================
// 测试5: UserStatsRepository
// ============================================================
describe('UserStatsRepository (用户统计)', () => {
  it('应该能用练习会话更新统计', () => {
    const stats = makeSessionStats({ totalQuestions: 10, correctCount: 8, wrongCount: 2, accuracyRate: 80 });
    userStatsRepo.updateWithSession(stats);
    const userStats = userStatsRepo.getStats();
    expect(userStats.totalPractices).toBe(1);
    expect(userStats.totalQuestions).toBe(10);
    expect(userStats.totalCorrect).toBe(8);
    expect(userStats.bestAccuracy).toBe(80);
  });

  it('多次练习后应该累计统计', () => {
    userStatsRepo.updateWithSession(makeSessionStats({ totalQuestions: 10, correctCount: 8, wrongCount: 2, accuracyRate: 80 }));
    userStatsRepo.updateWithSession(makeSessionStats({ totalQuestions: 20, correctCount: 18, wrongCount: 2, accuracyRate: 90 }));
    const stats = userStatsRepo.getStats();
    expect(stats.totalPractices).toBe(2);
    expect(stats.totalQuestions).toBe(30);
    expect(stats.totalCorrect).toBe(26);
    expect(stats.bestAccuracy).toBe(90);
  });

  it('应该正确计算综合正确率', () => {
    userStatsRepo.updateWithSession(makeSessionStats({ totalQuestions: 10, correctCount: 6, wrongCount: 4, accuracyRate: 60 }));
    const stats = userStatsRepo.getStats();
    expect(stats.overallAccuracy).toBe(60);
  });
});
