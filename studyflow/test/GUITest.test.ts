/**
 * 实验七：GUI软件构造 - 单元测试
 * 测试观察者模式、事件驱动、PracticeModel等
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ObservableSubject, EventBus, PracticeModel } from '../src/patterns/Observer';
import { GUIController } from '../src/gui/controllers/GUIController';

// ============================================================
// 测试1: 观察者模式 - ObservableSubject
// ============================================================
describe('ObservableSubject (观察者模式)', () => {
  it('应该能注册观察者', () => {
    const subject = new ObservableSubject<number>();
    const observer = { update: vi.fn() };
    subject.attach(observer);
    expect(subject.getObserverCount()).toBe(1);
  });

  it('应该能移除观察者', () => {
    const subject = new ObservableSubject<number>();
    const observer = { update: vi.fn() };
    subject.attach(observer);
    subject.detach(observer);
    expect(subject.getObserverCount()).toBe(0);
  });

  it('不应该重复注册同一观察者', () => {
    const subject = new ObservableSubject<number>();
    const observer = { update: vi.fn() };
    subject.attach(observer);
    subject.attach(observer);
    expect(subject.getObserverCount()).toBe(1);
  });

  it('应该通知所有已注册的观察者', () => {
    const subject = new ObservableSubject<string>();
    const obs1 = { update: vi.fn() };
    const obs2 = { update: vi.fn() };
    subject.attach(obs1);
    subject.attach(obs2);
    subject.notify('test-data');
    expect(obs1.update).toHaveBeenCalledWith('test-data');
    expect(obs2.update).toHaveBeenCalledWith('test-data');
  });

  it('移除观察者后不再接收通知', () => {
    const subject = new ObservableSubject<number>();
    const observer = { update: vi.fn() };
    subject.attach(observer);
    subject.detach(observer);
    subject.notify(42);
    expect(observer.update).not.toHaveBeenCalled();
  });
});

// ============================================================
// 测试2: 事件总线 - EventBus（观察者模式应用）
// ============================================================
describe('EventBus (事件驱动)', () => {
  let bus: EventBus;

  beforeEach(() => {
    bus = EventBus.getInstance();
    bus.clear();
  });

  it('应该是单例', () => {
    const bus1 = EventBus.getInstance();
    const bus2 = EventBus.getInstance();
    expect(bus1).toBe(bus2);
  });

  it('应该能监听和触发事件', () => {
    const handler = vi.fn();
    bus.on('test-event', handler);
    bus.emit('test-event', { data: 'hello' });
    expect(handler).toHaveBeenCalledWith({ data: 'hello' });
  });

  it('应该能移除事件监听器', () => {
    const handler = vi.fn();
    bus.on('test-event', handler);
    bus.off('test-event', handler);
    bus.emit('test-event', {});
    expect(handler).not.toHaveBeenCalled();
  });

  it('应该支持多个参数', () => {
    const handler = vi.fn();
    bus.on('multi-arg', handler);
    bus.emit('multi-arg', 1, 'two', { three: 3 });
    expect(handler).toHaveBeenCalledWith(1, 'two', { three: 3 });
  });

  it('不触发未注册的事件不报错', () => {
    expect(() => bus.emit('non-existent-event', {})).not.toThrow();
  });
});

// ============================================================
// 测试3: PracticeModel - 被观察者（数据模型）
// ============================================================
describe('PracticeModel (练习模型)', () => {
  let model: PracticeModel;

  beforeEach(() => {
    model = new PracticeModel();
  });

  it('初始状态应该是generate模式', () => {
    const state = model.getState();
    expect(state.mode).toBe('generate');
    expect(state.currentQuestions).toHaveLength(0);
    expect(state.isPracticing).toBe(false);
  });

  it('设置题目后应该切换到practice模式', () => {
    const mockQuestions = [
      { id: 'q1', operand1: 3, operand2: 4, operation: 'addition' as any, answer: 7, difficulty: 'easy' as any },
      { id: 'q2', operand1: 10, operand2: 5, operation: 'subtraction' as any, answer: 5, difficulty: 'easy' as any },
    ];
    model.setQuestions(mockQuestions);
    const state = model.getState();
    expect(state.mode).toBe('practice');
    expect(state.currentQuestions).toHaveLength(2);
    expect(state.currentIndex).toBe(0);
    expect(state.isPracticing).toBe(true);
  });

  it('应该通知观察者当题目设置时', () => {
    const observer = { update: vi.fn() };
    model.attach(observer);
    model.setQuestions([
      { id: 'q1', operand1: 1, operand2: 2, operation: 'addition' as any, answer: 3, difficulty: 'easy' as any },
    ]);
    expect(observer.update).toHaveBeenCalledTimes(1);
  });

  it('应该能提交答案', () => {
    model.setQuestions([
      { id: 'q1', operand1: 3, operand2: 4, operation: 'addition' as any, answer: 7, difficulty: 'easy' as any },
    ]);
    model.submitAnswer('q1', 7);
    const state = model.getState();
    expect(state.answers.get('q1')).toBe(7);
  });

  it('应该能向后导航', () => {
    model.setQuestions([
      { id: 'q1', operand1: 1, operand2: 2, operation: 'addition' as any, answer: 3, difficulty: 'easy' as any },
      { id: 'q2', operand1: 4, operand2: 5, operation: 'addition' as any, answer: 9, difficulty: 'easy' as any },
    ]);
    model.nextQuestion();
    expect(model.getState().currentIndex).toBe(1);
  });

  it('不应该超出题目范围向后导航', () => {
    model.setQuestions([
      { id: 'q1', operand1: 1, operand2: 2, operation: 'addition' as any, answer: 3, difficulty: 'easy' as any },
    ]);
    model.nextQuestion(); // already at last
    expect(model.getState().currentIndex).toBe(0);
  });

  it('reset后应该回到初始状态', () => {
    model.setQuestions([
      { id: 'q1', operand1: 1, operand2: 2, operation: 'addition' as any, answer: 3, difficulty: 'easy' as any },
    ]);
    model.reset();
    const state = model.getState();
    expect(state.mode).toBe('generate');
    expect(state.currentQuestions).toHaveLength(0);
  });
});

// ============================================================
// 测试4: GUIController - 控制器测试
// ============================================================
describe('GUIController (GUI控制器)', () => {
  it('应该能创建GUIController实例', () => {
    const controller = new GUIController();
    expect(controller).toBeDefined();
    expect(controller.getModel()).toBeDefined();
    expect(controller.getEventBus()).toBeDefined();
  });

  it('初始状态应该是generate模式', () => {
    const controller = new GUIController();
    const state = controller.getCurrentState();
    expect(state.mode).toBe('generate');
  });

  it('generateQuestions应该通过EventBus触发事件', () => {
    const controller = new GUIController();
    const bus = controller.getEventBus();
    const handler = vi.fn();
    bus.on('questions:generated', handler);
    controller.generateQuestions(10, 'easy', 'addition');
    expect(handler).toHaveBeenCalled();
  });

  it('generateQuestions后状态应该变为practice模式', () => {
    const controller = new GUIController();
    controller.generateQuestions(5, 'easy', 'addition');
    const state = controller.getCurrentState();
    expect(state.mode).toBe('practice');
    expect(state.currentQuestions.length).toBeGreaterThan(0);
  });

  it('reset应该通过EventBus触发事件', () => {
    const controller = new GUIController();
    const bus = controller.getEventBus();
    const handler = vi.fn();
    bus.on('practice:reset', handler);
    controller.reset();
    expect(handler).toHaveBeenCalled();
  });
});
