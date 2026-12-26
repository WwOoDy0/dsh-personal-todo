/**
 * TodoService：待办 CRUD + 到期提醒调度 + 设置 + 订阅（SSE 推送源）。纯框架无关
 * （不 extend cordis Service、不依赖 @deepseek-ai/* 运行时），只依赖 node: 内置 +
 * 本地 store/types，因此 host 半 tsc 产物自包含、任何装配路径都能加载。
 * @module dsh-personal-todo/service
 */

import { randomUUID } from 'node:crypto'
import { coerceTodos, loadDocWithStatus, saveDoc, type PersistedTodoDoc } from './store.js'
import {
  deleteTodoAttachmentFiles,
  makeStoredAttachmentName,
  moveAttachmentToTrash,
  moveTodoAttachmentsToTrash,
  normalizeAttachmentMime,
  sanitizeAttachmentDisplayName,
  writeAttachmentFile,
} from './attachments.js'
import { dataDirOfFile, dataFileIn, resolveDataDir } from './storage.js'
import { clampNumber, coerceExecConfig, DEFAULT_TODO_SETTINGS, isReminderStyle, MAX_ATTACHMENTS_PER_TODO, MAX_ATTACHMENT_BYTES, MAX_RUNS_KEPT, MAX_RUNS_PER_DAY, REMINDER_STYLES, REPEAT_REMINDER_MS, sanitizeMinutesList, sanitizeReminderOptions, sanitizeTags, STALE_REMINDER_MS, type DockSettings, type ExecRun, type ExecStatus, type ReminderStyle, type SoundSettings, type TodoAddInput, type TodoAttachment, type TodoItem, type TodoPatch, type TodoSettings, type TodoState } from './types.js'

export interface TodoServiceConfig {
  /** 调度 tick 间隔（ms）。 */
  tickMs?: number
}

/** 构造 TodoService 的位置参数（兼容旧的字符串路径写法）。 */
export interface TodoServiceInit {
  /** 直接指定数据文件（测试/旧调用）。 */
  file?: string
  /** 数据目录；不传则使用默认目录。 */
  dataDir?: string
  /** 宿主是否负责直接发系统通知（Windows Toast）：标题/备注中的提示用。 */
  hostNotifications?: boolean
}

/** 认领租期：窗口被直接关掉时，租期过后允许别的窗口重新认领这条提醒。 */
const CLAIM_LEASE_MS = 10 * 60_000

/** 默认调度间隔：5 秒。 */
export const DEFAULT_TICK_MS = 5000

type StateListener = (state: TodoState) => void

/** 设置补丁（按字段允许部分更新）。 */
export interface TodoSettingsPatch {
  soundByStyle?: Partial<Record<ReminderStyle, boolean>>
  snoozeMinutes?: number[]
  sound?: Partial<SoundSettings>
  dock?: Partial<DockSettings>
  /** 可选标签清单（去空白、去重、限长）。 */
  tags?: string[]
  /** 新增代办时可选的提醒时间（分钟，去重、升序）。 */
  reminderOptions?: number[]
  /** 传入锚点会话 id；空串表示清掉（下次执行会重新建一条）。 */
  execAnchorSessionId?: string
  /**
   * 按工作区分桶的锚点表：整表覆盖，值为空串表示删掉这一桶。
   * 空对象表示清空全部锚点（下次执行重新建）。
   */
  execAnchors?: Record<string, string>
}

export class TodoService {
  private doc: PersistedTodoDoc
  private dataFile: string
  private readonly hostNotifications: boolean
  private readonly subscribers = new Set<StateListener>()
  /** 启动/切换时的读取告警（数据文件损坏已留底 / 有条目被跳过）。 */
  private loadWarning?: string
  /** 最近一次写入失败的原因（成功即清空）。 */
  private writeWarning?: string
  /** 存储位置迁移期间阻止写入，保证复制/校验看到的是同一份数据。 */
  private storageMigration = false

