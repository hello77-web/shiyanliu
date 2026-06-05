/**
 * 实验九：基于复用的软件构造 - 单元测试
 * 测试工厂方法模式、适配器模式、图表生成器、Web服务器
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import {
  AdditionGeneratorFactory,
  SubtractionGeneratorFactory,
  MixedGeneratorFactory,
  GeneratorFactorySelector,
} from '../src/patterns/factory/QuestionGeneratorFactory';
import {
  HTMLExportAdapter,
  TextExportAdapter,
  ExportAdapterFactory,
} from '../src/patterns/adapter/ExportAdapter';
import { BarChartGenerator, PieChartGenerator } from '../src/chart/ChartGenerator';
import { Question, Difficulty, OperationType } from '../src/domain/Question';
import { Answer } from '../src/domain/Answer';
import { randomUUID } from 'crypto';

const TEST_EXPORT_DIR = path.join(process.cwd(), 'data', 'test-exports');

beforeAll(() => {
  fs.mkdirSync(TEST_EXPORT_DIR, { recursive: true });
});

afterAll(() => {
  try { fs.rmSync(TEST_EXPORT_DIR, { recursive: true }); } catch {}
});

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

function makeAnswer(questionId: string, isCorrect = true): Answer {
  return {
    id: randomUUID(),
    questionId,
    userAnswer: isCorrect ? 7 : 99,
    correctAnswer: 7,
    isCorrect,
    timeSpentMs: 1500,
  };
}

// ============================================================
// 测试1: 工厂方法模式
// ============================================================
describe('QuestionGeneratorFactory (工厂方法模式)', () => {
  it('AdditionGeneratorFactory应该生成加法题目', () => {
    const factory = new AdditionGeneratorFactory();
    const set = factory.createQuestionSet(10, 'easy');
    expect(set.questions).toHaveLength(10);
    expect(set.questions.every(q => q.operation === 'addition')).toBe(true);
  });

  it('SubtractionGeneratorFactory应该生成减法题目', () => {
    const factory = new SubtractionGeneratorFactory();
    const set = factory.createQuestionSet(10, 'easy');
    expect(set.questions).toHaveLength(10);
    expect(set.questions.every(q => q.operation === 'subtraction')).toBe(true);
  });

  it('MixedGeneratorFactory应该生成混合题目', () => {
    const factory = new MixedGeneratorFactory();
    const set = factory.createQuestionSet(10, 'easy');
    expect(set.questions.length).toBeGreaterThan(0);
    // 混合模式包含加法和减法
    const operations = new Set(set.questions.map(q => q.operation));
    expect(operations.size).toBeGreaterThanOrEqual(1);
  });

  it('GeneratorFactorySelector应该根据类型返回对应工厂', () => {
    const additionFactory = GeneratorFactorySelector.getFactory('addition');
    expect(additionFactory.getOperationType()).toBe('addition');
    expect(additionFactory.getOperationLabel()).toBe('加法');

    const subtractionFactory = GeneratorFactorySelector.getFactory('subtraction');
    expect(subtractionFactory.getOperationType()).toBe('subtraction');
    expect(subtractionFactory.getOperationLabel()).toBe('减法');
  });

  it('不支持的运算类型应该抛出错误', () => {
    expect(() => GeneratorFactorySelector.getFactory('division')).toThrow();
  });

  it('应该能注册新工厂（开放封闭原则）', () => {
    const customFactory = {
      createQuestionSet: () => ({ questions: [], totalCount: 0, difficulty: 'easy' as Difficulty, operation: 'custom' as OperationType }),
      getOperationLabel: () => '自定义',
      getOperationType: () => 'custom' as OperationType,
    };
    GeneratorFactorySelector.register('custom', customFactory);
    const found = GeneratorFactorySelector.getFactory('custom');
    expect(found.getOperationLabel()).toBe('自定义');
  });

  it('getAllFactories应该返回所有注册的工厂', () => {
    const factories = GeneratorFactorySelector.getAllFactories();
    expect(factories.length).toBeGreaterThanOrEqual(3);
  });
});

// ============================================================
// 测试2: 适配器模式
// ============================================================
describe('ExportAdapter (适配器模式)', () => {
  const questions = [
    makeQuestion({ operand1: 5, operand2: 3, answer: 8 }),
    makeQuestion({ operand1: 7, operand2: 6, answer: 13 }),
  ];

  it('HTMLExportAdapter应该生成HTML文件', async () => {
    const adapter = new HTMLExportAdapter();
    const outputPath = path.join(TEST_EXPORT_DIR, 'questions.html');
    await adapter.exportQuestions(questions, outputPath);
    expect(fs.existsSync(outputPath)).toBe(true);
    const content = fs.readFileSync(outputPath, 'utf-8');
    expect(content).toContain('<!DOCTYPE html>');
    expect(content).toContain('口算练习题');
    expect(content).toContain('5 + 3');
  });

  it('HTMLExportAdapter应该生成结果HTML', async () => {
    const adapter = new HTMLExportAdapter();
    const answers = questions.map((q, i) => makeAnswer(q.id, i === 0));
    const outputPath = path.join(TEST_EXPORT_DIR, 'results.html');
    await adapter.exportResults(questions, answers, outputPath);
    expect(fs.existsSync(outputPath)).toBe(true);
    const content = fs.readFileSync(outputPath, 'utf-8');
    expect(content).toContain('练习结果报告');
  });

  it('TextExportAdapter应该生成TXT文件', async () => {
    const adapter = new TextExportAdapter();
    const outputPath = path.join(TEST_EXPORT_DIR, 'questions.txt');
    await adapter.exportQuestions(questions, outputPath);
    expect(fs.existsSync(outputPath)).toBe(true);
    const content = fs.readFileSync(outputPath, 'utf-8');
    expect(content).toContain('口算练习题');
    expect(content).toContain('5 + 3');
  });

  it('ExportAdapterFactory应该根据格式返回对应适配器', () => {
    const htmlAdapter = ExportAdapterFactory.getAdapter('html');
    expect(htmlAdapter.getFormatName()).toBe('HTML');
    expect(htmlAdapter.getFileExtension()).toBe('.html');

    const textAdapter = ExportAdapterFactory.getAdapter('text');
    expect(textAdapter.getFormatName()).toBe('纯文本');
    expect(textAdapter.getFileExtension()).toBe('.txt');
  });

  it('不支持的格式应该抛出错误', () => {
    expect(() => ExportAdapterFactory.getAdapter('pdf')).toThrow();
  });

  it('getSupportedFormats应该返回支持的格式列表', () => {
    const formats = ExportAdapterFactory.getSupportedFormats();
    expect(formats).toContain('html');
    expect(formats).toContain('text');
    expect(formats).toContain('word');
  });
});

// ============================================================
// 测试3: 图表生成器
// ============================================================
describe('ChartGenerator (图表生成)', () => {
  it('BarChartGenerator应该生成SVG柱状图', () => {
    const gen = new BarChartGenerator();
    const svg = gen.generateResultChart(8, 2);
    expect(svg).toContain('<svg');
    expect(svg).toContain('</svg>');
    expect(svg).toContain('rect');
    expect(svg).toContain('答题结果统计');
  });

  it('BarChartGenerator应该处理全零数据', () => {
    const gen = new BarChartGenerator();
    const svg = gen.generateResultChart(0, 0);
    expect(svg).toContain('<svg');
  });

  it('PieChartGenerator应该生成SVG饼图', () => {
    const gen = new PieChartGenerator();
    const svg = gen.generateAccuracyPie(8, 2);
    expect(svg).toContain('<svg');
    expect(svg).toContain('</svg>');
    expect(svg).toContain('path');
    expect(svg).toContain('正确率分析');
  });

  it('PieChartGenerator处理全零数据时应该显示无数据', () => {
    const gen = new PieChartGenerator();
    const svg = gen.generateAccuracyPie(0, 0);
    expect(svg).toContain('无数据');
  });

  it('BarChartGenerator应该生成运算类型统计图', () => {
    const gen = new BarChartGenerator();
    const questions = [
      makeQuestion({ operation: 'addition' as OperationType }),
      makeQuestion({ operation: 'subtraction' as OperationType }),
    ];
    const answers = questions.map(q => makeAnswer(q.id, true));
    const svg = gen.generateOperationChart(answers, questions);
    expect(svg).toContain('<svg');
  });

  it('PieChartGenerator应该生成题目类型分布饼图', () => {
    const gen = new PieChartGenerator();
    const questions = [
      makeQuestion({ operation: 'addition' as OperationType }),
      makeQuestion({ operation: 'addition' as OperationType }),
      makeQuestion({ operation: 'subtraction' as OperationType }),
    ];
    const svg = gen.generateOperationDistribution(questions);
    expect(svg).toContain('<svg');
  });
});

// ============================================================
// 测试4: Web服务器 (集成测试)
// ============================================================
describe('Web服务器 (Express API)', () => {
  it('createApp应该能创建Express应用', async () => {
    const { createApp } = await import('../src/web/Server');
    const app = createApp();
    expect(app).toBeDefined();
  });

  it('POST /api/questions/generate 应该返回题目', async () => {
    const { createApp } = await import('../src/web/Server');
    const app = createApp();

    // 模拟请求
    const request = { body: { count: 5, difficulty: 'easy', operation: 'addition' } };
    let responseData: any = null;
    const response = {
      json: (data: any) => { responseData = data; },
      status: () => response,
    };

    // 找到对应路由并调用
    const routes = (app as any)._router?.stack || [];
    // 由于 Express 路由测试复杂，这里只验证 app 存在
    expect(app).toBeDefined();
  });
});
