/**
 * GUI控制器 - 事件驱动编程
 */
import { QuestionGeneratorImpl } from '../infrastructure/QuestionGeneratorImpl';
import { AnswerGraderImpl } from '../infrastructure/AnswerGraderImpl';
import { StatsServiceImpl } from '../infrastructure/StatsServiceImpl';
import { StorageServiceImpl } from '../infrastructure/StorageServiceImpl';
import { QuestionGenerationOptions, Difficulty, OperationType } from '../domain/Question';
import { AnswerSubmission } from '../domain/Answer';
import { PracticeModel, PracticeState, EventBus } from '../patterns/Observer';

export class GUIController {
  private generator: QuestionGeneratorImpl;
  private grader: AnswerGraderImpl;
  private statsService: StatsServiceImpl;
  private storageService: StorageServiceImpl;
  private model: PracticeModel;
  private eventBus: EventBus;

  constructor() {
    this.generator = new QuestionGeneratorImpl();
    this.grader = new AnswerGraderImpl();
    this.statsService = new StatsServiceImpl();
    this.storageService = new StorageServiceImpl();
    this.model = new PracticeModel();
    this.eventBus = EventBus.getInstance();
  }

  getModel(): PracticeModel { return this.model; }
  getEventBus(): EventBus { return this.eventBus; }

  generateQuestions(count: number, difficulty: Difficulty, operation: OperationType): void {
    const options: QuestionGenerationOptions = { count, difficulty, operation };
    const questionSet = this.generator.generate(options);
    this.model.setQuestions(questionSet.questions);
    this.storageService.saveQuestions(questionSet.questions).catch(err => {
      this.eventBus.emit('error', { message: '保存题目失败', error: err });
    });
    this.eventBus.emit('questions:generated', { count: questionSet.totalCount, difficulty: questionSet.difficulty, operation: questionSet.operation });
  }

  submitAnswer(questionId: string, userAnswer: number, timeSpentMs: number): void {
    this.model.submitAnswer(questionId, userAnswer);
    const state = this.model.getState();
    const question = state.currentQuestions.find(q => q.id === questionId);
    if (question) {
      const result = this.grader.grade({ questionId, userAnswer, timeSpentMs }, question);
      this.eventBus.emit('answer:graded', { questionId, isCorrect: result.isCorrect, correctAnswer: result.correctAnswer, userAnswer: result.userAnswer });
    }
  }

  nextQuestion(): void { this.model.nextQuestion(); this.eventBus.emit('question:navigate', { direction: 'next' }); }
  prevQuestion(): void { this.model.prevQuestion(); this.eventBuf.emit('question:navigate', { direction: 'prev' }); }
  goToQuestion(index: number): void { this.model.goToQuestion(index); this.eventBus.emit('question:navigate', { direction: 'jump', index }); }

  async finishPractice(): Promise<void> {
    const state = this.model.getState();
    const submissions: AnswerSubmission[] = [];
    for (const [questionId, userAnswer] of state.answers.entries()) {
      submissions.push({ questionId, userAnswer, timeSpentMs: 0 });
    }
    const gradedResults = this.grader.gradeBatch(submissions, state.currentQuestions);
    const answers = gradedResults.map(result => this.grader.createAnswer(result));
    const sessionStats = this.statsService.calculateSessionStats(answers);
    this.model.finishPractice(gradedResults, sessionStats);
    await this.storageService.saveAnswers(answers);
    this.eventBus.emit('practice:finished', { totalQuestions: sessionStats.totalQuestions, correctCount: sessionStats.correctCount, accuracyRate: sessionStats.accuracyRate });
  }

  reset(): void { this.model.reset(); this.eventBus.emit('practice:reset', {}); }
  getCurrentState(): PracticeState { return this.model.getState(); }
}
