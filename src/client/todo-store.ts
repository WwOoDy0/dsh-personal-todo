/**
 * 浏览器端 store：单一实例，持有 host 状态快照 + 待确认完成 +
 * 当前展示的提醒 + 新提醒（供系统通知消费）。React 组件经 useSyncExternalStore 订阅。
 * @module dsh-personal-todo/client/todo-store
 */

import { todoApi, type StorageMigrationResult, type TodoAddPayload } from './api.ts'
import type { DockSettings, ReminderEvent, ReminderStyle, SoundSettings, TodoItem, TodoState } from '../types.ts'

export interface ConfirmRequest {
  todo: TodoItem
  reminderId?: string
}

export interface TodoClientState {
  data: TodoState | null
  error: string | null
  /** 要渲染的提醒 toast（未过期；已由本窗口认领或还在等认领结果）。 */
  activeReminders: ReminderEvent[]
  /** 过期未弹的提醒（超过 30 分钟才被发现）——只计数，不打扰。 */
  expiredReminders: ReminderEvent[]
  /** 本轮刚抢到的提醒（供音效 / 系统通知消费一次）。 */
  freshReminders: ReminderEvent[]
  confirming: ConfirmRequest | null
}

type Listener = () => void

class TodoStore {
  private state: TodoClientState = {
    data: null,
    error: null,
    activeReminders: [],
    expiredReminders: [],
    freshReminders: [],
    confirming: null,
  }

  private readonly listeners = new Set<Listener>()
  /** 本窗口抢到的提醒 id：只有抢到的那一个窗口弹 toast / 响铃 / 发系统通知。 */
  private readonly mine = new Set<string>()
  /** 正在认领中的提醒 id（防并发重复请求）。 */
  private readonly claiming = new Set<string>()
  /** 外壳的 uiWorkspace（可选，惰性取）：跳回会话、选择目录都依赖它。 */
  private uiWorkspace?: {
    openSession?: (sessionId: string) => unknown
    pickDirectory?: () => Promise<string | null> | string | null
  }

  /** 由 apply() 注入外壳服务；缺了不影响其余功能，只是相关按钮会退化。 */
  attachShell(services: { uiWorkspace?: unknown }): void {
    const candidate = services.uiWorkspace as { openSession?: unknown; pickDirectory?: unknown } | undefined
    if (candidate === undefined) return
    if (typeof candidate.openSession !== 'function' && typeof candidate.pickDirectory !== 'function') return
    this.uiWorkspace = candidate as {
      openSession?: (sessionId: string) => unknown
      pickDirectory?: () => Promise<string | null> | string | null
    }
  }

  /** 跳到这次执行对应的会话；uiWorkspace 不可用时返回 false（调用方给出提示）。 */
  openRunSession(sessionId: string): boolean {
    const open = this.uiWorkspace?.openSession
    if (typeof open !== 'function') return false
    try {
      void open.call(this.uiWorkspace, sessionId)
      return true
    } catch {
      return false
    }
  }

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getSnapshot = (): TodoClientState => this.state

  private set(patch: Partial<TodoClientState>): void {
    this.state = { ...this.state, ...patch }
    for (const listener of this.listeners) listener()
  }

  /** 用一份 host 状态更新 store，并认领还没人弹过的提醒。 */
  applyState(data: TodoState): void {
    this.set({ data, error: null })
    this.recomputeReminders()
    this.claimPendingReminders()
  }

  /** 由当前 data 重算「要渲染的提醒」与「过期未弹的提醒」。 */
  private recomputeReminders(): void {
    const data = this.state.data
    if (data === null) return
    // 提醒被完成 / 忽略 / 删除后，认领记录跟着回收，别无限长大。
    for (const id of this.mine) {
      if (!data.reminders.some((r) => r.id === id)) this.mine.delete(id)
    }
    const hostControlled = data.hostNotifications === true
    this.set({
      // 已过期不弹；别人先认领的也不弹（否则两个窗口各弹一次）。
      // Windows 宿主发通知时由宿主认领，前端仍保留未过期提醒供详情弹窗稍后操作。
      activeReminders: data.reminders.filter((r) => r.expired !== true && (hostControlled || r.claimedAt === undefined || this.mine.has(r.id))),
      expiredReminders: data.reminders.filter((r) => r.expired === true),
    })
  }

