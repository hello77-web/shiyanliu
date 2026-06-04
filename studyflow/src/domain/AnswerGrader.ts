import { Answer, GradedResult, AnswerSubmission } from './Answer';
import { Question } from './Question';

function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

export class AnswerGrader {
  grade(submission: AnswerSubmission, question: Question): GradedResult {
    const isCorrect = submission.userAnswer === question.answer;
    
    return {
      questionId: question.id,
      userAnswer: submission.userAnswer,
      correctAnswer: question.answer,
      isCorrect,
      timeSpentMs: submission.timeSpentMs,
    };
  }
  
  gradeBatch(submissions: AnswerSubmission[], questions: Question[]): GradedResult[] {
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
  
  createAnswer(result: GradedResult): Answer {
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