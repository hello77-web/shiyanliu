import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  ensureDirectoryExists,
  ensureDirectoryExistsSync,
  getDataFilePath,
  generateBackupPath,
  getDataFilePathWithEnsure,
  getDataFilePathWithEnsureSync,
} from '../src/utils/pathUtils';

describe('PathUtils', () => {
  const testDir = path.join(__dirname, 'test-data');
  const nestedDir = path.join(testDir, 'nested', 'deep');

  beforeEach(() => {
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true });
    }
  });

  afterEach(() => {
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true });
    }
  });

  describe('ensureDirectoryExists', () => {
    it('should create non-existent directory', async () => {
      const newDir = path.join(testDir, 'new-dir');
      
      expect(fs.existsSync(newDir)).toBe(false);
      
      await ensureDirectoryExists(newDir);
      
      expect(fs.existsSync(newDir)).toBe(true);
      expect(fs.statSync(newDir).isDirectory()).toBe(true);
    });

    it('should create nested directories recursively', async () => {
      expect(fs.existsSync(nestedDir)).toBe(false);
      
      await ensureDirectoryExists(nestedDir);
      
      expect(fs.existsSync(nestedDir)).toBe(true);
      expect(fs.statSync(nestedDir).isDirectory()).toBe(true);
    });

    it('should not throw error for existing directory', async () => {
      fs.mkdirSync(testDir, { recursive: true });
      
      expect(fs.existsSync(testDir)).toBe(true);
      
      await expect(ensureDirectoryExists(testDir)).resolves.not.toThrow();
    });

    it('should work with recursive option set to false for existing dir', async () => {
      fs.mkdirSync(testDir, { recursive: true });
      
      await expect(ensureDirectoryExists(testDir, { recursive: false })).resolves.not.toThrow();
    });
  });

  describe('ensureDirectoryExistsSync', () => {
    it('should create non-existent directory synchronously', () => {
      const newDir = path.join(testDir, 'new-dir-sync');
      
      expect(fs.existsSync(newDir)).toBe(false);
      
      ensureDirectoryExistsSync(newDir);
      
      expect(fs.existsSync(newDir)).toBe(true);
      expect(fs.statSync(newDir).isDirectory()).toBe(true);
    });

    it('should create nested directories recursively synchronously', () => {
      expect(fs.existsSync(nestedDir)).toBe(false);
      
      ensureDirectoryExistsSync(nestedDir);
      
      expect(fs.existsSync(nestedDir)).toBe(true);
    });

    it('should not throw error for existing directory synchronously', () => {
      fs.mkdirSync(testDir, { recursive: true });
      
      expect(() => ensureDirectoryExistsSync(testDir)).not.toThrow();
    });
  });

  describe('getDataFilePath', () => {
    it('should generate correct path with default options', () => {
      const result = getDataFilePath('tasks');
      
      expect(result).toBe(path.join('data', 'tasks.json'));
    });

    it('should use custom dataDir option', () => {
      const result = getDataFilePath('tasks', { dataDir: './custom-data' });
      
      expect(result).toBe(path.join('./custom-data', 'tasks.json'));
    });

    it('should use custom extension option', () => {
      const result = getDataFilePath('tasks', { extension: '.txt' });
      
      expect(result).toBe(path.join('data', 'tasks.txt'));
    });

    it('should strip existing extension from filename', () => {
      const result = getDataFilePath('tasks.csv', { extension: '.json' });
      
      expect(result).toBe(path.join('data', 'tasks.json'));
    });

    it('should handle filename without extension', () => {
      const result = getDataFilePath('myfile');
      
      expect(result).toBe(path.join('data', 'myfile.json'));
    });
  });

  describe('generateBackupPath', () => {
    it('should add .bak suffix by default', () => {
      const result = generateBackupPath('./data/tasks.json');
      
      expect(result).toMatch(/\.json\.bak$/);
    });

    it('should contain timestamp in the backup filename', () => {
      const result = generateBackupPath('./data/tasks.json');
      
      expect(result).toMatch(/tasks_\d{8}_\d{6}\.json\.bak/);
    });

    it('should preserve directory structure', () => {
      const result = generateBackupPath('./data/subdir/tasks.json');
      const expectedDir = path.join('data', 'subdir');
      
      expect(result).toContain(expectedDir);
    });

    it('should use custom suffix when provided', () => {
      const result = generateBackupPath('./data/tasks.json', { suffix: '.backup' });
      
      expect(result).toMatch(/\.json\.backup$/);
    });

    it('should handle file without extension', () => {
      const result = generateBackupPath('./data/readme');
      
      expect(result).toMatch(/readme_\d{8}_\d{6}\.bak$/);
    });
  });

  describe('getDataFilePathWithEnsure', () => {
    it('should create directory and return file path', async () => {
      const filePath = await getDataFilePathWithEnsure('test.json', { dataDir: path.join(testDir, 'new-data') });
      
      expect(fs.existsSync(path.dirname(filePath))).toBe(true);
      expect(filePath).toBe(path.join(testDir, 'new-data', 'test.json'));
    });

    it('should work with custom extension', async () => {
      const filePath = await getDataFilePathWithEnsure('test', { dataDir: testDir, extension: '.txt' });
      
      expect(fs.existsSync(testDir)).toBe(true);
      expect(filePath).toBe(path.join(testDir, 'test.txt'));
    });
  });

  describe('getDataFilePathWithEnsureSync', () => {
    it('should create directory and return file path synchronously', () => {
      const filePath = getDataFilePathWithEnsureSync('sync-test.json', { dataDir: path.join(testDir, 'sync-data') });
      
      expect(fs.existsSync(path.dirname(filePath))).toBe(true);
      expect(filePath).toBe(path.join(testDir, 'sync-data', 'sync-test.json'));
    });

    it('should work with custom extension synchronously', () => {
      const filePath = getDataFilePathWithEnsureSync('sync-test', { dataDir: testDir, extension: '.csv' });
      
      expect(fs.existsSync(testDir)).toBe(true);
      expect(filePath).toBe(path.join(testDir, 'sync-test.csv'));
    });
  });
});