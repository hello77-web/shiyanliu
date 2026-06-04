/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ 896:
/***/ ((module) => {

module.exports = require("fs");

/***/ }),

/***/ 928:
/***/ ((module) => {

module.exports = require("path");

/***/ }),

/***/ 732:
/***/ (function(__unused_webpack_module, exports, __nccwpck_require__) {


var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.appConfig = void 0;
exports.getQuestionFilePath = getQuestionFilePath;
exports.getAnswerFilePath = getAnswerFilePath;
exports.getSessionFilePath = getSessionFilePath;
exports.getStatsFilePath = getStatsFilePath;
exports.getDifficultyRange = getDifficultyRange;
const path_1 = __importDefault(__nccwpck_require__(928));
function getEnvNumber(key, defaultValue) {
    const value = process.env[key];
    if (value === undefined)
        return defaultValue;
    const num = parseInt(value, 10);
    return isNaN(num) ? defaultValue : num;
}
function getEnvString(key, defaultValue) {
    return process.env[key] ?? defaultValue;
}
exports.appConfig = {
    question: {
        defaultCount: getEnvNumber('APP_QUESTION_DEFAULT_COUNT', 10),
        minValue: getEnvNumber('APP_QUESTION_MIN_VALUE', 1),
        maxValue: getEnvNumber('APP_QUESTION_MAX_VALUE', 100),
        defaultDifficulty: getEnvString('APP_QUESTION_DEFAULT_DIFFICULTY', 'medium'),
        defaultOperation: getEnvString('APP_QUESTION_DEFAULT_OPERATION', 'addition'),
    },
    storage: {
        dataDir: path_1.default.resolve(getEnvString('APP_STORAGE_DATA_DIR', './data')),
        questionsFile: getEnvString('APP_STORAGE_QUESTIONS_FILE', 'questions.json'),
        answersFile: getEnvString('APP_STORAGE_ANSWERS_FILE', 'answers.json'),
        sessionsFile: getEnvString('APP_STORAGE_SESSIONS_FILE', 'sessions.json'),
        statsFile: getEnvString('APP_STORAGE_STATS_FILE', 'stats.json'),
    },
    difficultyRanges: {
        easy: {
            min: getEnvNumber('APP_DIFFICULTY_EASY_MIN', 1),
            max: getEnvNumber('APP_DIFFICULTY_EASY_MAX', 10),
        },
        medium: {
            min: getEnvNumber('APP_DIFFICULTY_MEDIUM_MIN', 10),
            max: getEnvNumber('APP_DIFFICULTY_MEDIUM_MAX', 50),
        },
        hard: {
            min: getEnvNumber('APP_DIFFICULTY_HARD_MIN', 50),
            max: getEnvNumber('APP_DIFFICULTY_HARD_MAX', 100),
        },
    },
};
function getQuestionFilePath() {
    return path_1.default.join(exports.appConfig.storage.dataDir, exports.appConfig.storage.questionsFile);
}
function getAnswerFilePath() {
    return path_1.default.join(exports.appConfig.storage.dataDir, exports.appConfig.storage.answersFile);
}
function getSessionFilePath() {
    return path_1.default.join(exports.appConfig.storage.dataDir, exports.appConfig.storage.sessionsFile);
}
function getStatsFilePath() {
    return path_1.default.join(exports.appConfig.storage.dataDir, exports.appConfig.storage.statsFile);
}
function getDifficultyRange(difficulty) {
    return exports.appConfig.difficultyRanges[difficulty];
}
//# sourceMappingURL=appConfig.js.map

/***/ }),

/***/ 706:
/***/ ((__unused_webpack_module, exports) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.AnswerGrader = void 0;
function generateId() {
    return Math.random().toString(36).substring(2, 15);
}
class AnswerGrader {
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
exports.AnswerGrader = AnswerGrader;
//# sourceMappingURL=AnswerGrader.js.map

/***/ }),

/***/ 158:
/***/ ((__unused_webpack_module, exports) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.QuestionGenerator = void 0;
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
class QuestionGenerator {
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
exports.QuestionGenerator = QuestionGenerator;
//# sourceMappingURL=QuestionGenerator.js.map

/***/ }),

