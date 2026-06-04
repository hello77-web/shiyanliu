import { QuestionGenerator } from '../application/QuestionGenerator';
import { Question, QuestionGenerationOptions, GeneratedQuestionSet, Difficulty, OperationType } from '../domain/Question';

function generateRandomNumber(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

function getDifficultyRange(difficulty: Difficulty): { min: number; max: number } {
  switch (difficulty) {
    case 'easy':
      return { min: 1, max: 10 };
    case 'medium':
      return { min: 10, max: 50 };
    case 'hard':
      return { min: 50, max: 100 };
    default:
      return { min: 1, max: 10 };
  }
}

export class QuestionGeneratorImpl implements QuestionGenerator {
  generate(options: QuestionGenerationOptions): GeneratedQuestionSet {
    const questions: Question[] = [];
    
    for (let i = 0; i < options.count; i++) {
      questions.push(this.generateSingle(options.difficulty, options.operation));
    }
    
    return {
      questions,
      totalCount: questions.length,
      difficulty: options.difficulty,
      operation: options.operation,
    };
  }
  
  generateSingle(difficulty: string, operation: string): Question {
    const diff = difficulty as Difficulty;
    const op = operation as OperationType;
    const range = getDifficultyRange(diff);
    
    let operand1: number;
    let operand2: number;
    let answer: number;
    
    switch (op) {
      case 'addition':
        operand1 = generateRandomNumber(range.min, range.max);
        operand2 = generateRandomNumber(range.min, range.max);
        answer = operand1 + operand2;
        break;
      case 'subtraction':
        operand1 = generateRandomNumber(range.min, range.max);
        operand2 = generateRandomNumber(range.min, Math.min(operand1, range.max));
        answer = operand1 - operand2;
        break;
      case 'multiplication':
        operand1 = generateRandomNumber(2, Math.min(12, range.max));
        operand2 = generateRandomNumber(2, Math.min(12, range.max));
        answer = operand1 * operand2;
        break;
      case 'division':
        operand2 = generateRandomNumber(2, Math.min(12, range.max));
        answer = generateRandomNumber(1, Math.min(12, range.max));
        operand1 = operand2 * answer;
        break;
      default:
        operand1 = generateRandomNumber(range.min, range.max);
        operand2 = generateRandomNumber(range.min, range.max);
        answer = operand1 + operand2;
    }
    
    return {
      id: generateId(),
      operand1,
      operand2,
      operation: op,
      answer,
      difficulty: diff,
      createdAt: new Date(),
    };
  }
}