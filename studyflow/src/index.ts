import { QuestionGenerator } from './domain/QuestionGenerator';
import { AnswerGrader } from './domain/AnswerGrader';
import { StorageService } from './services/StorageService';
import { StatsService } from './services/StatsService';
import { appConfig } from './config/appConfig';

async function main() {
  console.log('====================================');
  console.log('      口算练习系统 v1.0.0');
  console.log('====================================\n');

  const generator = new QuestionGenerator();
  const grader = new AnswerGrader();
  const storage = new StorageService();
  const stats = new StatsService();

  console.log('生成题目...');
  const questionSet = generator.generate({
    count: appConfig.question.defaultCount,
    difficulty: appConfig.question.defaultDifficulty,
    operation: appConfig.question.defaultOperation,
  });

  console.log(`已生成 ${questionSet.totalCount} 道${questionSet.difficulty}难度的${questionSet.operation}题目\n`);

  for (let i = 0; i < questionSet.questions.length; i++) {
    const q = questionSet.questions[i];
    console.log(`${i + 1}. ${q.operand1} ${getOperatorSymbol(q.operation)} ${q.operand2} = ?`);
  }

  await storage.saveQuestions(questionSet.questions);
  console.log('\n题目已保存到数据文件');

  console.log('\n====================================');
  console.log('              练习完成');
  console.log('====================================');
}

function getOperatorSymbol(operation: string): string {
  switch (operation) {
    case 'addition': return '+';
    case 'subtraction': return '-';
    case 'multiplication': return '×';
    case 'division': return '÷';
    default: return '+';
  }
}

main().catch(console.error);