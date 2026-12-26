/**
 * dsh-personal-todo host 半 —— 挂载 TodoService、HTTP 路由（含 SSE 推送）、定时调度、
 * agent 工具与 systemPrompt 公告。
 *
 * 本插件是**全局个人待办**：一份清单、与 DSH 会话无关，不监听任何 session 事件。
 * host 半只依赖 node: 内置模块与 @deepseek-ai/schemastery（配置 schema）。
 * @module dsh-personal-todo
 */

import z from '@deepseek-ai/schemastery'
import { DEFAULT_TICK_MS, TodoService, type TodoServiceConfig } from './service.js'
import { buildTodoRoutes } from './routes.js'
import { createSystemNotifier } from './notifier.js'
import { TodoStorageManager, type StorageConfigEditorLike } from './storage.js'
import { makeGate, type ConnectionFace } from './guard.js'
import { makeTodoTools } from './tools.js'
import {
  ExecRunner,
  type AgentsLike,
  type SessionControllerLike,
  type SubagentsLike,
  type WorkspaceRegistryLike,
} from './exec.js'

/** host 上下文最小接口（webServer / timer / tools / systemPrompt 由 cordis 注入）。 */
export interface TodoHostContext {
  webServer: {
    register(route: { kind: 'exact' | 'prefix'; path: string; handler: unknown }): () => void
  }
  interval(callback: () => void, ms: number): () => void
  effect(fn: () => (() => void) | void, label?: string): () => void
  tools: {
    register(definition: unknown): () => void
  }
  systemPrompt?: {
    section(opts: { name: string; order: number; text: string }): () => void
  }
  /** 惰性取服务（sessionController 只在 0.2.2+ 存在，取不到就走降级）。 */
  get?<T>(name: string): T | undefined
  /** 当前插件 fiber；entry 用于 configEditor 写回本插件的 profile 配置。 */
  fiber?: { entry?: unknown }
}

/** 稳定的 cordis 插件名（与 cordis.patch.yml insert id 一致）。 */
export const name = 'personal-todo'

/** host 半需要的注入服务。 */
export const inject = ['webServer', 'timer', 'tools', 'systemPrompt']

/** 插件配置：tickMs 普通字段；dataDir 用 volatile，切换存储位置时无需重启插件。 */
export interface TodoHostConfig {
  tickMs?: number
  dataDir?: string | { get(): string | undefined }
}

/** Cordis 用来校验并渲染插件配置的 schema。 */
export const Config = z.object({
  tickMs: z.number().min(500).max(600_000).description('调度 tick 间隔（毫秒）').default(DEFAULT_TICK_MS),
  dataDir: z.string().description('待办数据目录，留空使用默认目录').volatile(),
})

/** 从配置字段读取 dataDir（volatile 字段通过 get() 取值）。 */
function configuredDataDir(value: TodoHostConfig['dataDir']): string {
  if (value === undefined) return ''
  if (typeof value === 'string') return value
  try {
    return value.get() ?? ''
  } catch {
    return ''
  }
}

/**
 * 面向模型的公告（每轮都会占用上下文，所以只留必要事实：入口、工具、限制、数据位置）。
 */
export const TODO_GUIDANCE = '本机已安装 dsh-personal-todo（个人待办：一份全局清单，与具体会话无关）。入口：对话页右侧栏引导页的 ToDoList 卡片（点击打开「待办」tab；默认不自动展开；关掉后可从同一引导页重开；欢迎页等无会话页不显示）；页面为极简待办：标题 / 备注 / 标签（默认「邮件」「日常事务」，可 +添加 自定义；设置里可删除标签，被未完成待办占用的不能删），已完成项先隐藏；点击待办卡片可打开详情弹窗查看并编辑标题、标签、备注和附件，正在提醒时可稍后提醒；添加弹窗和详情弹窗都支持附件：粘贴图片或选择电脑文件，文件会复制到当前数据目录的 attachments/<待办ID>/，原文件留在原处；单文件 20MB、每条最多 20 个；手动移除/删除待办时移入 trash/attachments，完成待办时永久删除这些复制的附件；新待办可在弹窗选提醒时间（默认「不提醒」，选项可在设置里增删，默认 1/2/3 小时后），到期后由宿主直接发电脑系统通知（Windows Toast，无声音，提醒全程静音；Windows 不依赖页面通知权限，非 Windows 由页面通知；页面内不再显示提醒 toast；设置里可「测试通知」），未完成每小时重复提醒；执行等高级设置界面仍收起，旧数据与工具仍可用；工具：ptodo_add / ptodo_list / ptodo_complete / ptodo_snooze / ptodo_delete / ptodo_run / ptodo_exec_status / ptodo_cancel_exec。绑定了执行的待办可用 ptodo_run 交给 agent 真跑（host 上起会话，浏览器关着也跑完并回写完成 + 摘要）。用户说「待办 / 提醒我 / 任务清单」即指本插件。限制：提醒要 DSH 进程在运行（Windows 上宿主直接发系统通知，界面最小化/关闭也无影响；DSH 完全退出期间到期的提醒不弹，下次启动按 30 分钟窗口补弹，超过 30 分钟的只计数不弹；非 Windows 仍需至少一个界面连着）；执行需 DSH 0.2.2+，单日上限 20 次并消耗 API 额度。数据默认在 ~/.dsh/personal-todo/todos.json，可在待办「设置」里选择存储位置；切换时会把整个数据目录复制到新位置并保留旧目录。'