  constructor(init?: string | TodoServiceInit) {
    if (typeof init === 'string') {
      this.dataFile = init
    } else if (init?.file !== undefined) {
      this.dataFile = init.file
    } else {
      this.dataFile = dataFileIn(resolveDataDir(init?.dataDir))
    }
    this.hostNotifications = typeof init === 'object' && init !== null && init.hostNotifications === true
    const loaded = loadDocWithStatus(this.dataFile)
    this.doc = loaded.doc
    this.loadWarning = loaded.warning
    if (loaded.migratedFrom !== undefined) {
      console.info(`[dsh-personal-todo] 数据结构已升级：v${loaded.migratedFrom} → v${this.doc.schemaVersion}`)
    }
  }

  /** 当前数据目录（绝对路径）。 */
  dataDir(): string {
    return dataDirOfFile(this.dataFile)
  }

  /** 切换数据目录：重新载入新目录的数据文件并通知所有订阅者。 */
  switchDataDir(dir: string): void {
    const nextFile = dataFileIn(resolveDataDir(dir))
    const loaded = loadDocWithStatus(nextFile)
    this.dataFile = nextFile
    this.doc = loaded.doc
    this.loadWarning = loaded.warning
    this.writeWarning = undefined
    if (loaded.migratedFrom !== undefined) {
      console.info(`[dsh-personal-todo] 数据结构已升级：v${loaded.migratedFrom} → v${this.doc.schemaVersion}`)
    }
    this.notify()
  }

  /** 开始一次存储位置迁移：期间拒绝写入，有执行在跑时拒绝开始。 */
  beginStorageMigration(): void {
    if (this.storageMigration) throw new Error('migration-busy')
    if (this.doc.runs.some((run) => run.status === 'running')) throw new Error('active-runs')
    this.storageMigration = true
  }

  /** 结束存储位置迁移（无论成功失败都要调用）。 */
  endStorageMigration(): void {
    this.storageMigration = false
  }

  /** 迁移期间禁止写入；内部写方法统一在此把关。 */
  private assertWritable(): void {
    if (this.storageMigration) throw new Error('storage-migrating')
  }

  /** 订阅状态变化（SSE 推送用）。返回取消订阅函数。 */
  subscribe(listener: StateListener): () => void {
    this.subscribers.add(listener)
    return () => {
      this.subscribers.delete(listener)
    }
  }

  /** 完整状态快照。 */
  state(): TodoState {
    const warning = [this.loadWarning, this.writeWarning].filter((w): w is string => typeof w === 'string' && w !== '').join(' ')
    return {
      todos: this.doc.todos.map((t) => ({ ...t })),
      reminders: this.doc.reminders.map((r) => ({ ...r })),
      runs: this.doc.runs.map((r) => ({ ...r })),
      settings: this.settings(),
      dataDir: this.dataDir(),
      ...(this.hostNotifications ? { hostNotifications: true } : {}),
      now: Date.now(),
      ...(warning === '' ? {} : { warning }),
    }
  }

  /** 新建待办。 */
  add(input: TodoAddInput): TodoItem {
    this.assertWritable()
    const title = (input.title ?? '').trim()
    if (title === '') throw new Error('title-empty')
    const tag = typeof input.tag === 'string' ? input.tag.trim() : ''
    const todo: TodoItem = {
      id: randomUUID(),
      title,
      note: (input.note ?? '').trim(),
      ...(tag === '' || tag.length > 40 ? {} : { tag }),
      done: false,
      createdAt: Date.now(),
      dueAt: typeof input.dueAt === 'number' && Number.isFinite(input.dueAt) ? input.dueAt : undefined,
      reminderStyle: isReminderStyle(input.reminderStyle) ? input.reminderStyle : 'info',
      confirmOnComplete: input.confirmOnComplete === true,
      reminded: false,
      ...(input.exec === undefined ? {} : { exec: input.exec }),
    }
    this.doc.todos.unshift(todo)
    this.flush()
    return { ...todo }
  }

