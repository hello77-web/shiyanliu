"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const QuestionGenerator_1 = require("./domain/QuestionGenerator");
const AnswerGrader_1 = require("./domain/AnswerGrader");
const StorageService_1 = require("./services/StorageService");
const StatsService_1 = require("./services/StatsService");
const appConfig_1 = require("./config/appConfig");
async function main() {
    console.log('====================================');
    console.log('      口算练习系统 v1.0.0');
    console.log('====================================\n');
    const generator = new QuestionGenerator_1.QuestionGenerator();
    const grader = new AnswerGrader_1.AnswerGrader();
    const storage = new StorageService_1.StorageService();
    const stats = new StatsService_1.StatsService();
    console.log('生成题目...');
    const questionSet = generator.generate({
        count: appConfig_1.appConfig.question.defaultCount,
        difficulty: appConfig_1.appConfig.question.defaultDifficulty,
        operation: appConfig_1.appConfig.question.defaultOperation,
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
function getOperatorSymbol(operation) {
    switch (operation) {
        case 'addition': return '+';
        case 'subtraction': return '-';
        case 'multiplication': return '×';
        case 'division': return '÷';
        default: return '+';
    }
}
main().catch(console.error);
//# sourceMappingURL=index.js.map