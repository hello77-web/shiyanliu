import { StorageService } from '../application/StorageService';
import { Question } from '../domain/Question';
import { Answer } from '../domain/Answer';
import { PracticeSession, UserStats } from '../domain/Statistics';
import { getDataFilePathWithEnsureSync } from '../utils/pathUtils';
import fs from 'fs';

export class StorageServiceImpl implements StorageService {
  private questionsPath: string;
  private answersPath: string;
  private sessionsPath: string;
  private statsPath: string;
  
  constructor() {
    this.questionsPath = getDataFilePathWithEnsureSync('questions', { dataDir: './data', extension: '.json' });
    this.answersPath = getDataFilePathWithEnsureSync('answers', { dataDir: './data', extension: '.json' });
    this.sessionsPath = getDataFilePathWithEnsureSync('sessions', { dataDir: './data', extension: '.json' });
    this.statsPath = getDataFilePathWithEnsureSync('stats', { dataDir: './data', extension: '.json' });
  }
  
  async saveQuestions(questions: Question[]): Promise<void> {
    const existing = await this.loadQuestions();
    const allQuestions = [...existing, ...questions];
    await fs.promises.writeFile(this.questionsPath, JSON.stringify(allQuestions, null, 2));
  }
  
  async loadQuestions(): Promise<Question[]> {
    try {
      const content = await fs.promises.readFile(this.questionsPath, 'utf-8');
      return JSON.parse(content);
    } catch {
      return [];
    }
  }
  
  async saveAnswers(answers: Answer[]): Promise<void> {
    const existing = await this.loadAnswers();
    const allAnswers = [...existing, ...answers];
    await fs.promises.writeFile(this.answersPath, JSON.stringify(allAnswers, null, 2));
  }
  
  async loadAnswers(): Promise<Answer[]> {
    try {
      const content = await fs.promises.readFile(this.answersPath, 'utf-8');
      return JSON.parse(content);
    } catch {
      return [];
    }
  }
  
  async savePracticeSession(session: PracticeSession): Promise<void> {
    const existing = await this.loadPracticeSessions();
    const allSessions = [...existing, session];
    await fs.promises.writeFile(this.sessionsPath, JSON.stringify(allSessions, null, 2));
  }
  
  async loadPracticeSessions(): Promise<PracticeSession[]> {
    try {
      const content = await fs.promises.readFile(this.sessionsPath, 'utf-8');
      return JSON.parse(content);
    } catch {
      return [];
    }
  }
  
  async saveUserStats(stats: UserStats): Promise<void> {
    await fs.promises.writeFile(this.statsPath, JSON.stringify(stats, null, 2));
  }
  
  async loadUserStats(userId: string): Promise<UserStats | null> {
    try {
      const content = await fs.promises.readFile(this.statsPath, 'utf-8');
      const stats = JSON.parse(content) as UserStats;
      return stats.userId === userId ? stats : null;
    } catch {
      return null;
    }
  }
}