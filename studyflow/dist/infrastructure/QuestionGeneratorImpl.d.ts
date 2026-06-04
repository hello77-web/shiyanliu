import { QuestionGenerator } from '../application/QuestionGenerator';
import { Question, QuestionGenerationOptions, GeneratedQuestionSet } from '../domain/Question';
export declare class QuestionGeneratorImpl implements QuestionGenerator {
    generate(options: QuestionGenerationOptions): GeneratedQuestionSet;
    generateSingle(difficulty: string, operation: string): Question;
}
//# sourceMappingURL=QuestionGeneratorImpl.d.ts.map