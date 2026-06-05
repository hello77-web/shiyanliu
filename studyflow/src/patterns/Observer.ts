/**
 * 观察者模式 - Subject接口
 */
export interface Observer<T> {
  update(data: T): void;
}

export interface Subject<T> {
  attach(observer: Observer<T>): void;
  detach(observer: Observer<T>): void;
  notify(data: T): void;
}

export class ObservableSubject<T> implements Subject<T> {
  private observers: Observer<T>[] = [];

  attach(observer: Observer<T>): void {
    if (!this.observers.includes(observer)) {
      this.observers.push(observer);
    }
  }

  detach(observer: Observer<T>): void {
    const index = this.observers.indexOf(observer);
    if (index > -1) {
      this.observers.splice(index, 1);
    }
  }

  notify(data: T): void {
    for (const observer of this.observers) {
      observer.update(data);
    }
  }

  getObserverCount(): number {
    return this.observers.length;
  }
}

export type EventCallback = (...args: any[]) => void;

export class EventBus {
  private static instance: EventBus;
  private listeners: Map<string, EventCallback[]> = new Map();

  private constructor() {}

  static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  on(event: string, callback: EventCallback): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  off(event: string, callback: EventCallback): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(event: string, ...args: any[]): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      for (const callback of callbacks) {
        callback(...args);
      }
    }
  }

  clear(): void {
    this.listeners.clear();
  }
}

import { Question } from '../domain/Question';
import { GradedResult } from '../domain/Answer';
import { SessionStats } from '../domain/Statistics';

export interface PracticeState {
  currentQuestions: Question[];
  currentIndex: number;
  answers: Map<string, number>;
  gradedResults: GradedResult[];
  sessionStats: SessionStats | null;
  isPracticing: boolean;
  mode: 'generate' | 'practice' | 'result';
}

export class PracticeModel extends ObservableSubject<PracticeState> {
  private state: PracticeState;

  constructor() {
    super();
    this.state = {
      currentQuestions: [],
      currentIndex: 0,
      answers: new Map(),
      gradedResults: [],
      sessionStats: null,
      isPracticing: false,
      mode: 'generate',
    };
  }

  getState(): PracticeState { return { ...this.state }; }

  setQuestions(questions: Question[]): void {
    this.state = { ...this.state, currentQuestions: questions, currentIndex: 0, answers: new Map(), gradedResults: [], sessionStats: null, isPracticing: true, mode: 'practice' };
    this.notify(this.state);
  }

  submitAnswer(questionId: string, answer: number): void {
    this.state.answers.set(questionId, answer);
    this.notify(this.state);
  }

  nextQuestion(): void {
    if (this.state.currentIndex < this.state.currentQuestions.length - 1) {
      this.state = { ...this.state, currentIndex: this.state.currentIndex + 1 };
      this.notify(this.state);
    }
  }

  prevQuestion(): void {
    if (this.state.currentIndex > 0) {
      this.state = { ...this.state, currentIndex: this.state.currentIndex - 1 };
      this.notify(this.state);
    }
  }

  goToQuestion(index: number): void {
    if (index >= 0 && index < this.state.currentQuestions.length) {
      this.state = { ...this.state, currentIndex: index };
      this.notify(this.state);
    }
  }

  finishPractice(gradedResults: GradedResult[], sessionStats: SessionStats): void {
    this.state = { ...this.state, gradedResults, sessionStats, isPracticing: false, mode: 'result' };
    this.notify(this.state);
  }

  reset(): void {
    this.state = { currentQuestions: [], currentIndex: 0, answers: new Map(), gradedResults: [], sessionStats: null, isPracticing: false, mode: 'generate' };
    this.notify(this.state);
  }
}
