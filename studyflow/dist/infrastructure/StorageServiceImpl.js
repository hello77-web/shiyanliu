"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageServiceImpl = void 0;
const pathUtils_1 = require("../utils/pathUtils");
const fs_1 = __importDefault(require("fs"));
class StorageServiceImpl {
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
exports.StorageServiceImpl = StorageServiceImpl;
//# sourceMappingURL=StorageServiceImpl.js.map