/***/ 629:
/***/ ((__unused_webpack_module, exports) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.StatsService = void 0;
class StatsService {
    calculateSessionStats(answers) {
        const totalQuestions = answers.length;
        const correctCount = answers.filter(a => a.isCorrect).length;
        const wrongCount = totalQuestions - correctCount;
        const totalTimeMs = answers.reduce((sum, a) => sum + a.timeSpentMs, 0);
        const accuracyRate = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;
        const averageTimeMs = totalQuestions > 0 ? totalTimeMs / totalQuestions : 0;
        return {
            totalQuestions,
            correctCount,
            wrongCount,
            accuracyRate: Math.round(accuracyRate * 100) / 100,
            averageTimeMs: Math.round(averageTimeMs),
            totalTimeMs,
        };
    }
    updateUserStats(session, existingStats) {
        if (!existingStats) {
            return {
                userId: 'default',
                totalPractices: 1,
                totalQuestions: session.questionsCompleted,
                correctAnswers: session.correctAnswers,
                accuracyRate: this.calculateAccuracy(session.correctAnswers, session.questionsCompleted),
                averageTimeMs: session.totalTimeMs,
                bestStreak: 1,
            };
        }
        const newTotalQuestions = existingStats.totalQuestions + session.questionsCompleted;
        const newCorrectAnswers = existingStats.correctAnswers + session.correctAnswers;
        return {
            ...existingStats,
            totalPractices: existingStats.totalPractices + 1,
            totalQuestions: newTotalQuestions,
            correctAnswers: newCorrectAnswers,
            accuracyRate: this.calculateAccuracy(newCorrectAnswers, newTotalQuestions),
            averageTimeMs: Math.round((existingStats.averageTimeMs * existingStats.totalPractices + session.totalTimeMs) /
                (existingStats.totalPractices + 1)),
            bestStreak: Math.max(existingStats.bestStreak, 1),
        };
    }
    calculateAccuracy(correct, total) {
        if (total === 0)
            return 0;
        return Math.round((correct / total) * 10000) / 100;
    }
    async getDailyStats(date) {
        return null;
    }
    async getWeeklyStats(startDate, endDate) {
        return null;
    }
}
exports.StatsService = StatsService;
//# sourceMappingURL=StatsService.js.map

/***/ }),

/***/ 235:
/***/ (function(__unused_webpack_module, exports, __nccwpck_require__) {


var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.StorageService = void 0;
const pathUtils_1 = __nccwpck_require__(336);
const fs_1 = __importDefault(__nccwpck_require__(896));
class StorageService {
    constructor() {
        this.questionsPath = (0, pathUtils_1.getDataFilePathWithEnsureSync)('questions', { dataDir: './data', extension: '.json' });
        this.answersPath = (0, pathUtils_1.getDataFilePathWithEnsureSync)('answers', { dataDir: './data', extension: '.json' });
        this.sessionsPath = (0, pathUtils_1.getDataFilePathWithEnsureSync)('sessions', { dataDir: './data', extension: '.json' });
        this.statsPath = (0, pathUtils_1.getDataFilePathWithEnsureSync)('stats', { dataDir: './data', extension: '.json' });
    }
    async saveQuestions(questions) {
        const existing = await this.loadQuestions();
        const allQuestions = [...existing, ...questions];
        await fs_1.default.promises.writeFile(this.questionsPath, JSON.stringify(allQuestions, null, 2));
    }
    async loadQuestions() {
        try {
            const content = await fs_1.default.promises.readFile(this.questionsPath, 'utf-8');
            return JSON.parse(content);
        }
        catch {
            return [];
        }
    }
    async saveAnswers(answers) {
        const existing = await this.loadAnswers();
        const allAnswers = [...existing, ...answers];
        await fs_1.default.promises.writeFile(this.answersPath, JSON.stringify(allAnswers, null, 2));
    }
    async loadAnswers() {
        try {
            const content = await fs_1.default.promises.readFile(this.answersPath, 'utf-8');
            return JSON.parse(content);
        }
        catch {
            return [];
        }
    }
    async savePracticeSession(session) {
        const existing = await this.loadPracticeSessions();
        const allSessions = [...existing, session];
        await fs_1.default.promises.writeFile(this.sessionsPath, JSON.stringify(allSessions, null, 2));
    }
    async loadPracticeSessions() {
        try {
            const content = await fs_1.default.promises.readFile(this.sessionsPath, 'utf-8');
            return JSON.parse(content);
        }
        catch {
            return [];
        }
    }
    async saveUserStats(stats) {
        await fs_1.default.promises.writeFile(this.statsPath, JSON.stringify(stats, null, 2));
    }
    async loadUserStats(userId) {
        try {
            const content = await fs_1.default.promises.readFile(this.statsPath, 'utf-8');
            const stats = JSON.parse(content);
            return stats.userId === userId ? stats : null;
        }
        catch {
            return null;
        }
    }
}
exports.StorageService = StorageService;
//# sourceMappingURL=StorageService.js.map

/***/ }),

