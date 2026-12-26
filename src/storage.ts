/**
 * 存储位置：默认目录解析、整目录复制校验与配置切换。
 *
 * 只依赖 node: 内置模块。默认目录仍是 `$DSH_HOME/personal-todo`（DSH_HOME 优先，
 * 否则 ~/.dsh）；自定义位置通过插件配置 `dataDir` 指定，实际切换由 TodoStorageManager
 * 负责「复制 → 校验 → 切换服务 → 保存配置」。
 * @module dsh-personal-todo/storage
 */

import { constants, copyFileSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { homedir } from 'node:os'
import { dirname, isAbsolute, join, parse, relative, resolve } from 'node:path'
import type { TodoState } from './types.js'

/** 数据目录名（位于默认用户目录或用户指定的目标文件夹下）。 */
export const DATA_DIR_NAME = 'personal-todo'

/** 主数据文件名。 */
export const DATA_FILE_NAME = 'todos.json'

/** 默认用户数据根：$DSH_HOME（优先）或 ~/.dsh。 */
export function todoHomeDir(): string {
  return process.env.DSH_HOME ?? join(homedir(), '.dsh')
}

/** 默认数据目录。 */
export function defaultTodoDataDir(): string {
  return join(todoHomeDir(), DATA_DIR_NAME)
}

/** 指定目录内的主数据文件。 */
export function dataFileIn(dir: string): string {
  return join(dir, DATA_FILE_NAME)
}

/** 主数据文件绝对路径；不传目录时使用默认目录。 */
export function todoDataFile(dir: string = defaultTodoDataDir()): string {
  return dataFileIn(dir)
}

/** 把插件配置里的 dataDir 解析成实际目录；空值使用默认目录。盘符根目录落到其下 personal-todo。 */
export function resolveDataDir(configured: string | undefined): string {
  const value = (configured ?? '').trim()
  if (value === '') return defaultTodoDataDir()
  return normalizeMigrationTarget(value)
}

/** 数据文件所在目录。 */
export function dataDirOfFile(file: string): string {
  return dirname(file)
}

function comparable(path: string): string {
  const resolved = resolve(path)
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved
}

/** child 与 parent 相同，或 child 位于 parent 内。Windows 下按小写比较盘符/路径。 */
export function isSameOrInside(child: string, parent: string): boolean {
  const rel = relative(comparable(parent), comparable(child))
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))
}

/** 点选盘符根目录（D:\）时自动落到其下的 personal-todo，避免把整盘当数据目录。 */
export function normalizeMigrationTarget(selected: string): string {
  const target = resolve(selected)
  return target === parse(target).root ? join(target, DATA_DIR_NAME) : target
}

/** 迁移前的源码/目标预检查错误（只抛这些稳定错误码，错误文案由浏览器翻译）。 */
const KNOWN_ERRORS = new Set([
  'path-empty',
  'path-relative',
  'same-directory',
  'nested-directory',
  'target-not-directory',
  'target-conflict',
  'current-unavailable',
  'copy-failed',
  'verify-failed',
  'config-unavailable',
  'config-save-failed',
  'migration-busy',
  'active-runs',
  'storage-migrating',
])

export function isStorageErrorCode(message: string): boolean {
  return KNOWN_ERRORS.has(message)
}

export interface StorageMigrationSummary {
  dataDir: string
  files: number
  bytes: number
}

interface TreeEntry {
  rel: string
  kind: 'dir' | 'file'
  /** 源目录中的绝对路径。 */
  file: string
}

function collectTree(root: string, current: string = root): TreeEntry[] {
  const out: TreeEntry[] = []
  for (const entry of readdirSync(current, { withFileTypes: true })) {
    const absolute = join(current, entry.name)
    const rel = relative(root, absolute)
    if (entry.isDirectory()) {
      out.push({ rel, kind: 'dir', file: absolute })
      out.push(...collectTree(root, absolute))
    } else if (entry.isFile()) {
      out.push({ rel, kind: 'file', file: absolute })
    } else {
      // 符号链接 / 设备文件等：不猜语义，拒绝迁移，旧目录原样保留。
      throw new Error('copy-failed')
    }
  }
  return out
}

function sha256(file: string): string {
  return createHash('sha256').update(readFileSync(file)).digest('hex')
}

/**
 * 复制整个数据目录到 targetDir（保留源目录），拒绝覆盖目标中已存在的同名项。
 * - 目标不存在时创建；目标是文件时抛 target-not-directory。
 * - 同目录/父子目录、已有同名文件均拒绝（target-conflict / nested-directory）。
 * - 复制后逐文件比对大小 + SHA-256，失败抛 verify-failed，不切换服务。
 */