  /**
   * 认领还没人弹过的提醒：host 侧 `claimedAt` 是互斥点，先到先得。
   * 抢到 → 进 freshReminders（发系统通知）；没抢到 → 直接从本地列表移除。
   */
  private claimPendingReminders(): void {
    const data = this.state.data
    if (data === null) return
    // Windows 上由 host 直接发 Windows Toast 并认领；前端不再抢提醒/发网页通知。
    if (data.hostNotifications === true) return
    for (const reminder of data.reminders) {
      if (reminder.expired === true) continue
      if (reminder.claimedAt !== undefined) continue
      if (this.claiming.has(reminder.id) || this.mine.has(reminder.id)) continue
      this.claiming.add(reminder.id)
      const settle = (won: boolean): void => {
        this.claiming.delete(reminder.id)
        if (!won) {
          this.recomputeReminders()
          return
        }
        this.mine.add(reminder.id)
        // 同一轮可能有多条同时到点，追加而不是覆盖，避免后一条把前一条顶掉。
        const fresh = this.state.freshReminders.filter((item) => item.id !== reminder.id)
        this.set({ freshReminders: [...fresh, reminder] })
        this.recomputeReminders()
      }
      void todoApi.claimReminder(reminder.id).then(
        (result) => settle(result.won !== false),
        // host 没有这个路由（老版本）/ 网络抖动：本窗口自己发系统通知，宁可多弹一次也别丢提醒。
        () => settle(true),
      )
    }
  }

  /** 清掉过期未弹的提醒（面板上的「全部忽略」）。 */
  async dismissExpired(): Promise<void> {
    try {
      await todoApi.dismissExpired()
    } catch { /* 忽略：下一次 refresh 会把状态拉回来 */ }
    await this.refresh()
  }

  /** 系统通知已经消费完的新提醒，从队列里移除。 */
  clearFreshReminders(ids: readonly string[]): void {
    if (ids.length === 0) return
    const remove = new Set(ids)
    this.set({ freshReminders: this.state.freshReminders.filter((item) => !remove.has(item.id)) })
  }

  /** 拉取 host 状态（轮询兜底 / 标签页回到前台时调用）。 */
  async refresh(): Promise<void> {
    try {
      this.applyState(await todoApi.state())
    } catch (error) {
      this.set({ error: error instanceof Error ? error.message : String(error) })
    }
  }

  /** 在文件管理器里打开数据目录（待办、备份、音效都在里面）。失败静默 —— 打不开文件夹不该报错打扰。 */
  async openDataDir(): Promise<void> {
    try {
      await todoApi.openDir()
    } catch { /* 忽略 */ }
  }

  /** 兼容旧调用名。 */
  async openSoundDir(): Promise<void> {
    await this.openDataDir()
  }

  /** 调用 DSH 原生目录选择器；取消返回 null，不可用时提示手动输入。 */
  async pickDataDir(): Promise<string | null> {
    const pick = this.uiWorkspace?.pickDirectory
    if (typeof pick !== 'function') throw new Error('dir-picker-unavailable')
    try {
      const result = await pick.call(this.uiWorkspace)
      return typeof result === 'string' && result !== '' ? result : null
    } catch {
      throw new Error('dir-picker-failed')
    }
  }

  /** 迁移整个数据目录并切换过去；host 成功后刷新状态。 */
  async migrateStorage(targetDir: string): Promise<StorageMigrationResult> {
    const result = await todoApi.migrateStorage(targetDir)
    await this.refresh()
    return result
  }

  /** 返回新待办（携带 id），便于添加弹窗随后上传附件。 */
  async addTodo(input: TodoAddPayload): Promise<TodoItem> {
    const result = await todoApi.add(input)
    await this.refresh()
    return result.todo
  }

