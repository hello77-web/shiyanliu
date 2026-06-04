"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ensureDirectoryExists = ensureDirectoryExists;
exports.ensureDirectoryExistsSync = ensureDirectoryExistsSync;
exports.getDataFilePath = getDataFilePath;
exports.generateBackupPath = generateBackupPath;
exports.getDataFilePathWithEnsure = getDataFilePathWithEnsure;
exports.getDataFilePathWithEnsureSync = getDataFilePathWithEnsureSync;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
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