  /** 更新待办字段。 */
  update(id: string, patch: TodoPatch): TodoItem | null {
    this.assertWritable()
    const todo = this.doc.todos.find((t) => t.id === id)
    if (todo === undefined) return null
    if (typeof patch.title === 'string') {
      const title = patch.title.trim()
      if (title === '') throw new Error('title-empty')
      todo.title = title
    }
    if (typeof patch.note === 'string') todo.note = patch.note.trim()
    // tag：显式 null / 空串 = 清除；非空串 = 设置；缺省键 = 不动。
    if ('tag' in patch) {
      const tag = typeof patch.tag === 'string' ? patch.tag.trim() : ''
      if (tag === '' || tag.length > 40) delete todo.tag
      else todo.tag = tag
    }
    // 只有显式带上 dueAt 键才动提醒时间：缺省键表示「本次不改」，
    // 显式 undefined 表示「清空」。用 in 判断区分二者，否则改标题会连带清掉提醒。
    if ('dueAt' in patch) {
      todo.dueAt = typeof patch.dueAt === 'number' && Number.isFinite(patch.dueAt) ? patch.dueAt : undefined
      todo.reminded = false
      todo.snoozedUntil = undefined
      todo.repeatAt = undefined
    }
    if (isReminderStyle(patch.reminderStyle)) todo.reminderStyle = patch.reminderStyle
    if (typeof patch.confirmOnComplete === 'boolean') todo.confirmOnComplete = patch.confirmOnComplete
    // exec：显式 null = 解除绑定；对象 = 覆盖；缺省键 = 不动。
    if ('exec' in patch) {
      const next = patch.exec === null ? undefined : coerceExecConfig(patch.exec)
      if (next === undefined) delete todo.exec
      else todo.exec = next
    }
    if (typeof patch.done === 'boolean') {
      if (patch.done) {
        todo.done = true
        todo.completedAt = Date.now()
        todo.reminded = true
        todo.snoozedUntil = undefined
        todo.repeatAt = undefined
        this.clearRemindersFor(id)
        this.deleteAttachmentsFor(todo)
      } else {
        todo.done = false
        todo.completedAt = undefined
      }
    }
    this.flush()
    return { ...todo }
  }

  /** 删除待办（清理提醒；附件目录移到数据目录的 trash/attachments，不物理删除）。 */
  remove(id: string): void {
    this.assertWritable()
    const todo = this.doc.todos.find((t) => t.id === id)
    if (todo !== undefined) this.trashAttachmentsFor(todo)
    this.doc.todos = this.doc.todos.filter((t) => t.id !== id)
    this.clearRemindersFor(id)
    this.flush()
  }

  /** 完成待办（清理提醒；附件按用户要求永久删除）。 */
  complete(id: string): TodoItem | null {
    this.assertWritable()
    const todo = this.doc.todos.find((t) => t.id === id)
    if (todo === undefined) return null
    todo.done = true
    todo.completedAt = Date.now()
    todo.reminded = true
    todo.snoozedUntil = undefined
    todo.repeatAt = undefined
    this.clearRemindersFor(id)
    this.deleteAttachmentsFor(todo)
    this.flush()
    return { ...todo }
  }

  /** 新增附件：文件拷进数据目录的 attachments/<todoId>/，待办里只存元数据。 */
  addAttachment(todoId: string, input: { name: string; mime: string; data: Buffer }): { attachment: TodoAttachment; todo: TodoItem } {
    this.assertWritable()
    const todo = this.doc.todos.find((t) => t.id === todoId)
    if (todo === undefined) throw new Error('not-found')
    if (todo.done) throw new Error('todo-done')
    if (input.data.byteLength === 0) throw new Error('file-empty')
    if (input.data.byteLength > MAX_ATTACHMENT_BYTES) throw new Error('file-too-large')
    const current = todo.attachments ?? []
    if (current.length >= MAX_ATTACHMENTS_PER_TODO) throw new Error('attachment-limit')
    const id = randomUUID()
    const name = sanitizeAttachmentDisplayName(input.name)
    const mime = normalizeAttachmentMime(input.mime)
    const storedName = makeStoredAttachmentName(id, name)
    writeAttachmentFile(this.dataDir(), todo.id, storedName, input.data)
    const attachment: TodoAttachment = {
      id,
      name,
      mime,
      size: input.data.byteLength,
      storedName,
      addedAt: Date.now(),
    }
    todo.attachments = [...current, attachment]
    this.flush()
    return { attachment: { ...attachment }, todo: { ...todo } }
  }

