/**
 * 实验九：基于复用的软件构造 - 图表生成器
 * 生成柱状图和饼图（SVG格式），展示练习结果统计
 */

import { Answer } from '../domain/Answer';
import { Question, OperationType } from '../domain/Question';

export interface ChartData {
  labels: string[];
  values: number[];
  colors?: string[];
  title?: string;
}

// ============================================================
// 柱状图生成器
// ============================================================
export class BarChartGenerator {
  /**
   * 生成柱状图SVG
   */
  generate(data: ChartData): string {
    const width = 500;
    const height = 300;
    const padding = { top: 40, right: 20, bottom: 60, left: 50 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const maxValue = Math.max(...data.values, 1);
    const barWidth = (chartWidth / data.values.length) * 0.6;
    const barGap = (chartWidth / data.values.length) * 0.4;
    const colors = data.colors || ['#4CAF50', '#FF5722', '#2196F3', '#FF9800', '#9C27B0'];

    const bars = data.values.map((val, i) => {
      const barHeight = (val / maxValue) * chartHeight;
      const x = padding.left + i * (barWidth + barGap) + barGap / 2;
      const y = padding.top + chartHeight - barHeight;
      const color = colors[i % colors.length];
      const label = data.labels[i];
      return `
        <rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" fill="${color}" rx="3"/>
        <text x="${x + barWidth / 2}" y="${y - 5}" text-anchor="middle" font-size="12" fill="#333">${val}</text>
        <text x="${x + barWidth / 2}" y="${padding.top + chartHeight + 20}" text-anchor="middle" font-size="11" fill="#666">${label}</text>
      `;
    });

    // Y轴刻度
    const yTicks = [0, 0.25, 0.5, 0.75, 1].map(ratio => {
      const val = Math.round(maxValue * ratio);
      const y = padding.top + chartHeight - ratio * chartHeight;
      return `
        <line x1="${padding.left}" y1="${y}" x2="${padding.left + chartWidth}" y2="${y}" stroke="#eee" stroke-width="1"/>
        <text x="${padding.left - 5}" y="${y + 4}" text-anchor="end" font-size="10" fill="#999">${val}</text>
      `;
    });

    const title = data.title ? `<text x="${width / 2}" y="20" text-anchor="middle" font-size="14" font-weight="bold" fill="#333">${data.title}</text>` : '';

    return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${width}" height="${height}" fill="white" stroke="#eee" stroke-width="1" rx="4"/>
      ${title}
      ${yTicks.join('')}
      <line x1="${padding.left}" y1="${padding.top}" x2="${padding.left}" y2="${padding.top + chartHeight}" stroke="#ccc" stroke-width="1"/>
      <line x1="${padding.left}" y1="${padding.top + chartHeight}" x2="${padding.left + chartWidth}" y2="${padding.top + chartHeight}" stroke="#ccc" stroke-width="1"/>
      ${bars.join('')}
    </svg>`;
  }

  /**
   * 生成答题结果柱状图（正确 vs 错误）
   */
  generateResultChart(correct: number, wrong: number): string {
    return this.generate({
      title: '答题结果统计',
      labels: ['正确', '错误'],
      values: [correct, wrong],
      colors: ['#4CAF50', '#F44336'],
    });
  }

  /**
   * 生成按运算类型的统计柱状图
   */
  generateOperationChart(answers: Answer[], questions: Question[]): string {
    const operationMap = new Map<OperationType, { correct: number; total: number }>();

    for (const q of questions) {
      if (!operationMap.has(q.operation)) {
        operationMap.set(q.operation, { correct: 0, total: 0 });
      }
      const stat = operationMap.get(q.operation)!;
      stat.total++;
      const a = answers.find(ans => ans.questionId === q.id);
      if (a?.isCorrect) stat.correct++;
    }

    const labelMap: Record<string, string> = { addition: '加法', subtraction: '减法', mixed: '混合' };
    const entries = [...operationMap.entries()];

    return this.generate({
      title: '各运算类型正确率',
      labels: entries.map(([op]) => labelMap[op] || op),
      values: entries.map(([, stat]) =>
        stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0
      ),
      colors: ['#2196F3', '#FF9800', '#9C27B0'],
    });
  }
}

// ============================================================
// 饼图生成器
// ============================================================
export class PieChartGenerator {
  /**
   * 生成饼图SVG
   */
  generate(data: ChartData): string {
    const size = 300;
    const cx = size / 2;
    const cy = size / 2 + 10;
    const r = 100;
    const colors = data.colors || ['#4CAF50', '#F44336', '#2196F3', '#FF9800', '#9C27B0'];

    const total = data.values.reduce((a, b) => a + b, 0);
    if (total === 0) {
      return `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        <text x="${cx}" y="${cy}" text-anchor="middle" font-size="14" fill="#999">无数据</text>
      </svg>`;
    }

    // 生成饼图扇形
    let startAngle = -Math.PI / 2; // 从顶部开始
    const slices = data.values.map((val, i) => {
      const angle = (val / total) * 2 * Math.PI;
      const endAngle = startAngle + angle;
      const x1 = cx + r * Math.cos(startAngle);
      const y1 = cy + r * Math.sin(startAngle);
      const x2 = cx + r * Math.cos(endAngle);
      const y2 = cy + r * Math.sin(endAngle);
      const largeArc = angle > Math.PI ? 1 : 0;
      const color = colors[i % colors.length];

      // 标签位置（扇形中点）
      const midAngle = startAngle + angle / 2;
      const labelR = r * 0.65;
      const lx = cx + labelR * Math.cos(midAngle);
      const ly = cy + labelR * Math.sin(midAngle);
      const percentage = Math.round((val / total) * 100);

      const slice = `
        <path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z" fill="${color}" stroke="white" stroke-width="2"/>
        ${percentage > 5 ? `<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" font-size="12" fill="white" font-weight="bold">${percentage}%</text>` : ''}
      `;
      startAngle = endAngle;
      return slice;
    });

    // 图例
    const legends = data.labels.map((label, i) => {
      const color = colors[i % colors.length];
      const lx = 10;
      const ly = 20 + i * 22;
      return `
        <rect x="${lx}" y="${ly - 8}" width="14" height="14" fill="${color}" rx="2"/>
        <text x="${lx + 18}" y="${ly + 2}" font-size="11" fill="#555">${label}: ${data.values[i]}</text>
      `;
    });

    const title = data.title ? `<text x="${cx}" y="16" text-anchor="middle" font-size="13" font-weight="bold" fill="#333">${data.title}</text>` : '';

    return `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${size}" height="${size}" fill="white" stroke="#eee" stroke-width="1" rx="4"/>
      ${title}
      ${slices.join('')}
      ${legends.join('')}
    </svg>`;
  }

  /**
   * 生成正确率饼图
   */
  generateAccuracyPie(correct: number, wrong: number): string {
    return this.generate({
      title: '正确率分析',
      labels: ['正确', '错误'],
      values: [correct, wrong],
      colors: ['#4CAF50', '#F44336'],
    });
  }

  /**
   * 生成按运算类型的题目分布饼图
   */
  generateOperationDistribution(questions: Question[]): string {
    const countMap = new Map<string, number>();
    for (const q of questions) {
      countMap.set(q.operation, (countMap.get(q.operation) || 0) + 1);
    }
    const labelMap: Record<string, string> = { addition: '加法', subtraction: '减法', mixed: '混合' };
    const entries = [...countMap.entries()];
    return this.generate({
      title: '题目类型分布',
      labels: entries.map(([op]) => labelMap[op] || op),
      values: entries.map(([, cnt]) => cnt),
      colors: ['#2196F3', '#FF9800', '#9C27B0'],
    });
  }
}
