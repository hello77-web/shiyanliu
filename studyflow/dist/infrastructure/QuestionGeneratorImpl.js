"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QuestionGeneratorImpl = void 0;
function generateRandomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}
function generateId() {
    return Math.random().toString(36).substring(2, 15);
}
function getDifficultyRange(difficulty) {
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
class QuestionGeneratorImpl {
    generate(options) {
        const questions = [];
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
    generateSingle(difficulty, operation) {
        const diff = difficulty;
        const op = operation;
        const range = getDifficultyRange(diff);
        let operand1;
        let operand2;
        let answer;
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
exports.QuestionGeneratorImpl = QuestionGeneratorImpl;
//# sourceMappingURL=QuestionGeneratorImpl.js.map