  /** 移除一个附件：文件移到数据目录的 trash/attachments，不物理删除。 */
  removeAttachment(todoId: string, attachmentId: string): TodoItem {
    this.assertWritable()
    const todo = this.doc.todos.find((t) => t.id === todoId)
    if (todo === undefined) throw new Error('not-found')
    const current = todo.attachments ?? []
    const attachment = current.find((item) => item.id === attachmentId)
    if (attachment === undefined) throw new Error('attachment-not-found')
    try {
      moveAttachmentToTrash(this.dataDir(), todo.id, attachment.storedName)
    } catch {
      throw new Error('attachment-remove-failed')
    }
    const next = current.filter((item) => item.id !== attachmentId)
    if (next.length === 0) delete todo.attachments
    else todo.attachments = next
    this.flush()
    return { ...todo }
  }

  /** 稍后提醒：把已触发的提醒延后 minutes 分钟。 */
  snooze(id: string, minutes: number): TodoItem | null {
    this.assertWritable()
    const todo = this.doc.todos.find((t) => t.id === id)
    if (todo === undefined) return null
    const delayMs = Math.max(0, Math.min(24 * 60, minutes)) * 60_000
    todo.snoozedUntil = Date.now() + delayMs
    todo.reminded = false
    todo.repeatAt = undefined
    // 撤下当前提醒事件；snooze 到期后由 tick 重新触发（并从那时起继续每小时重复）。
    this.clearRemindersFor(id)
    this.flush()
    return { ...todo }
  }

  /** 忽略一条提醒（确认已看到，不再提醒）。 */
  dismissReminder(reminderId: string): void {
    this.assertWritable()
    this.doc.reminders = this.doc.reminders.filter((r) => r.id !== reminderId)
    this.flush()
  }

  /**
   * 认领一条提醒（多标签页 / 重启后不重放的互斥点）。
   * 谁先把 `claimedAt` 写进 host，谁负责弹；后到的窗口拿 `won:false` 就不再弹。
   * @returns `won` 表示本次调用是否抢到（首次认领）。
   */
  claimReminder(reminderId: string): { ok: boolean; won: boolean; claimedAt?: number } {
    this.assertWritable()
    const reminder = this.doc.reminders.find((r) => r.id === reminderId)
    if (reminder === undefined) return { ok: false, won: false }
    const now = Date.now()
    // 认领是租约而不是永久标记：抢到的窗口如果被直接关掉（toast 还没点），
    // 提醒不能就此消失。超过租期的认领允许别人再抢。
    if (reminder.claimedAt !== undefined && now - reminder.claimedAt < CLAIM_LEASE_MS) {
      return { ok: true, won: false, claimedAt: reminder.claimedAt }
    }
    reminder.claimedAt = now
    this.flush()
    return { ok: true, won: true, claimedAt: reminder.claimedAt }
  }

  /** 释放一次认领：宿主 Toast 发送失败时让下一次 tick 重试。 */
  releaseReminder(reminderId: string): void {
    this.assertWritable()
    const reminder = this.doc.reminders.find((r) => r.id === reminderId)
    if (reminder === undefined || reminder.claimedAt === undefined) return
    delete reminder.claimedAt
    this.flush()
  }

  /** 清掉所有「过期未弹」的提醒（面板上的一键忽略）。@returns 清掉的条数。 */
  dismissExpired(): number {
    this.assertWritable()
    const before = this.doc.reminders.length
    this.doc.reminders = this.doc.reminders.filter((r) => r.expired !== true)
    const removed = before - this.doc.reminders.length
    if (removed > 0) this.flush()
    return removed
  }