/***/ 336:
/***/ (function(__unused_webpack_module, exports, __nccwpck_require__) {


var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.ensureDirectoryExists = ensureDirectoryExists;
exports.ensureDirectoryExistsSync = ensureDirectoryExistsSync;
exports.getDataFilePath = getDataFilePath;
exports.generateBackupPath = generateBackupPath;
exports.getDataFilePathWithEnsure = getDataFilePathWithEnsure;
exports.getDataFilePathWithEnsureSync = getDataFilePathWithEnsureSync;
const fs_1 = __importDefault(__nccwpck_require__(896));
const path_1 = __importDefault(__nccwpck_require__(928));
const DEFAULT_DATA_DIR = 'data';
const DEFAULT_EXTENSION = '.json';
const DEFAULT_TIMESTAMP_FORMAT = 'YYYYMMDD_HHmmss';
const DEFAULT_BACKUP_SUFFIX = '.bak';
async function ensureDirectoryExists(dirPath, options = {}) {
    const { recursive = true } = options;
    if (!dirPath) {
        throw new Error('Directory path is required');
    }
    try {
        await fs_1.default.promises.mkdir(dirPath, { recursive });
    }
    catch (error) {
        const err = error;
        if (err.code !== 'EEXIST') {
            throw new Error(`Failed to create directory "${dirPath}": ${err.message}`);
        }
    }
}
function ensureDirectoryExistsSync(dirPath, options = {}) {
    const { recursive = true } = options;
    if (!dirPath) {
        throw new Error('Directory path is required');
    }
    try {
        fs_1.default.mkdirSync(dirPath, { recursive });
    }
    catch (error) {
        const err = error;
        if (err.code !== 'EEXIST') {
            throw new Error(`Failed to create directory "${dirPath}": ${err.message}`);
        }
    }
}
function getDataFilePath(fileName, options = {}) {
    if (!fileName) {
        throw new Error('File name is required');
    }
    const { dataDir = DEFAULT_DATA_DIR, extension = DEFAULT_EXTENSION } = options;
    const baseName = path_1.default.basename(fileName, path_1.default.extname(fileName));
    return path_1.default.join(dataDir, `${baseName}${extension}`);
}
function generateBackupPath(originalPath, options = {}) {
    if (!originalPath) {
        throw new Error('Original path is required');
    }
    const { timestampFormat = DEFAULT_TIMESTAMP_FORMAT, suffix = DEFAULT_BACKUP_SUFFIX } = options;
    const dir = path_1.default.dirname(originalPath);
    const ext = path_1.default.extname(originalPath);
    const baseName = path_1.default.basename(originalPath, ext);
    const timestamp = formatTimestamp(new Date(), timestampFormat);
    return path_1.default.join(dir, `${baseName}_${timestamp}${ext}${suffix}`);
}
function formatTimestamp(date, format) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return format
        .replace('YYYY', String(year))
        .replace('MM', month)
        .replace('DD', day)
        .replace('HH', hours)
        .replace('mm', minutes)
        .replace('ss', seconds);
}
async function getDataFilePathWithEnsure(fileName, options = {}) {
    const filePath = getDataFilePath(fileName, options);
    const dirPath = path_1.default.dirname(filePath);
    await ensureDirectoryExists(dirPath);
    return filePath;
}
function getDataFilePathWithEnsureSync(fileName, options = {}) {
    const filePath = getDataFilePath(fileName, options);
    const dirPath = path_1.default.dirname(filePath);
    ensureDirectoryExistsSync(dirPath);
    return filePath;
}
//# sourceMappingURL=pathUtils.js.map

/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __nccwpck_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		var threw = true;
/******/ 		try {
/******/ 			__webpack_modules__[moduleId].call(module.exports, module, module.exports, __nccwpck_require__);
/******/ 			threw = false;
/******/ 		} finally {
/******/ 			if(threw) delete __webpack_module_cache__[moduleId];
/******/ 		}
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/compat */
/******/ 	
/******/ 	if (typeof __nccwpck_require__ !== 'undefined') __nccwpck_require__.ab = __dirname + "/";
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry need to be wrapped in an IIFE because it uses a non-standard name for the exports (exports).
(() => {
var exports = __webpack_exports__;

Object.defineProperty(exports, "__esModule", ({ value: true }));
const QuestionGenerator_1 = __nccwpck_require__(158);
const AnswerGrader_1 = __nccwpck_require__(706);
const StorageService_1 = __nccwpck_require__(235);
const StatsService_1 = __nccwpck_require__(629);
const appConfig_1 = __nccwpck_require__(732);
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
})();

module.exports = __webpack_exports__;
/******/ })()
;