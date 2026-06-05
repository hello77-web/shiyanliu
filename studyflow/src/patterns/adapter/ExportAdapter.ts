/**
 * 实验九：基于复用的软件构造 - 适配器模式
 * 将题目导出为不同格式（Word/HTML/Text），统一接口，各自实现
 *
 * 适配器模式要点：
 * - 目标接口（ExportAdapter）：客户端期望的接口
 * - 具体适配器：WordExportAdapter / HTMLExportAdapter / TextExportAdapter
 * - 通过适配器把"不兼容"的导出库包装成统一接口
 */

import { Question } from '../../domain/Question';
import { Answer } from '../../domain/Answer';
import * as fs from 'fs';
import * as path from 'path';

// ============================================================
// 目标接口：统一导出适配器
// ============================================================
export interface ExportAdapter {
  /** 导出题目 */
  exportQuestions(questions: Question[], outputPath: string): Promise<void>;
  /** 导出答题结果 */
  exportResults(questions: Question[], answers: Answer[], outputPath: string): Promise<void>;
  /** 获取格式名称 */
  getFormatName(): string;
  /** 获取文件扩展名 */
  getFileExtension(): string;
}

// ============================================================
// 具体适配器1：HTML格式导出
// ============================================================
export class HTMLExportAdapter implements ExportAdapter {
  async exportQuestions(questions: Question[], outputPath: string): Promise<void> {
    const rows = questions.map((q, i) => {
      const op = this.getOpSymbol(q.operation);
      return `<tr><td>${i + 1}</td><td>${q.operand1} ${op} ${q.operand2} = ____</td><td>${q.difficulty}</td></tr>`;
    }).join('\n');

    const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>口算练习题</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; }
    h1 { text-align: center; color: #333; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th, td { border: 1px solid #ddd; padding: 10px; text-align: center; }
    th { background: #4CAF50; color: white; }
    tr:nth-child(even) { background: #f5f5f5; }
    .footer { text-align: center; margin-top: 30px; color: #999; font-size: 12px; }
  </style>
</head>
<body>
  <h1>口算练习题（共${questions.length}题）</h1>
  <p>姓名：____________　　日期：____________　　用时：____________</p>
  <table>
    <thead><tr><th>题号</th><th>题目</th><th>难度</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="footer">由 StudyFlow 系统生成</div>
</body>
</html>`;

    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, html, 'utf-8');
  }

  async exportResults(questions: Question[], answers: Answer[], outputPath: string): Promise<void> {
    const correctCount = answers.filter(a => a.isCorrect).length;
    const accuracy = questions.length > 0 ? Math.round(correctCount / questions.length * 100) : 0;

    const rows = questions.map((q, i) => {
      const a = answers.find(ans => ans.questionId === q.id);
      const op = this.getOpSymbol(q.operation);
      const isCorrect = a?.isCorrect ?? false;
      return `<tr class="${isCorrect ? 'correct' : 'wrong'}">
        <td>${i + 1}</td>
        <td>${q.operand1} ${op} ${q.operand2}</td>
        <td>${a?.userAnswer ?? '-'}</td>
        <td>${q.answer}</td>
        <td>${isCorrect ? '✓' : '✗'}</td>
      </tr>`;
    }).join('\n');

    const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>练习结果报告</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 900px; margin: 40px auto; }
    h1 { text-align: center; }
    .summary { background: #f0f8ff; padding: 20px; border-radius: 8px; margin: 20px 0; display: flex; gap: 40px; justify-content: center; }
    .stat { text-align: center; }
    .stat .value { font-size: 2em; font-weight: bold; color: #333; }
    .stat .label { color: #666; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #ddd; padding: 10px; text-align: center; }
    th { background: #333; color: white; }
    .correct { background: #e8f5e9; }
    .wrong { background: #ffebee; }
  </style>
</head>
<body>
  <h1>练习结果报告</h1>
  <div class="summary">
    <div class="stat"><div class="value">${questions.length}</div><div class="label">总题数</div></div>
    <div class="stat"><div class="value" style="color:green">${correctCount}</div><div class="label">正确</div></div>
    <div class="stat"><div class="value" style="color:red">${questions.length - correctCount}</div><div class="label">错误</div></div>
    <div class="stat"><div class="value">${accuracy}%</div><div class="label">正确率</div></div>
  </div>
  <table>
    <thead><tr><th>题号</th><th>题目</th><th>你的答案</th><th>正确答案</th><th>结果</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;

    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, html, 'utf-8');
  }

  getFormatName(): string { return 'HTML'; }
  getFileExtension(): string { return '.html'; }

  private getOpSymbol(op: string): string {
    const map: Record<string, string> = { addition: '+', subtraction: '-', multiplication: '×', division: '÷' };
    return map[op] || '+';
  }
}

// ============================================================
// 具体适配器2：纯文本格式导出
// ============================================================
export class TextExportAdapter implements ExportAdapter {
  async exportQuestions(questions: Question[], outputPath: string): Promise<void> {
    const lines = [
      '口算练习题',
      '='.repeat(40),
      `共 ${questions.length} 题`,
      '',
    ];

    questions.forEach((q, i) => {
      const op = this.getOpSymbol(q.operation);
      lines.push(`${String(i + 1).padStart(3)}. ${q.operand1} ${op} ${q.operand2} = ____  [${q.difficulty}]`);
    });

    lines.push('', '-'.repeat(40), '由 StudyFlow 系统生成');

    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, lines.join('\n'), 'utf-8');
  }

  async exportResults(questions: Question[], answers: Answer[], outputPath: string): Promise<void> {
    const correctCount = answers.filter(a => a.isCorrect).length;
    const accuracy = questions.length > 0 ? Math.round(correctCount / questions.length * 100) : 0;

    const lines = [
      '练习结果报告',
      '='.repeat(50),
      `总题数: ${questions.length}  正确: ${correctCount}  错误: ${questions.length - correctCount}  正确率: ${accuracy}%`,
      '',
      '题号  题目              你的答案  正确答案  结果',
      '-'.repeat(50),
    ];

    questions.forEach((q, i) => {
      const a = answers.find(ans => ans.questionId === q.id);
      const op = this.getOpSymbol(q.operation);
      const expr = `${q.operand1} ${op} ${q.operand2}`.padEnd(15);
      const userAns = String(a?.userAnswer ?? '-').padEnd(8);
      const correctAns = String(q.answer).padEnd(8);
      const result = a?.isCorrect ? '✓' : '✗';
      lines.push(`${String(i + 1).padStart(3)}   ${expr}  ${userAns}  ${correctAns}  ${result}`);
    });

    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, lines.join('\n'), 'utf-8');
  }

  getFormatName(): string { return '纯文本'; }
  getFileExtension(): string { return '.txt'; }

  private getOpSymbol(op: string): string {
    const map: Record<string, string> = { addition: '+', subtraction: '-', multiplication: '×', division: '÷' };
    return map[op] || '+';
  }
}

// ============================================================
// 具体适配器3：Word格式导出（使用 docx 库）
// ============================================================
export class WordExportAdapter implements ExportAdapter {
  async exportQuestions(questions: Question[], outputPath: string): Promise<void> {
    // 尝试使用 docx 库，若不可用则退回 HTML
    try {
      const { Document, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, Packer } = await import('docx');

      const tableRows = [
        new TableRow({
          children: ['题号', '题目', '难度'].map(text =>
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text, bold: true })] })] })
          ),
        }),
        ...questions.map((q, i) => {
          const op = this.getOpSymbol(q.operation);
          return new TableRow({
            children: [
              new TableCell({ children: [new Paragraph(`${i + 1}`)] }),
              new TableCell({ children: [new Paragraph(`${q.operand1} ${op} ${q.operand2} = ____`)] }),
              new TableCell({ children: [new Paragraph(q.difficulty)] }),
            ],
          });
        }),
      ];

      const doc = new Document({
        sections: [{
          children: [
            new Paragraph({ children: [new TextRun({ text: '口算练习题', bold: true, size: 32 })], alignment: 'center' as any }),
            new Paragraph(`共 ${questions.length} 题`),
            new Paragraph(''),
            new Table({ rows: tableRows, width: { size: 100, type: WidthType.PERCENTAGE } }),
          ],
        }],
      });

      fs.mkdirSync(path.dirname(outputPath), { recursive: true });
      const buffer = await Packer.toBuffer(doc);
      fs.writeFileSync(outputPath, buffer);
    } catch {
      // docx 库未安装，降级为 HTML
      const htmlAdapter = new HTMLExportAdapter();
      await htmlAdapter.exportQuestions(questions, outputPath.replace('.docx', '.html'));
    }
  }

  async exportResults(questions: Question[], answers: Answer[], outputPath: string): Promise<void> {
    // 降级为 HTML 格式
    const htmlAdapter = new HTMLExportAdapter();
    await htmlAdapter.exportResults(questions, answers, outputPath.replace('.docx', '.html'));
  }

  getFormatName(): string { return 'Word'; }
  getFileExtension(): string { return '.docx'; }

  private getOpSymbol(op: string): string {
    const map: Record<string, string> = { addition: '+', subtraction: '-', multiplication: '×', division: '÷' };
    return map[op] || '+';
  }
}

// ============================================================
// 适配器工厂：根据格式名获取适配器
// ============================================================
export class ExportAdapterFactory {
  private static adapters: Map<string, ExportAdapter> = new Map([
    ['html', new HTMLExportAdapter()],
    ['text', new TextExportAdapter()],
    ['txt',  new TextExportAdapter()],
    ['word', new WordExportAdapter()],
    ['docx', new WordExportAdapter()],
  ]);

  static getAdapter(format: string): ExportAdapter {
    const adapter = this.adapters.get(format.toLowerCase());
    if (!adapter) {
      throw new Error(`不支持的导出格式: ${format}。支持: html, text, word`);
    }
    return adapter;
  }

  static getSupportedFormats(): string[] {
    return ['html', 'text', 'word'];
  }
}