  /** 更新用户设置。 */
  setSettings(patch: TodoSettingsPatch): TodoSettings {
    this.assertWritable()
    if (typeof patch.soundByStyle === 'object' && patch.soundByStyle !== null) {
      const sbs = patch.soundByStyle as Partial<Record<ReminderStyle, boolean>>
      for (const key of REMINDER_STYLES) {
        if (typeof sbs[key] === 'boolean') this.doc.settings.soundByStyle[key] = sbs[key]
      }
    }
    if (Array.isArray(patch.snoozeMinutes)) {
      const cleaned = sanitizeMinutesList(patch.snoozeMinutes)
      this.doc.settings.snoozeMinutes = cleaned.length > 0 ? cleaned : [...DEFAULT_TODO_SETTINGS.snoozeMinutes]
    }
    if (typeof patch.sound === 'object' && patch.sound !== null) {
      const snd = patch.sound
      if (typeof snd.inPage === 'boolean') this.doc.settings.sound.inPage = snd.inPage
      if (snd.volume !== undefined) this.doc.settings.sound.volume = clampNumber(snd.volume, 0, 1, this.doc.settings.sound.volume)
      if (snd.dangerRepeat !== undefined) {
        this.doc.settings.sound.dangerRepeat = Math.round(clampNumber(snd.dangerRepeat, 1, 5, this.doc.settings.sound.dangerRepeat))
      }
    }
    if (typeof patch.dock === 'object' && patch.dock !== null) {
      const dock = patch.dock
      if (typeof dock.enabled === 'boolean') this.doc.settings.dock.enabled = dock.enabled
      if (typeof dock.showNext === 'boolean') this.doc.settings.dock.showNext = dock.showNext
    }
    if (Array.isArray(patch.tags)) {
      const cleaned = sanitizeTags(patch.tags)
      const removed = this.doc.settings.tags.filter((tag) => !cleaned.includes(tag))
      if (removed.some((tag) => this.doc.todos.some((todo) => !todo.done && todo.tag === tag))) {
        throw new Error('tag-in-use')
      }
      // 允许把标签全部删掉；只有请求里没有 tags 字段时才保持原样。
      this.doc.settings.tags = cleaned
    }
    if (Array.isArray(patch.reminderOptions)) {
      // 允许删光提醒时间选项；空列表时新增弹窗只有「不提醒」。
      this.doc.settings.reminderOptions = sanitizeReminderOptions(patch.reminderOptions)
    }
    if (typeof patch.execAnchorSessionId === 'string') {
      if (patch.execAnchorSessionId === '') delete this.doc.settings.execAnchorSessionId
      else this.doc.settings.execAnchorSessionId = patch.execAnchorSessionId
    }
    if (typeof patch.execAnchors === 'object' && patch.execAnchors !== null) {
      const next: Record<string, string> = { ...(this.doc.settings.execAnchors ?? {}) }
      for (const [key, value] of Object.entries(patch.execAnchors)) {
        if (typeof value !== 'string') continue
        if (value === '') delete next[key]
        else next[key] = value
      }
      if (Object.keys(next).length === 0) delete this.doc.settings.execAnchors
      else this.doc.settings.execAnchors = next
    }
    this.flush()
    return this.settings()
  }

  /** 当前设置（深拷贝）。 */
  settings(): TodoSettings {
    return {
      soundByStyle: { ...this.doc.settings.soundByStyle },
      snoozeMinutes: [...this.doc.settings.snoozeMinutes],
      sound: { ...this.doc.settings.sound },
      dock: { ...this.doc.settings.dock },
      tags: [...this.doc.settings.tags],
      reminderOptions: [...this.doc.settings.reminderOptions],
      ...(this.doc.settings.execAnchorSessionId === undefined
        ? {}
        : { execAnchorSessionId: this.doc.settings.execAnchorSessionId }),
      ...(this.doc.settings.execAnchors === undefined
        ? {}
        : { execAnchors: { ...this.doc.settings.execAnchors } }),
    }
  }

  /**
   * 调度 tick：扫描到期且未触发的待办，生成提醒事件。
   * @param now - 当前 epoch ms。
   */
  tick(now: number): void {
    if (this.storageMigration) return
    let changed = false
    for (const todo of this.doc.todos) {
      if (todo.done || todo.dueAt === undefined) continue
      if (todo.snoozedUntil !== undefined && todo.snoozedUntil > now) continue
      let point: number | undefined
      if (!todo.reminded && todo.dueAt <= now) {
        // 第一次提醒；snooze 到期后也从这里重新进入每小时节奏。
        point = todo.snoozedUntil ?? todo.dueAt
      } else if (todo.reminded && todo.repeatAt !== undefined && todo.repeatAt <= now) {
        // 首次提醒后的每小时重复提醒。
        point = todo.snoozedUntil ?? todo.repeatAt
      } else {
        continue
      }
      // 同一待办每次只保留最新一条未处理提醒，避免每小时在 toast 区叠加一堆旧提醒。
      this.clearRemindersFor(todo.id)
      todo.reminded = true
      todo.snoozedUntil = undefined
      // 以本次应提醒的时间点为锚，按整小时往后排；若 DSH 错过多个整点，只补一次，下一次回到未来整点。
      let repeatAt = point + REPEAT_REMINDER_MS
      while (repeatAt <= now) repeatAt += REPEAT_REMINDER_MS
      todo.repeatAt = repeatAt
      this.doc.reminders.push({
        id: randomUUID(),
        todoId: todo.id,
        title: todo.title,
        style: todo.reminderStyle,
        firedAt: now,
        // 关机 / 休眠 / host 重启后才轮到它：不弹不响，只作为计数留在状态里。
        ...(now - point > STALE_REMINDER_MS ? { expired: true } : {}),
      })
      changed = true
    }
    if (changed) this.flush()
  }

