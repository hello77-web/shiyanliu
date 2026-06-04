"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnswerGraderImpl = void 0;
function generateId() {
    return Math.random().toString(36).substring(2, 15);
}
class AnswerGraderImpl {
    grade(submission, question) {
        const isCorrect = submission.userAnswer === question.answer;
        return {
            questionId: question.id,
            userAnswer: submission.userAnswer,
            correctAnswer: question.answer,
            isCorrect,
            timeSpentMs: submission.timeSpentMs,
        };
    }
    gradeBatch(submissions, questions) {
        const questionMap = new Map(questions.map(q => [q.id, q]));
        return submissions.map(submission => {
            const question = questionMap.get(submission.questionId);
            if (!question) {
                return {
                    questionId: submission.questionId,
                    userAnswer: submission.userAnswer,
                    correctAnswer: 0,
                    isCorrect: false,
                    timeSpentMs: submission.timeSpentMs,
                };
            }
            return this.grade(submission, question);
        });
    }
    createAnswer(result) {
        return {
            id: generateId(),
            questionId: result.questionId,
            userAnswer: result.userAnswer,
            isCorrect: result.isCorrect,
            timeSpentMs: result.timeSpentMs,
            submittedAt: new Date(),
        };
    }
}
exports.AnswerGraderImpl = AnswerGraderImpl;
//# sourceMappingURL=AnswerGraderImpl.js.map