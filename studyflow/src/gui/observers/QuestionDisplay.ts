/**
 * 观察者 - 题目显示器
 */
import { Observer, PracticeState } from '../patterns/Observer';

export class QuestionDisplay implements Observer<PracticeState> {
  private element: HTMLElement | null = null;
  constructor(elementId: string) { this.element = document.getElementById(elementId); }

  update(state: PracticeState): void {
    if (!this.element) return;
    if (state.mode === 'practice' && state.currentQuestions.length > 0) {
      const question = state.currentQuestions[state.currentIndex];
      if (question) {
        const op = this.getOperatorSymbol(question.operation);
        const userAnswer = state.answers.get(question.id);
        let gridHtml = '<div class="grid-label">题目导航:</div><div class="grid-buttons">';
        for (let i = 0; i < state.currentQuestions.length; i++) {
          const isAnswered = state.answers.has(state.currentQuestions[i].id);
          const isCurrent = i === state.currentIndex;
          gridHtml += `<button class="grid-btn ${isCurrent ? 'current' : ''} ${isAnswered ? 'answered' : ''}" data-index="${i}">${i + 1}</button>`;
        }
        gridHtml += '</div>';
        this.element.innerHTML = `<div class="question-display"><div class="question-number">第 ${state.currentIndex + 1} 题 / 共 ${state.currentQuestions.length} 题</div><div class="question-content"><span class="operand">${question.operand1}</span><span class="operator">${op}</span><span class="operand">${question.operand2}</span><span class="equals">=</span><input type="number" id="answer-input" class="answer-input" value="${userAnswer !== undefined ? userAnswer : ''}" placeholder="输入答案" autofocus data-question-id="${question.id}" /></div><div class="question-nav"><button id="prev-btn" ${state.currentIndex === 0 ? 'disabled' : ''}>上一题</button><button id="next-btn" ${state.currentIndex === state.currentQuestions.length - 1 ? 'disabled' : ''}>下一题</button><button id="finish-btn">提交练习</button></div><div class="question-grid">${gridHtml}</div></div>`;
      }
    } else if (state.mode === 'result') {
      let html = '<div class="result-view"><h3>答题详情</h3><table class="result-table"><thead><tr><th>题号</th><th>题目</th><th>你的答案</th><th>正确答案</th><th>结果</th></tr></thead><tbody>';
      for (let i = 0; i < state.currentQuestions.length; i++) {
        const q = state.currentQuestions[i];
        const result = state.gradedResults.find(r => r.questionId === q.id);
        const opSym = this.getOperatorSymbol(q.operation);
        const isCorrect = result ? result.isCorrect : false;
        html += `<tr class="${isCorrect ? 'correct-row' : 'wrong-row'}"><td>${i + 1}</td><td>${q.operand1} ${opSym} ${q.operand2}</td><td>${result ? result.userAnswer : '-'}</td><td>${q.answer}</td><td>${isCorrect ? '✓' : '✗'}</td></tr>`;
      }
      html += '</tbody></table></div>';
      this.element.innerHTML = html;
    } else { this.element.innerHTML = ''; }
  }

  private getOperatorSymbol(operation: string): string {
    const symbols: Record<string, string> = { addition: '+', subtraction: '-', multiplication: '×', division: '÷' };
    return symbols[operation] || '+';
  }
}