  // ── 导出 / 导入：数据在我手上，随时能带走、能带回来 ─────────────────

  /** 导出负载：结构版本 + 全部待办 + 设置（提醒事件是运行时状态，不导出）。 */
  exportPayload(now: number = Date.now()): { schemaVersion: number; exportedAt: number; todos: TodoItem[]; settings: TodoSettings } {
    return {
      schemaVersion: this.doc.schemaVersion,
      exportedAt: now,
      todos: this.doc.todos.map((t) => ({ ...t })),
      settings: this.settings(),
    }
  }

  /** 导出成 Markdown：给人看、贴进笔记，字段与 JSON 导出一致。 */
  exportMarkdown(now: number = Date.now()): string {
    const todos = [...this.doc.todos].sort((a, b) => a.createdAt - b.createdAt)
    const open = todos.filter((t) => !t.done)
    const done = todos.filter((t) => t.done)
    const line = (t: TodoItem): string => {
      const bits = [`- [${t.done ? 'x' : ' '}] ${t.title}`]
      if (t.tag !== undefined) bits.push(`标签 ${t.tag}`)
      if (t.dueAt !== undefined) bits.push(`截止 ${formatStamp(t.dueAt)}`)
      if (t.reminderStyle !== 'info') bits.push(`样式 ${t.reminderStyle}`)
      if (t.note !== '') bits.push(`备注：${t.note.replace(/\n/g, ' ')}`)
      return bits.join(' · ')
    }
    return [
      `# 待办导出 · ${formatStamp(now)}`,
      '',
      `共 ${todos.length} 条：未完成 ${open.length} / 已完成 ${done.length}`,
      '',
      '## 未完成',
      ...(open.length === 0 ? ['（无）'] : open.map(line)),
      '',
      '## 已完成',
      ...(done.length === 0 ? ['（无）'] : done.map(line)),
      '',
    ].join('\n')
  }

  /**
   * 导入待办：按 `id + createdAt` 去重（同一份文件导两次不会翻倍）。
   * 已存在的条目以本地为准、原地不动；新条目按创建时间并入。
   */
  importTodos(raw: unknown): { added: number; skipped: number; invalid: number } {
    this.assertWritable()
    const { todos, invalid } = coerceTodos(raw)
    const seen = new Set(this.doc.todos.map(dedupeKey))
    const fresh: TodoItem[] = []
    let skipped = 0
    for (const todo of todos) {
      const key = dedupeKey(todo)
      if (seen.has(key)) {
        skipped += 1
        continue
      }
      seen.add(key)
      fresh.push(todo)
    }
    if (fresh.length > 0) {
      this.doc.todos = [...this.doc.todos, ...fresh].sort((a, b) => a.createdAt - b.createdAt)
      this.flush()
    }
    return { added: fresh.length, skipped, invalid }
  }

  // ── 执行闭环：待办交给 agent 跑，跑完回写 ────────────────────────────

  /** 按 id 取一条待办（执行器用）。 */
  getTodo(id: string): TodoItem | undefined {
    const todo = this.doc.todos.find((t) => t.id === id)
    return todo === undefined ? undefined : { ...todo }
  }

  /** 今天（本地日）已经起跑的次数 —— 单日上限的计数口径。 */
  runsToday(now: number = Date.now()): number {
    const start = new Date(now)
    start.setHours(0, 0, 0, 0)
    const from = start.getTime()
    return this.doc.runs.filter((run) => run.startedAt >= from).length
  }

