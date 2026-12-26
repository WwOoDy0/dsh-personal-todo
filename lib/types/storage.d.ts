/**
 * 存储位置：默认目录解析、整目录复制校验与配置切换。
 *
 * 只依赖 node: 内置模块。默认目录仍是 `$DSH_HOME/personal-todo`（DSH_HOME 优先，
 * 否则 ~/.dsh）；自定义位置通过插件配置 `dataDir` 指定，实际切换由 TodoStorageManager
 * 负责「复制 → 校验 → 切换服务 → 保存配置」。
 * @module dsh-personal-todo/storage
 */
import type { TodoState } from './types.js';
/** 数据目录名（位于默认用户目录或用户指定的目标文件夹下）。 */
export declare const DATA_DIR_NAME = "personal-todo";
/** 主数据文件名。 */
export declare const DATA_FILE_NAME = "todos.json";
/** 默认用户数据根：$DSH_HOME（优先）或 ~/.dsh。 */
export declare function todoHomeDir(): string;
/** 默认数据目录。 */
export declare function defaultTodoDataDir(): string;
/** 指定目录内的主数据文件。 */
export declare function dataFileIn(dir: string): string;
/** 主数据文件绝对路径；不传目录时使用默认目录。 */
export declare function todoDataFile(dir?: string): string;
/** 把插件配置里的 dataDir 解析成实际目录；空值使用默认目录。盘符根目录落到其下 personal-todo。 */
export declare function resolveDataDir(configured: string | undefined): string;
/** 数据文件所在目录。 */
export declare function dataDirOfFile(file: string): string;
/** child 与 parent 相同，或 child 位于 parent 内。Windows 下按小写比较盘符/路径。 */
export declare function isSameOrInside(child: string, parent: string): boolean;
/** 点选盘符根目录（D:\）时自动落到其下的 personal-todo，避免把整盘当数据目录。 */
export declare function normalizeMigrationTarget(selected: string): string;
export declare function isStorageErrorCode(message: string): boolean;
export interface StorageMigrationSummary {
    dataDir: string;
    files: number;
    bytes: number;
}
/**
 * 复制整个数据目录到 targetDir（保留源目录），拒绝覆盖目标中已存在的同名项。
 * - 目标不存在时创建；目标是文件时抛 target-not-directory。
 * - 同目录/父子目录、已有同名文件均拒绝（target-conflict / nested-directory）。
 * - 复制后逐文件比对大小 + SHA-256，失败抛 verify-failed，不切换服务。
 */
export declare function copyTodoDataDir(sourceDirInput: string, targetDirInput: string): StorageMigrationSummary;
/** 服务层最小接口（方便测试替身）。 */
export interface StorageServiceLike {
    dataDir(): string;
    switchDataDir(dir: string): void;
    state(): TodoState;
    beginStorageMigration(): void;
    endStorageMigration(): void;
}
/** DSH `configEditor` 的最小接口。 */
export interface StorageConfigEditorLike {
    edit(entry: unknown, change: (current: Record<string, unknown>) => Record<string, unknown>): Promise<void>;
}
export interface TodoStorageManagerOptions {
    service: StorageServiceLike;
    /** 当前插件在 profile 里的配置条目（ctx.fiber.entry）。 */
    entry: unknown;
    /** 惰性取 configEditor（老版本 DSH 可能没有）。 */
    getEditor: () => StorageConfigEditorLike | undefined;
}
/**
 * 存储位置迁移编排：同一时刻只允许一次迁移；先复制校验再切换服务与保存配置。
 * 配置保存失败会自动切回原目录，避免「界面显示新目录、重启又回旧目录」。
 */
export declare class TodoStorageManager {
    private busy;
    private readonly service;
    private readonly entry;
    private readonly getEditor;
    constructor(options: TodoStorageManagerOptions);
    migrate(targetInput: string): Promise<StorageMigrationSummary>;
    private optionsSame;
}
