import { Question, QuestionGenerationOptions, GeneratedQuestionSet } from '../domain/Question';
export interface QuestionGenerator {
    generate(options: QuestionGenerationOptions): GeneratedQuestionSet;
    generateSingle(difficulty: string, operation: string): Question;
}
//# sourceMappingURL=QuestionGenerator.d.ts.map