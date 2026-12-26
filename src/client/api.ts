/**
 * 浏览器 → host 的同源 JSON API 封装（与 dsh-pet 的 /api/pet/* 同模式）。
 * @module dsh-personal-todo/client/api
 */

import type { DockSettings, ExecRun, ReminderStyle, SoundSettings, TodoAttachment, TodoExecConfig, TodoItem, TodoState } from '../types.ts'

const API_BASE = '/api/personal-todo'

function errorCode(payload: unknown, fallback: string): string {
  const record = typeof payload === 'object' && payload !== null ? payload as { error?: unknown } : undefined
  return typeof record?.error === 'string' ? record.error : fallback
}

async function todoFetch<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(path, body === undefined
    ? {}
    : {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      })
  if (!response.ok) {
    let payload: unknown = null
    try {
      payload = await response.json()
    } catch {
      // 没有 JSON 错误体时退回 HTTP 状态码。
    }
    throw new Error(errorCode(payload, `todo ${path} failed: ${response.status}`))
  }
  return (await response.json()) as T
}

/** 存储位置迁移结果（host 端返回 dataDir/files/bytes）。 */
export interface StorageMigrationResult {
  dataDir: string
  files: number
  bytes: number
}

/** 存储位置迁移失败：prefer code 做本地化映射，message 保留原始错误。 */
export class StorageMigrationError extends Error {
  readonly code: string

  constructor(code: string) {
    super(code)
    this.name = 'StorageMigrationError'
    this.code = code
  }
}

export interface TodoAddPayload {
  title: string
  note: string
  /** 标签（可选，单选）。 */
  tag?: string
  dueAt?: number
  reminderStyle: ReminderStyle
  confirmOnComplete: boolean
  /** 绑上就给这条待办开「交给 agent 执行」。 */
  exec?: TodoExecConfig
}

export const todoApi = {
  /** 在文件管理器里打开数据目录（自定义音效放这里）。 */
  openDir: () => todoFetch<{ ok: boolean, dir?: string }>('/api/personal-todo/open-dir', {}),
  /** 把整个数据目录复制到 targetDir 并切换过去；旧目录保留。 */
  migrateStorage: async (targetDir: string): Promise<StorageMigrationResult> => {
    const path = '/api/personal-todo/storage/migrate'
    const response = await fetch(path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ targetDir }),
    })
    let payload: unknown = null
    try {
      payload = await response.json()
    } catch {
      // 没有 JSON body 时用 HTTP 状态码兜底。
    }
    if (!response.ok) {
      const code = typeof (payload as { error?: unknown } | null)?.error === 'string'
        ? ((payload as { error: string }).error)
        : `http-${response.status}`
      throw new StorageMigrationError(code)
    }
    return payload as StorageMigrationResult
  },
  state: () => todoFetch<TodoState>('/api/personal-todo/state'),
  add: (input: TodoAddPayload) => todoFetch<{ ok: boolean, todo: TodoItem }>('/api/personal-todo/add', input),
  /** 附件的浏览器地址：图片走 inline 预览，其他文件按下载返回。 */
  attachmentUrl: (todoId: string, attachmentId: string): string =>
    `${API_BASE}/attachment/file?todoId=${encodeURIComponent(todoId)}&attachmentId=${encodeURIComponent(attachmentId)}`,
  /** 上传一个附件：原始二进制 + 文件名查询参数（host 负责复制进当前存储位置）。 */
  uploadAttachment: async (todoId: string, blob: Blob, name: string): Promise<{ ok: boolean, todo: TodoItem, attachment: TodoAttachment }> => {
    const path = `${API_BASE}/attachment/upload?todoId=${encodeURIComponent(todoId)}&name=${encodeURIComponent(name)}`
    const response = await fetch(path, {
      method: 'POST',
      headers: { 'content-type': blob.type === '' ? 'application/octet-stream' : blob.type },
      body: blob,
    })
    let payload: unknown = null
    try {
      payload = await response.json()
    } catch {
      // 没有 JSON 错误体时退回 HTTP 状态码。
    }
    if (!response.ok) {
      throw new Error(errorCode(payload, `todo ${path} failed: ${response.status}`))
    }
    return payload as { ok: boolean, todo: TodoItem, attachment: TodoAttachment }
  },
  removeAttachment: (todoId: string, attachmentId: string) =>
    todoFetch<{ ok: boolean, todo: TodoItem }>('/api/personal-todo/attachment/delete', { todoId, attachmentId }),
  /** 测试系统通知：Windows 走宿主 Toast，其他平台由前端发网页通知。 */
  notifyTest: () => todoFetch<{ ok: boolean, backend: 'host' | 'web', sent: boolean }>('/api/personal-todo/notify/test', {}),
  update: (id: string, patch: Record<string, unknown>) =>
    todoFetch<{ ok: boolean }>('/api/personal-todo/update', { id, patch }),
  remove: (id: string) => todoFetch<{ ok: boolean }>('/api/personal-todo/delete', { id }),
  complete: (id: string) => todoFetch<{ ok: boolean }>('/api/personal-todo/complete', { id }),
  snooze: (id: string, minutes: number) => todoFetch<{ ok: boolean }>('/api/personal-todo/snooze', { id, minutes }),
  dismissReminder: (reminderId: string) =>
    todoFetch<{ ok: boolean }>('/api/personal-todo/dismiss-reminder', { reminderId }),
  /** 认领一条提醒：`won:true` 才由本窗口弹（多标签页互斥）。 */
  claimReminder: (reminderId: string) =>
    todoFetch<{ ok: boolean, won: boolean, claimedAt?: number }>('/api/personal-todo/claim-reminder', { reminderId }),
  /** 一键清掉过期未弹的提醒。 */
  dismissExpired: () => todoFetch<{ ok: boolean, removed: number }>('/api/personal-todo/dismiss-expired', {}),
  setSettings: (settings: {
    soundByStyle?: Partial<Record<ReminderStyle, boolean>>
    snoozeMinutes?: number[]
    sound?: Partial<SoundSettings>
    dock?: Partial<DockSettings>
    tags?: string[]
    reminderOptions?: number[]
  }) => todoFetch<{ ok: boolean }>('/api/personal-todo/set-settings', { settings }),
  /** 导入：接受导出文件原文；按 id + createdAt 去重，imported 里带计数。 */
  importTodos: (payload: unknown) =>
    todoFetch<{ ok: boolean, added: number, skipped: number, invalid: number }>('/api/personal-todo/import', payload),
  /** 日历订阅地址（系统日历「添加日历 → 订阅 URL」）。 */
  calendarUrl: (): string => new URL('/api/personal-todo/calendar.ics', window.location.origin).toString(),
  /** 交给 agent 执行：host 上起会话并回写结果（浏览器关着也照跑）。 */
  startExec: (id: string, options: { confirmToken?: string } = {}) =>
    todoFetch<{ ok: boolean, error?: string, confirmToken?: string, run?: ExecRun }>('/api/personal-todo/exec/start', {
      id,
      ...(options.confirmToken === undefined ? {} : { confirmToken: options.confirmToken }),
    }),
  cancelExec: (runId: string) =>
    todoFetch<{ ok: boolean, error?: string, run?: ExecRun }>('/api/personal-todo/exec/cancel', { runId }),
  execRuns: (id?: string) =>
    todoFetch<{ ok: boolean, runs: ExecRun[] }>('/api/personal-todo/exec/runs' + (id === undefined ? '' : '?id=' + encodeURIComponent(id))),
}