/** 公告 section 在工具引导带的顺序。 */
const SECTION_ORDER = 201

/**
 * host 装配：创建服务、注册路由、注册工具、启动调度、注入公告。
 * @param ctx - host 上下文（webServer + timer + tools + systemPrompt 已注入）。
 * @param config - 插件配置（缺省用默认值）。
 */
export function apply(ctx: TodoHostContext, config: TodoHostConfig = {}): void {
  const notifier = createSystemNotifier()
  const service = new TodoService({
    dataDir: configuredDataDir(config.dataDir),
    hostNotifications: notifier.available,
  })
  const storage = new TodoStorageManager({
    service,
    entry: ctx.fiber?.entry,
    getEditor: () => ctx.get?.<StorageConfigEditorLike>('configEditor'),
  })
  const tickMs = config.tickMs ?? DEFAULT_TICK_MS
  // 执行器：host 服务惰性取用，老版本 DSH 上没有就整体降级（不影响其余功能）。
  const runner = new ExecRunner({
    service,
    getController: () => ctx.get?.<SessionControllerLike>('sessionController'),
    getSubagents: () => ctx.get?.<SubagentsLike>('subagents'),
    getAgents: () => ctx.get?.<AgentsLike>('agents'),
    getWorkspaceRegistry: () => ctx.get?.<WorkspaceRegistryLike>('workspaceRegistry'),
  })

  // 路由（含 SSE 事件流）：fiber dispose 自动注销。
  ctx.effect(() => {
    // 宿主 exact 路由不走 /api 闸门，插件自己补一道：优先用宿主的 requestRejection，
    // 没有该服务时退化成同源栅栏。
    const gate = makeGate(() => ctx.get?.<ConnectionFace>('connection'))
    const disposers = buildTodoRoutes(service, runner, gate, storage, notifier).map((route) => ctx.webServer.register(route))
    return () => {
      for (const dispose of disposers) dispose()
    }
  }, 'personal-todo: routes')

  // agent 工具：fiber dispose 自动注销。
  ctx.effect(() => {
    const disposers = makeTodoTools(service, runner).map((tool) => ctx.tools.register(tool))
    return () => {
      for (const dispose of disposers) dispose()
    }
  }, 'personal-todo: tools')

  // 宿主系统通知：抢占新提醒并直接发 Windows Toast，避免依赖浏览器通知权限。
  const announceReminders = (): void => {
    if (!notifier.available) return
    const state = service.state()
    for (const reminder of state.reminders) {
      if (reminder.expired === true || reminder.claimedAt !== undefined) continue
      let won = false
      try {
        won = service.claimReminder(reminder.id).won
      } catch (error) {
        console.error('[dsh-personal-todo] claim reminder failed:', error)
        continue
      }
      if (!won) continue
      const todo = state.todos.find((item) => item.id === reminder.todoId)
      const note = (todo?.note ?? '').trim()
      const body = note === ''
        ? '未完成将每小时重复提醒'
        : `${note}\n未完成将每小时重复提醒`
      void notifier.notify({
        title: `待办提醒：${todo?.title ?? reminder.title}`,
        body,
      }).then((sent) => {
        if (sent) return
        try {
          service.releaseReminder(reminder.id)
        } catch (error) {
          console.error('[dsh-personal-todo] release reminder failed:', error)
        }
      })
    }
  }

  // 调度：timer 服务返回的 disposer 随 fiber 自动清理。
  const runTick = (): void => {
    try {
      service.tick(Date.now())
      announceReminders()
    } catch (error) {
      // 调度异常不得拖垮 host。
      console.error('[dsh-personal-todo] tick failed:', error)
    }
  }
  ctx.interval(runTick, tickMs)
  // 启动后立刻扫一次：补发关闭期间到期的新鲜提醒。
  runTick()

  // 公告：让 agent 知道插件存在（systemPrompt 可选注入，缺失时静默）。
  ctx.effect(() => {
    if (ctx.systemPrompt === undefined) return
    return ctx.systemPrompt.section({
      name: 'plugin:personal-todo',
      order: SECTION_ORDER,
      text: TODO_GUIDANCE,
    })
  }, 'personal-todo: guidance')
}

export { TodoStorageManager } from './storage.js'
export { TodoService } from './service.js'
export type { TodoServiceConfig } from './service.js'
export type { ReminderEvent, ReminderStyle, TodoAddInput, TodoItem, TodoPatch, TodoSettings, TodoState } from './types.js'
