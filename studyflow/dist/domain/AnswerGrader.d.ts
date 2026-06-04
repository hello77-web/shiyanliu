import { Answer, GradedResult, AnswerSubmission } from './Answer';
import { Question } from './Question';
export declare class AnswerGrader {
    grade(submission: AnswerSubmission, question: Question): GradedResult;
    gradeBatch(submissions: AnswerSubmission[], questions: Question[]): GradedResult[];
    createAnswer(result: GradedResult): Answer;
}
//# sourceMappingURL=AnswerGrader.d.ts.map