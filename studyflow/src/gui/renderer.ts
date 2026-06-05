/**
 * GUI渲染进程入口 - 事件驱动编程
 */
import { GUIController } from './controllers/GUIController';
import { StatsDisplay } from './observers/StatsDisplay';
import { QuestionDisplay } from './observers/QuestionDisplay';
import { EventBus } from '../patterns/Observer';
import { Difficulty, OperationType } from '../domain/Question';

export function initGUI(): void {
  const controller = new GUIController();
  const model = controller.getModel();
  const eventBus = controller.getEventBus();

  const statsDisplay = new StatsDisplay('stats-panel');
  const questionDisplay = new QuestionDisplay('question-panel');
  model.attach(statsDisplay);
  model.attach(questionDisplay);
  statsDisplay.update(model.getState());

  // 事件绑定
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (target.id === 'generate-btn') {
      const count = parseInt((document.getElementById('question-count') as HTMLInputElement)?.value || '10');
      const difficulty = (document.getElementById('difficulty') as HTMLSelectElement)?.value as Difficulty;
      const operation = (document.getElementById('operation') as HTMLSelectElement)?.value as OperationType;
      controller.generateQuestions(count, difficulty, operation);
    }
    if (target.id === 'prev-btn') controller.prevQuestion();
    if (target.id === 'next-btn') controller.nextQuestion();
    if (target.id === 'finish-btn') controller.finishPractice().catch(console.error);
    if (target.id === 'reset-btn') controller.reset();
    if (target.classList.contains('grid-btn')) {
      controller.goToQuestion(parseInt(target.getAttribute('data-index') || '0'));
    }
  });

  document.addEventListener('keypress', (e) => {
    const target = e.target as HTMLElement;
    if (target.id === 'answer-input' && e.key === 'Enter') {
      const input = target as HTMLInputElement;
      const questionId = input.getAttribute('data-question-id') || '';
      const userAnswer = parseFloat(input.value);
      if (!isNaN(userAnswer)) {
        controller.submitAnswer(questionId, userAnswer, 0);
        const state = controller.getCurrentState();
        if (state.currentIndex < state.currentQuestions.length - 1) controller.nextQuestion();
      }
    }
  });

  document.addEventListener('focusout', (e) => {
    const target = e.target as HTMLElement;
    if (target.id === 'answer-input') {
      const input = target as HTMLInputElement;
      const questionId = input.getAttribute('data-question-id') || '';
      const userAnswer = parseFloat(input.value);
      if (!isNaN(userAnswer) && questionId) controller.submitAnswer(questionId, userAnswer, 0);
    }
  });

  eventBus.on('questions:generated', (data) => console.log(`题目已生成: ${data.count}道`));
  eventBus.on('answer:graded', (data) => console.log(`答题结果: ${data.isCorrect ? '正确' : '错误'}`));
  eventBus.on('practice:finished', (data) => console.log(`练习完成! 正确率: ${data.accuracyRate}%`));
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => initGUI());
}
