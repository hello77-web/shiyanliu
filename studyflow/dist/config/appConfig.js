"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.appConfig = void 0;
exports.getQuestionFilePath = getQuestionFilePath;
exports.getAnswerFilePath = getAnswerFilePath;
exports.getSessionFilePath = getSessionFilePath;
exports.getStatsFilePath = getStatsFilePath;
exports.getDifficultyRange = getDifficultyRange;
const path_1 = __importDefault(require("path"));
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