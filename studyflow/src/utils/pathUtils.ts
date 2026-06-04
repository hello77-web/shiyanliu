import fs from 'fs';
import path from 'path';

export interface EnsureDirOptions {
  recursive?: boolean;
}

export interface BackupPathOptions {
  timestampFormat?: string;
  suffix?: string;
}

export interface DataPathOptions {
  dataDir?: string;
  extension?: string;
}

const DEFAULT_DATA_DIR = 'data';
const DEFAULT_EXTENSION = '.json';
const DEFAULT_TIMESTAMP_FORMAT = 'YYYYMMDD_HHmmss';
const DEFAULT_BACKUP_SUFFIX = '.bak';

export async function ensureDirectoryExists(
  dirPath: string,
  options: EnsureDirOptions = {}
): Promise<void> {
  const { recursive = true } = options;
  
  if (!dirPath) {
    throw new Error('Directory path is required');
  }
  
  try {
    await fs.promises.mkdir(dirPath, { recursive });
  } catch (error) {
    const err = error as NodeJS.ErrnoException;
    if (err.code !== 'EEXIST') {
      throw new Error(`Failed to create directory "${dirPath}": ${err.message}`);
    }
  }
}

export function ensureDirectoryExistsSync(
  dirPath: string,
  options: EnsureDirOptions = {}
): void {
  const { recursive = true } = options;
  
  if (!dirPath) {
    throw new Error('Directory path is required');
  }
  
  try {
    fs.mkdirSync(dirPath, { recursive });
  } catch (error) {
    const err = error as NodeJS.ErrnoException;
    if (err.code !== 'EEXIST') {
      throw new Error(`Failed to create directory "${dirPath}": ${err.message}`);
    }
  }
}

export function getDataFilePath(
  fileName: string,
  options: DataPathOptions = {}
): string {
  if (!fileName) {
    throw new Error('File name is required');
  }
  
  const { dataDir = DEFAULT_DATA_DIR, extension = DEFAULT_EXTENSION } = options;
  const baseName = path.basename(fileName, path.extname(fileName));
  
  return path.join(dataDir, `${baseName}${extension}`);
}

export function generateBackupPath(
  originalPath: string,
  options: BackupPathOptions = {}
): string {
  if (!originalPath) {
    throw new Error('Original path is required');
  }
  
  const { 
    timestampFormat = DEFAULT_TIMESTAMP_FORMAT, 
    suffix = DEFAULT_BACKUP_SUFFIX 
  } = options;
  
  const dir = path.dirname(originalPath);
  const ext = path.extname(originalPath);
  const baseName = path.basename(originalPath, ext);
  const timestamp = formatTimestamp(new Date(), timestampFormat);
  
  return path.join(dir, `${baseName}_${timestamp}${ext}${suffix}`);
}

function formatTimestamp(date: Date, format: string): string {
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

export async function getDataFilePathWithEnsure(
  fileName: string,
  options: DataPathOptions = {}
): Promise<string> {
  const filePath = getDataFilePath(fileName, options);
  const dirPath = path.dirname(filePath);
  
  await ensureDirectoryExists(dirPath);
  return filePath;
}

export function getDataFilePathWithEnsureSync(
  fileName: string,
  options: DataPathOptions = {}
): string {
  const filePath = getDataFilePath(fileName, options);
  const dirPath = path.dirname(filePath);
  
  ensureDirectoryExistsSync(dirPath);
  return filePath;
}