  /** 上传一个附件（已复制进当前数据目录）；host 返回后刷新状态。 */
  async uploadAttachment(todoId: string, blob: Blob, name: string): Promise<void> {
    await todoApi.uploadAttachment(todoId, blob, name)
    await this.refresh()
  }

  /** 移除一个附件（host 把文件移到数据目录的 trash/attachments 下）。 */
  async removeAttachment(todoId: string, attachmentId: string): Promise<void> {
    await todoApi.removeAttachment(todoId, attachmentId)
    await this.refresh()
  }

  /** 测试系统通知：Windows 由宿主发 Toast，其他平台返回 backend=web 由前端尝试网页通知。 */
  async notifyTest(): Promise<{ backend: 'host' | 'web', sent: boolean }> {
    const result = await todoApi.notifyTest()
    return { backend: result.backend, sent: result.sent }
  }

  async updateTodo(id: string, patch: Record<string, unknown>): Promise<void> {
    await todoApi.update(id, patch)
    await this.refresh()
  }

  async removeTodo(id: string): Promise<void> {
    await todoApi.remove(id)
    await this.refresh()
  }

  async setSoundByStyle(style: ReminderStyle, enabled: boolean): Promise<void> {
    await todoApi.setSettings({ soundByStyle: { [style]: enabled } })
    await this.refresh()
  }

  async setSnoozeMinutes(minutes: number[]): Promise<void> {
    await todoApi.setSettings({ snoozeMinutes: minutes })
    await this.refresh()
  }

  async setSound(patch: Partial<SoundSettings>): Promise<void> {
    await todoApi.setSettings({ sound: patch })
    await this.refresh()
  }

  async setDock(patch: Partial<DockSettings>): Promise<void> {
    await todoApi.setSettings({ dock: patch })
    await this.refresh()
  }

  async setTags(tags: string[]): Promise<void> {
    await todoApi.setSettings({ tags })
    await this.refresh()
  }

  /** 设置新增代办弹窗里的提醒时间下拉选项（分钟，可为空）。 */
  async setReminderOptions(reminderOptions: number[]): Promise<void> {
    await todoApi.setSettings({ reminderOptions })
    await this.refresh()
  }

  /**
   * 把待办交给 agent：host 上起会话，浏览器关着也照跑。
   * 权限高于会话默认时先返回 `confirm-required` 并附带一次性令牌，确认后再带令牌重试。
   */
  async startExec(id: string, options: { confirmToken?: string } = {}): Promise<{ ok: boolean, error?: string, confirmToken?: string }> {
    const result = await todoApi.startExec(id, options)
    await this.refresh()
    return result
  }

  /** 取消一次还在跑的执行（会话内正在进行的轮次也会被中断）。 */
  async cancelExec(runId: string): Promise<{ ok: boolean, error?: string }> {
    const result = await todoApi.cancelExec(runId)
    await this.refresh()
    return result
  }

  /** 完成待办；若开启「完成需确认」则先弹确认框。 */
  async completeTodo(todo: TodoItem, reminderId?: string): Promise<void> {    if (todo.confirmOnComplete) {
      this.set({ confirming: { todo, reminderId } })
      return
    }
    await todoApi.complete(todo.id)
    await this.refresh()
  }

  async confirmComplete(): Promise<void> {
    const request = this.state.confirming
    if (request === null) return
    this.set({ confirming: null })
    await todoApi.complete(request.todo.id)
    if (request.reminderId !== undefined) await todoApi.dismissReminder(request.reminderId)
    await this.refresh()
  }

  cancelConfirm(): void {
    this.set({ confirming: null })
  }

  async snooze(reminder: ReminderEvent, minutes: number): Promise<void> {
    await todoApi.snooze(reminder.todoId, minutes)
    await this.refresh()
  }

  async dismissReminder(reminderId: string): Promise<void> {
    await todoApi.dismissReminder(reminderId)
    await this.refresh()
  }
}

/** 应用级单例（面板 / 提醒 / 确认框共用）。 */
export const todoStore = new TodoStore()

export type { ReminderEvent, ReminderStyle, TodoItem }
