/**
 * 观察者 - 统计信息显示器
 */
import { Observer, PracticeState } from '../patterns/Observer';
import { SessionStats } from '../domain/Statistics';

export class StatsDisplay implements Observer<PracticeState> {
  private element: HTMLElement | null = null;
  constructor(elementId: string) { this.element = document.getElementById(elementId); }

  update(state: PracticeState): void {
    if (!this.element) return;
    if (state.mode === 'practice') {
      const answered = state.answers.size;
      const total = state.currentQuestions.length;
      const progress = total > 0 ? Math.round((answered / total) * 100) : 0;
      this.element.innerHTML = `<div class="stats-panel"><h3>练习进度</h3><div class="progress-bar"><div class="progress-fill" style="width: ${progress}%"></div></div><p>已完成: ${answered} / ${total} (${progress}%)</p><p>当前题目: ${state.currentIndex + 1}</p></div>`;
    } else if (state.mode === 'result' && state.sessionStats) {
      this.renderResult(state.sessionStats);
    } else {
      this.element.innerHTML = `<div class="stats-panel"><h3>欢迎使用口算练习系统</h3><p>请选择题目参数并点击"生成题目"开始练习</p></div>`;
    }
  }

  private renderResult(stats: SessionStats): void {
    if (!this.element) return;
    this.element.innerHTML = `<div class="stats-panel result"><h3>练习结果</h3><div class="stat-item"><span class="stat-label">总题数:</span><span class="stat-value">${stats.totalQuestions}</span></div><div class="stat-item correct"><span class="stat-label">正确:</span><span class="stat-value">${stats.correctCount}</span></div><div class="stat-item wrong"><span class="stat-label">错误:</span><span class="stat-value">${stats.wrongCount}</span></div><div class="stat-item"><span class="stat-label">正确率:</span><span class="stat-value">${stats.accuracyRate}%</span></div><div class="stat-item"><span class="stat-label">平均用时:</span><span class="stat-value">${(stats.averageTimeMs / 1000).toFixed(1)}秒</span></div></div>`;
  }
}
