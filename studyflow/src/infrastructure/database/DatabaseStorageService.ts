/**
 * 实验八：应用数据库 - 数据库存储服务实现
 * 用SQLite数据库替代JSON文件存储，实现相同的StorageService接口
 */

import { DatabaseConnection } from './DatabaseConnection';
import { DatabaseInitializer } from './DatabaseInitializer';
import { QuestionRepository } from './QuestionRepository';
import { AnswerRepository } from './AnswerRepository';
import { PracticeSessionRepository } from './PracticeSessionRepository';
import { UserStatsRepository } from './UserStatsRepository';
import { Question } from '../../domain/Question';
import { Answer } from '../../domain/Answer';
import { SessionStats } from '../../domain/Statistics';

export class DatabaseStorageService {
  private conn: DatabaseConnection;
  private questionRepo: QuestionRepository;
  private answerRepo: AnswerRepository;
  private sessionRepo: PracticeSessionRepository;
  private userStatsRepo: UserStatsRepository;

  constructor(dbPath?: string) {
    this.conn = DatabaseConnection.getInstance(dbPath);
    const initializer = new DatabaseInitializer(this.conn);
    initializer.initialize();

    this.questionRepo = new QuestionRepository(this.conn);
    this.answerRepo = new AnswerRepository(this.conn);
    this.sessionRepo = new PracticeSessionRepository(this.conn);
    this.userStatsRepo = new UserStatsRepository(this.conn);
  }

  /**
   * 保存题目列表到数据库
   */
  async saveQuestions(questions: Question[]): Promise<void> {
    this.questionRepo.insertBatch(questions);
  }

  /**
   * 从数据库加载题目列表
   */
  async loadQuestions(): Promise<Question[]> {
    return this.questionRepo.findAll();
  }

  /**
   * 保存用户答案并更新会话统计
   */
  async saveAnswers(answers: Answer[], stats?: SessionStats): Promise<void> {
    if (stats) {
      const sessionId = this.sessionRepo.save(stats);
      this.answerRepo.insertBatch(answers, sessionId);
      this.userStatsRepo.updateWithSession(stats);
    } else {
      this.answerRepo.insertBatch(answers);
    }
  }

  /**
   * 获取用户累计统计
   */
  getUserStats() {
    return this.userStatsRepo.getStats();
  }

  /**
   * 获取最近练习记录
   */
  getRecentSessions(limit = 10) {
    return this.sessionRepo.findRecent(limit);
  }

  /**
   * 获取题目Repository（供直接操作）
   */
  getQuestionRepository() { return this.questionRepo; }
  getAnswerRepository() { return this.answerRepo; }
  getSessionRepository() { return this.sessionRepo; }
  getUserStatsRepository() { return this.userStatsRepo; }
}
