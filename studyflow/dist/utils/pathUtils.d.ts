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
export declare function ensureDirectoryExists(dirPath: string, options?: EnsureDirOptions): Promise<void>;
export declare function ensureDirectoryExistsSync(dirPath: string, options?: EnsureDirOptions): void;
export declare function getDataFilePath(fileName: string, options?: DataPathOptions): string;
export declare function generateBackupPath(originalPath: string, options?: BackupPathOptions): string;
export declare function getDataFilePathWithEnsure(fileName: string, options?: DataPathOptions): Promise<string>;
export declare function getDataFilePathWithEnsureSync(fileName: string, options?: DataPathOptions): string;
//# sourceMappingURL=pathUtils.d.ts.map