export function copyTodoDataDir(sourceDirInput: string, targetDirInput: string): StorageMigrationSummary {
  const sourceDir = resolve(sourceDirInput)
  const targetDir = resolve(targetDirInput)
  if (comparable(sourceDir) === comparable(targetDir)) throw new Error('same-directory')
  if (isSameOrInside(targetDir, sourceDir) || isSameOrInside(sourceDir, targetDir)) throw new Error('nested-directory')
  if (!existsSync(sourceDir)) throw new Error('current-unavailable')
  if (!statSync(sourceDir).isDirectory()) throw new Error('current-unavailable')

  if (existsSync(targetDir)) {
    if (!lstatSync(targetDir).isDirectory()) throw new Error('target-not-directory')
  }

  let entries: TreeEntry[]
  try {
    entries = collectTree(sourceDir)
  } catch (error) {
    if (error instanceof Error && isStorageErrorCode(error.message)) throw error
    throw new Error('copy-failed')
  }

  // 任何同名文件/目录与源树类型不匹配都拒绝；同名目录可以合并，但只往里加新文件。
  if (existsSync(targetDir)) {
    for (const entry of entries) {
      const dst = join(targetDir, entry.rel)
      if (!existsSync(dst)) continue
      const stat = lstatSync(dst)
      if (stat.isSymbolicLink()) throw new Error('target-conflict')
      if (entry.kind === 'dir') {
        if (!stat.isDirectory()) throw new Error('target-conflict')
      } else {
        throw new Error('target-conflict')
      }
    }
  } else {
    try {
      mkdirSync(targetDir, { recursive: true })
    } catch {
      throw new Error('copy-failed')
    }
  }

  try {
    for (const entry of entries) {
      const dst = join(targetDir, entry.rel)
      if (entry.kind === 'dir') {
        if (!existsSync(dst)) mkdirSync(dst, { recursive: true })
      } else {
        mkdirSync(dirname(dst), { recursive: true })
        copyFileSync(entry.file, dst, constants.COPYFILE_EXCL)
      }
    }
  } catch (error) {
    if (error instanceof Error && isStorageErrorCode(error.message)) throw error
    throw new Error('copy-failed')
  }

  // 逐文件校验：大小 + SHA-256；大小先比，能挡住大部分半截/错误目标。
  let files = 0
  let bytes = 0
  for (const entry of entries) {
    if (entry.kind === 'dir') continue
    const dst = join(targetDir, entry.rel)
    try {
      const fromStat = statSync(entry.file)
      const toStat = statSync(dst)
      if (!toStat.isFile() || fromStat.size !== toStat.size) throw new Error('verify-failed')
      if (sha256(entry.file) !== sha256(dst)) throw new Error('verify-failed')
      files += 1
      bytes += fromStat.size
    } catch (error) {
      if (error instanceof Error && isStorageErrorCode(error.message)) throw error
      throw new Error('verify-failed')
    }
  }

  return { dataDir: targetDir, files, bytes }
}

/** 服务层最小接口（方便测试替身）。 */
export interface StorageServiceLike {
  dataDir(): string
  switchDataDir(dir: string): void
  state(): TodoState
  beginStorageMigration(): void
  endStorageMigration(): void
}

/** DSH `configEditor` 的最小接口。 */
export interface StorageConfigEditorLike {
  edit(entry: unknown, change: (current: Record<string, unknown>) => Record<string, unknown>): Promise<void>
}

export interface TodoStorageManagerOptions {
  service: StorageServiceLike
  /** 当前插件在 profile 里的配置条目（ctx.fiber.entry）。 */
  entry: unknown
  /** 惰性取 configEditor（老版本 DSH 可能没有）。 */
  getEditor: () => StorageConfigEditorLike | undefined
}

/**
 * 存储位置迁移编排：同一时刻只允许一次迁移；先复制校验再切换服务与保存配置。
 * 配置保存失败会自动切回原目录，避免「界面显示新目录、重启又回旧目录」。
 */
export class TodoStorageManager {
  private busy = false
  private readonly service: StorageServiceLike
  private readonly entry: unknown
  private readonly getEditor: () => StorageConfigEditorLike | undefined

  constructor(options: TodoStorageManagerOptions) {
    this.service = options.service
    this.entry = options.entry
    this.getEditor = options.getEditor
  }

  async migrate(targetInput: string): Promise<StorageMigrationSummary> {
    if (this.busy) throw new Error('migration-busy')
    this.busy = true
    let migrationStarted = false
    try {
      const selected = typeof targetInput === 'string' ? targetInput.trim() : ''
      if (selected === '') throw new Error('path-empty')
      if (!isAbsolute(selected)) throw new Error('path-relative')
      const targetDir = normalizeMigrationTarget(selected)
      const sourceDir = this.service.dataDir()

      if (this.optionsSame(sourceDir, targetDir)) throw new Error('same-directory')
      if (isSameOrInside(targetDir, sourceDir) || isSameOrInside(sourceDir, targetDir)) throw new Error('nested-directory')
      if (!existsSync(sourceDir)) throw new Error('current-unavailable')
      if (!statSync(sourceDir).isDirectory()) throw new Error('current-unavailable')

      const editor = this.getEditor()
      if (this.entry === undefined || editor === undefined) throw new Error('config-unavailable')
      this.service.beginStorageMigration()
      migrationStarted = true

      let summary: StorageMigrationSummary
      try {
        summary = copyTodoDataDir(sourceDir, targetDir)
      } catch (error) {
        if (error instanceof Error && isStorageErrorCode(error.message)) throw error
        console.error('[dsh-personal-todo] storage copy failed:', error)
        throw new Error('copy-failed')
      }

      this.service.switchDataDir(targetDir)
      try {
        await editor.edit(this.entry, (current) => ({ ...current, dataDir: targetDir }))
      } catch (error) {
        console.error('[dsh-personal-todo] save dataDir config failed:', error)
        try {
          this.service.switchDataDir(sourceDir)
        } catch (restoreError) {
          console.error('[dsh-personal-todo] restore dataDir after config failure failed:', restoreError)
        }
        throw new Error('config-save-failed')
      }
      return summary
    } finally {
      if (migrationStarted) this.service.endStorageMigration()
      this.busy = false
    }
  }

  private optionsSame(left: string, right: string): boolean {
    return comparable(left) === comparable(right)
  }
}
