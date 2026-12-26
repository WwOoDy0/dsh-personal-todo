/**
 * 附件文件存储：文件统一放在 `<数据目录>/attachments/<待办ID>/` 下，随存储位置迁移一起复制。
 * 手动移除/删除待办时移动到这个目录的 `trash/attachments/`（不物理删除）；
 * 完成待办则按用户要求永久删除该待办的附件。
 * @module dsh-personal-todo/attachments
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

/** 清理展示文件名：去掉路径和不可见字符，保留中文等正常字符。 */
export function sanitizeAttachmentDisplayName(raw: unknown): string {
  const source = typeof raw === 'string' ? raw.trim() : ''
  const base = source.replace(/\\/g, '/').split('/').pop() ?? ''
  const cleaned = base.replace(/[\u0000-\u001f\u007f]/g, '').trim()
  return cleaned === '' ? 'file' : cleaned.slice(0, 200)
}

/** 清洗 MIME；只用于 content-type 头，不能含换行。 */
export function normalizeAttachmentMime(raw: unknown): string {
  const mime = typeof raw === 'string' ? raw.trim().toLowerCase().replace(/[\r\n]/g, '').slice(0, 100) : ''
  return mime === '' ? 'application/octet-stream' : mime
}

/** 生成安全的存储文件名：`<附件id>-<清理后的原文件名>`。 */
export function makeStoredAttachmentName(id: string, displayName: string): string {
  const safe = displayName
    .replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/g, '_')
    .replace(/[. ]+$/g, '')
    .trim()
  const part = (safe === '' ? 'file' : safe).slice(0, 120)
  return `${id}-${part}`
}

/** 防止从数据文件里读入的 storedName 跳出附件目录。 */
export function isSafeStoredName(name: string): boolean {
  return name !== '' && name !== '.' && name !== '..' && !/[\\/]/.test(name)
}

/** 待办 id 转目录名：UUID 保持原样，异常字符百分号转义。 */
function todoKey(todoId: string): string {
  return encodeURIComponent(todoId)
}

export function attachmentRoot(dataDir: string): string {
  return join(dataDir, 'attachments')
}

export function attachmentTodoDir(dataDir: string, todoId: string): string {
  return join(attachmentRoot(dataDir), todoKey(todoId))
}

export function attachmentTrashDir(dataDir: string): string {
  return join(dataDir, 'trash', 'attachments')
}

export function attachmentFilePath(dataDir: string, todoId: string, storedName: string): string {
  if (!isSafeStoredName(storedName)) throw new Error('invalid-attachment')
  return join(attachmentTodoDir(dataDir, todoId), storedName)
}

/** 写入附件（先写临时文件再重命名，避免写一半的附件被读走）。 */
export function writeAttachmentFile(dataDir: string, todoId: string, storedName: string, data: Buffer): void {
  const dir = attachmentTodoDir(dataDir, todoId)
  mkdirSync(dir, { recursive: true })
  const target = attachmentFilePath(dataDir, todoId, storedName)
  const tmp = `${target}.tmp-${process.pid}-${Date.now()}`
  writeFileSync(tmp, data)
  renameSync(tmp, target)
}

export function readAttachmentFile(dataDir: string, todoId: string, storedName: string): Buffer {
  return readFileSync(attachmentFilePath(dataDir, todoId, storedName))
}

/** 移除一个附件：移到 trash/attachments/ 而不是物理删除。 */
export function moveAttachmentToTrash(dataDir: string, todoId: string, storedName: string): void {
  const source = attachmentFilePath(dataDir, todoId, storedName)
  if (!existsSync(source)) return
  const trash = attachmentTrashDir(dataDir)
  mkdirSync(trash, { recursive: true })
  const target = join(trash, `${Date.now()}-${storedName}`)
  renameSync(source, target)
  try {
    const dir = attachmentTodoDir(dataDir, todoId)
    if (readdirSync(dir).length === 0) rmdirSync(dir)
  } catch {
    // 只是清理空目录，失败不影响附件移除。
  }
}

/** 删除待办时把整个附件目录移到回收区（保留原始文件，不物理删除）。 */
export function moveTodoAttachmentsToTrash(dataDir: string, todoId: string): void {
  const source = attachmentTodoDir(dataDir, todoId)
  if (!existsSync(source)) return
  const trash = attachmentTrashDir(dataDir)
  mkdirSync(trash, { recursive: true })
  const stamp = new Date().toISOString().replace(/[:.]/g, '').replace(/-/g, '').replace('T', '-')
  let target = join(trash, `${todoKey(todoId)}-${stamp}`)
  for (let i = 1; existsSync(target) && i < 1000; i += 1) target = join(trash, `${todoKey(todoId)}-${stamp}-${i}`)
  renameSync(source, target)
}

/**
 * 完成待办时永久删除该待办复制的附件（用户明确要求）。
 * 只删本插件附件目录下这个待办的文件夹，不碰原文件。
 */
export function deleteTodoAttachmentFiles(dataDir: string, todoId: string): void {
  const dir = attachmentTodoDir(dataDir, todoId)
  if (!existsSync(dir)) return
  rmSync(dir, { recursive: true, force: true })
  // 正常情况下上面的 rmSync 已删掉全部；这里再兜底删一次空目录。
  try {
    if (existsSync(dir)) rmdirSync(dir)
  } catch {
    // ignore
  }
}