  /**
   * 同一幂等键的**最近一次**运行。必须取最新那条：失败后重跑会新增一条，
   * 若取最旧的，重跑会永远被那条失败记录挡住。
   */
  findRunByKey(key: string): ExecRun | undefined {
    for (let i = this.doc.runs.length - 1; i >= 0; i -= 1) {
      const run = this.doc.runs[i]
      if (run !== undefined && run.key === key) return { ...run }
    }
    return undefined
  }

  /** 某条待办的执行记录（新的在前）。 */
  runsFor(todoId: string): ExecRun[] {
    return this.doc.runs.filter((r) => r.todoId === todoId).map((r) => ({ ...r })).reverse()
  }

  /** 登记一次起跑：先占住幂等键，再真正建会话。 */
  beginRun(input: { todoId: string; title: string; key: string }): ExecRun {
    this.assertWritable()
    const run: ExecRun = {
      id: randomUUID(),
      todoId: input.todoId,
      title: input.title,
      key: input.key,
      startedAt: Date.now(),
      status: 'running',
    }
    this.doc.runs.push(run)
    // 只留最近 MAX_RUNS_KEPT 条：历史是给排查用的，不是账本。
    if (this.doc.runs.length > MAX_RUNS_KEPT) this.doc.runs = this.doc.runs.slice(-MAX_RUNS_KEPT)
    this.flush()
    return { ...run }
  }

  /** 会话建好后回填 sessionId（前端据此跳转）。 */
  attachRunSession(runId: string, sessionId: string): void {
    this.assertWritable()
    const run = this.doc.runs.find((r) => r.id === runId)
    if (run === undefined) return
    run.sessionId = sessionId
    this.flush()
  }

  /** 收尾：写终态 + 摘要/错误。已经是终态的运行不再改动（取消是粘性的）。 */
  finishRun(runId: string, patch: { status: ExecStatus; summary?: string; error?: string }): ExecRun | null {
    this.assertWritable()
    const run = this.doc.runs.find((r) => r.id === runId)
    if (run === undefined) return null
    // 取消 / 已结算的运行：后台的 awaitCompletion 可能晚一步回来，绝不能把它翻回去。
    if (run.status !== 'running') return { ...run }
    run.status = patch.status
    run.finishedAt = Date.now()
    if (patch.summary !== undefined) run.summary = patch.summary
    if (patch.error !== undefined) run.error = patch.error
    this.flush()
    return { ...run }
  }

  private clearRemindersFor(todoId: string): void {
    this.doc.reminders = this.doc.reminders.filter((r) => r.todoId !== todoId)
  }

  /** 完成待办时永久删除其复制的附件（用户明确要求；删除失败仍完成，只记日志）。 */
  private deleteAttachmentsFor(todo: TodoItem): void {
    try {
      deleteTodoAttachmentFiles(this.dataDir(), todo.id)
    } catch (error) {
      console.error('[dsh-personal-todo] 完成待办时删除附件失败:', todo.id, error)
    }
    delete todo.attachments
  }

  /** 删除待办时把附件目录移到 trash/attachments（保留文件，不物理删除）。 */
  private trashAttachmentsFor(todo: TodoItem): void {
    try {
      moveTodoAttachmentsToTrash(this.dataDir(), todo.id)
    } catch (error) {
      console.error('[dsh-personal-todo] 移除待办时移走附件失败:', todo.id, error)
    }
    delete todo.attachments
  }

  private flush(): void {
    const failure = saveDoc(this.doc, this.dataFile)
    this.writeWarning = failure
    this.notify()
  }

  private notify(): void {
    const state = this.state()
    for (const listener of this.subscribers) {
      try {
        listener(state)
      } catch {
        // 单个订阅者异常不得拖垮其它推送。
      }
    }
  }
}

/** 导入去重键：同一 id 且同一创建时间 = 同一条待办。 */
function dedupeKey(todo: TodoItem): string {
  return `${todo.id}\u0000${todo.createdAt}`
}

/** 本地时间 `YYYY-MM-DD HH:mm`（导出用，不引第三方日期库）。 */
function formatStamp(at: number): string {
  const date = new Date(at)
  const pad = (value: number): string => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}
