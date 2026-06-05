/**
 * 实验九：基于复用的软件构造 - Express Web服务器
 * 提供浏览器在线练习API（框架复用）
 * 
 * API路由：
 * GET  /                      - 前端页面
 * POST /api/questions/generate - 生成题目
 * POST /api/answers/submit     - 批量提交答案并评分
 * GET  /api/stats/user         - 获取用户统计
 * GET  /api/charts/result      - 获取结果图表SVG
 * GET  /api/export/:format     - 导出题目（html/text/word）
 */

import express, { Request, Response } from 'express';
import * as path from 'path';
import * as fs from 'fs';
import { QuestionGeneratorImpl } from '../infrastructure/QuestionGeneratorImpl';
import { AnswerGraderImpl } from '../infrastructure/AnswerGraderImpl';
import { StatsServiceImpl } from '../infrastructure/StatsServiceImpl';
import { BarChartGenerator, PieChartGenerator } from '../chart/ChartGenerator';
import { ExportAdapterFactory } from '../patterns/adapter/ExportAdapter';
import { GeneratorFactorySelector } from '../patterns/factory/QuestionGeneratorFactory';
import { QuestionGenerationOptions, Difficulty, OperationType, Question } from '../domain/Question';
import { AnswerSubmission } from '../domain/Answer';

export function createApp() {
  const app = express();
  app.use(express.json());

  // 静态文件（前端页面）
  const webDir = path.join(process.cwd(), 'web');
  if (fs.existsSync(webDir)) {
    app.use(express.static(webDir));
  }

  const generator = new QuestionGeneratorImpl();
  const grader = new AnswerGraderImpl();
  const statsService = new StatsServiceImpl();
  const barChart = new BarChartGenerator();
  const pieChart = new PieChartGenerator();

  // 临时存储（生产环境应使用数据库）
  let currentQuestions: Question[] = [];

  // ============================================================
  // POST /api/questions/generate - 生成题目（复用工厂方法模式）
  // ============================================================
  app.post('/api/questions/generate', (req: Request, res: Response) => {
    try {
      const { count = 20, difficulty = 'easy', operation = 'addition' } = req.body;

      // 通过工厂方法模式获取对应生成器
      const factory = GeneratorFactorySelector.getFactory(operation);
      const questionSet = factory.createQuestionSet(Number(count), difficulty as Difficulty);
      currentQuestions = questionSet.questions;

      res.json({
        success: true,
        data: {
          questions: questionSet.questions.map(q => ({
            id: q.id,
            operand1: q.operand1,
            operand2: q.operand2,
            operation: q.operation,
            difficulty: q.difficulty,
            // 注意：不返回answer字段，让用户自己算
          })),
          totalCount: questionSet.totalCount,
        },
      });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // ============================================================
  // POST /api/answers/submit - 批量提交答案并评分
  // ============================================================
  app.post('/api/answers/submit', (req: Request, res: Response) => {
    try {
      const { answers } = req.body as { answers: { questionId: string; userAnswer: number; timeSpentMs?: number }[] };

      if (!answers || !Array.isArray(answers)) {
        return res.status(400).json({ success: false, error: '缺少 answers 数组' });
      }

      const submissions: AnswerSubmission[] = answers.map(a => ({
        questionId: a.questionId,
        userAnswer: Number(a.userAnswer),
        timeSpentMs: a.timeSpentMs || 0,
      }));

      const gradedResults = grader.gradeBatch(submissions, currentQuestions);
      const answersObj = gradedResults.map(r => grader.createAnswer(r));
      const sessionStats = statsService.calculateSessionStats(answersObj);

      res.json({
        success: true,
        data: {
          results: gradedResults.map(r => ({
            questionId: r.questionId,
            isCorrect: r.isCorrect,
            userAnswer: r.userAnswer,
            correctAnswer: r.correctAnswer,
          })),
          stats: {
            totalQuestions: sessionStats.totalQuestions,
            correctCount: sessionStats.correctCount,
            wrongCount: sessionStats.wrongCount,
            accuracyRate: sessionStats.accuracyRate,
            averageTimeMs: sessionStats.averageTimeMs,
          },
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // ============================================================
  // GET /api/stats/supported-operations - 获取支持的运算类型
  // ============================================================
  app.get('/api/stats/supported-operations', (_req: Request, res: Response) => {
    const factories = GeneratorFactorySelector.getAllFactories();
    res.json({
      success: true,
      data: factories.map(f => ({
        type: f.getOperationType(),
        label: f.getOperationLabel(),
      })),
    });
  });

  // ============================================================
  // GET /api/charts/bar - 生成柱状图SVG
  // ============================================================
  app.get('/api/charts/bar', (req: Request, res: Response) => {
    const { correct = '0', wrong = '0' } = req.query as { correct: string; wrong: string };
    const svg = barChart.generateResultChart(Number(correct), Number(wrong));
    res.setHeader('Content-Type', 'image/svg+xml');
    res.send(svg);
  });

  // ============================================================
  // GET /api/charts/pie - 生成饼图SVG
  // ============================================================
  app.get('/api/charts/pie', (req: Request, res: Response) => {
    const { correct = '0', wrong = '0' } = req.query as { correct: string; wrong: string };
    const svg = pieChart.generateAccuracyPie(Number(correct), Number(wrong));
    res.setHeader('Content-Type', 'image/svg+xml');
    res.send(svg);
  });

  // ============================================================
  // GET /api/export/:format - 导出题目（复用适配器模式）
  // ============================================================
  app.get('/api/export/:format', async (req: Request, res: Response) => {
    try {
      const { format } = req.params;

      if (currentQuestions.length === 0) {
        return res.status(400).json({ success: false, error: '请先生成题目' });
      }

      const adapter = ExportAdapterFactory.getAdapter(format);
      const outputPath = path.join(process.cwd(), 'exports', `questions${adapter.getFileExtension()}`);

      await adapter.exportQuestions(currentQuestions, outputPath);

      res.download(outputPath, `口算练习题${adapter.getFileExtension()}`, err => {
        if (err) res.status(500).json({ success: false, error: '导出失败' });
      });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // ============================================================
  // GET /api/export/formats - 获取支持的导出格式
  // ============================================================
  app.get('/api/export/formats', (_req: Request, res: Response) => {
    res.json({ success: true, data: ExportAdapterFactory.getSupportedFormats() });
  });

  return app;
}

export function startServer(port = 3000): void {
  const app = createApp();
  app.listen(port, () => {
    console.log(`StudyFlow Web服务启动成功: http://localhost:${port}`);
    console.log('API路由:');
    console.log('  POST /api/questions/generate  - 生成题目');
    console.log('  POST /api/answers/submit       - 提交答案');
    console.log('  GET  /api/charts/bar           - 柱状图');
    console.log('  GET  /api/charts/pie           - 饼图');
    console.log('  GET  /api/export/:format       - 导出(html/text/word)');
  });
}
