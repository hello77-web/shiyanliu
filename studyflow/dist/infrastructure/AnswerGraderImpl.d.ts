import { AnswerGrader } from '../application/AnswerGrader';
import { Answer, GradedResult, AnswerSubmission } from '../domain/Answer';
import { Question } from '../domain/Question';
export declare class AnswerGraderImpl implements AnswerGrader {
    grade(submission: AnswerSubmission, question: Question): GradedResult;
    gradeBatch(submissions: AnswerSubmission[], questions: Question[]): GradedResult[];
    createAnswer(result: GradedResult): Answer;
}
//# sourceMappingURL=AnswerGraderImpl.d.ts.map