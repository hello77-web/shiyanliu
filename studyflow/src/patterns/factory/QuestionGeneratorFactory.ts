/**
 * 实验九：基于复用的软件构造 - 工厂方法模式
 * 使用工厂方法模式创建题目生成器，支持按类型扩展
 *
 * 工厂方法模式要点：
 * - 抽象工厂（QuestionGeneratorFactory）：定义创建接口
 * - 具体工厂：AdditionGeneratorFactory / SubtractionGeneratorFactory / MixedGeneratorFactory
 * - 符合开放封闭原则：新增运算类型只需新增工厂类，无需修改已有代码
 */

import { QuestionGeneratorImpl } from '../../infrastructure/QuestionGeneratorImpl';
import { QuestionGenerationOptions, OperationType, Difficulty, GeneratedQuestionSet } from '../../domain/Question';

// ============================================================
// 抽象工厂接口
// ============================================================
export interface QuestionGeneratorFactory {
  /** 工厂方法：创建题目集合 */
  createQuestionSet(count: number, difficulty: Difficulty): GeneratedQuestionSet;
  /** 获取工厂支持的运算类型描述 */
  getOperationLabel(): string;
  /** 获取运算类型 */
  getOperationType(): OperationType;
}

// ============================================================
// 具体工厂：加法题目生成器工厂
// ============================================================
export class AdditionGeneratorFactory implements QuestionGeneratorFactory {
  private generator = new QuestionGeneratorImpl();

  createQuestionSet(count: number, difficulty: Difficulty): GeneratedQuestionSet {
    const options: QuestionGenerationOptions = { count, difficulty, operation: 'addition' };
    return this.generator.generate(options);
  }

  getOperationLabel(): string { return '加法'; }
  getOperationType(): OperationType { return 'addition'; }
}

// ============================================================
// 具体工厂：减法题目生成器工厂
// ============================================================
export class SubtractionGeneratorFactory implements QuestionGeneratorFactory {
  private generator = new QuestionGeneratorImpl();

  createQuestionSet(count: number, difficulty: Difficulty): GeneratedQuestionSet {
    const options: QuestionGenerationOptions = { count, difficulty, operation: 'subtraction' };
    return this.generator.generate(options);
  }

  getOperationLabel(): string { return '减法'; }
  getOperationType(): OperationType { return 'subtraction'; }
}

// ============================================================
// 具体工厂：混合运算题目生成器工厂（加法 + 减法）
// ============================================================
export class MixedGeneratorFactory implements QuestionGeneratorFactory {
  private additionFactory = new AdditionGeneratorFactory();
  private subtractionFactory = new SubtractionGeneratorFactory();

  createQuestionSet(count: number, difficulty: Difficulty): GeneratedQuestionSet {
    const addCount = Math.ceil(count / 2);
    const subCount = count - addCount;
    const addSet = this.additionFactory.createQuestionSet(addCount, difficulty);
    const subSet = this.subtractionFactory.createQuestionSet(subCount, difficulty);
    return {
      questions: [...addSet.questions, ...subSet.questions],
      totalCount: count,
      difficulty,
      operation: 'mixed' as OperationType,
    };
  }

  getOperationLabel(): string { return '加减混合'; }
  getOperationType(): OperationType { return 'mixed' as OperationType; }
}

// ============================================================
// 工厂选择器：根据运算类型选择对应工厂
// ============================================================
export class GeneratorFactorySelector {
  private static factories: Map<string, QuestionGeneratorFactory> = new Map([
    ['addition',    new AdditionGeneratorFactory()],
    ['subtraction', new SubtractionGeneratorFactory()],
    ['mixed',       new MixedGeneratorFactory()],
  ]);

  /**
   * 根据运算类型获取对应工厂（工厂方法模式核心）
   */
  static getFactory(operation: string): QuestionGeneratorFactory {
    const factory = this.factories.get(operation);
    if (!factory) {
      throw new Error(`不支持的运算类型: ${operation}。支持: ${[...this.factories.keys()].join(', ')}`);
    }
    return factory;
  }

  /**
   * 获取所有支持的工厂
   */
  static getAllFactories(): QuestionGeneratorFactory[] {
    return [...this.factories.values()];
  }

  /**
   * 注册新工厂（开放封闭原则：对扩展开放）
   */
  static register(operation: string, factory: QuestionGeneratorFactory): void {
    this.factories.set(operation, factory);
  }
}
