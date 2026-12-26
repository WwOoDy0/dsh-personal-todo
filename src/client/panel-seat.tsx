/**
 * 官方座位注册（DSH 0.2 起）。
 *
 * 待办住在 DSH 右侧栏：注册一个每会话可用的「待办」tab，默认不自动打开，
 * 需要时从右侧栏引导页的同级 ToDoList 卡片点击打开；正文复用 TodoPanel。
 * `shell.overlay` 只留到期 toast 与完成确认框。
 *
 * 右侧栏是会话级停靠面：无会话页面（欢迎页等）不显示；窗口窄于 768px 时打开右栏
 * 会自动全屏。所有这些都走 DSH 公开的 `sidebarRightTabs` / slots。
 * @module dsh-personal-todo/client
 */

import type { ReactElement } from 'react'
import { t } from './i18n.ts'
import { ReminderLayer } from './ReminderLayer.tsx'
import { TodoPanel } from './TodoPanel.tsx'

/** 右侧栏 tab 实现 id（也是正文席位 key）；kind 是打开 tab 时用的类型名。 */
const TAB_ID = 'dsh-personal-todo'
const TAB_KIND = 'personal-todo'

/** 座位接口（外部插件只能按约定结构调用，故这里用最小结构类型）。 */
interface SlotService {
  inject(key: string, callback: () => () => void): () => void
  register(options: Record<string, unknown>, component: unknown): () => void
}

/** 引导页图标 props（DSH GuideBody 会传入 size 与可选 className）。 */
interface GuideIconProps {
  size?: number
  className?: string
}

/** 右侧栏引导页的一张入口卡片（只声明本插件用到的部分）。 */
export interface SidebarRightGuideEntry {
  readonly id: string
  readonly order: number
  readonly title: () => string
  readonly description?: () => string
  readonly icon?: (props: GuideIconProps) => ReactElement
}

/** `ctx.sidebarRightTabs` 的类型注册表。 */
export interface SidebarRightTabsFace {
  register(definition: {
    id: string
    kind: string
    title: (address: string) => string
    guide?: ReadonlyArray<SidebarRightGuideEntry>
  }): () => void
}

/** 客户端上下文里本插件用到的服务。 */
export interface SeatContext {
  slots: SlotService
  sidebarRightTabs?: SidebarRightTabsFace
  effect?(callback: () => void | (() => void), label?: string): unknown
}

/** 右侧栏里的正文：占满可用高度，内部滚动交还给 TodoPanel。 */
function TodoSidebar(): ReactElement {
  return (
    <div className="ptodo-sidebar">
      <TodoPanel />
    </div>
  )
}

/**
 * ToDoList 引导卡片的图标：36×36 蓝色线稿清单，两个圆角复选框 + 对勾 + 两条横线，
 * 风格对齐右侧栏其余入口（工作区文件 / 新建终端 / 浏览器 / 更多工具）。
 */
function TodoListArtwork({ size = 36, className }: GuideIconProps): ReactElement {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      <rect x="6" y="7" width="10" height="10" rx="2.6" stroke="#539CFA" strokeWidth="2.4" />
      <path d="M8.6 12.2 10.6 14.2 13.4 10.9" stroke="#539CFA" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21 12h9" stroke="#539CFA" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="6" y="19" width="10" height="10" rx="2.6" stroke="#539CFA" strokeWidth="2.4" />
      <path d="M8.6 24.2 10.6 26.2 13.4 22.9" stroke="#539CFA" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21 24h9" stroke="#539CFA" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

/**
 * 注册右侧栏待办 tab（类型 + 正文）与引导页入口。
 * 默认不自动展开；右侧栏类型注册表缺失（例如老版本 DSH）时什么都不做，不拖垮启动。
 * @returns 清理函数（tab 类型注册走 ctx.effect，其余走这里的返回值）。
 */
export function registerSidebar(ctx: SeatContext): () => void {
  const disposers: Array<() => void> = []
  const tabs = ctx.sidebarRightTabs
  if (tabs === undefined) return () => {}

  try {
    const registerType = (): () => void => tabs.register({
      id: TAB_ID,
      kind: TAB_KIND,
      title: () => t('待办'),
      // 与「工作区文件」「新建终端」同级：右侧栏引导页的入口。
      guide: [{
        id: 'todo',
        order: 30,
        title: () => 'ToDoList',
        description: () => t('管理个人待办'),
        icon: TodoListArtwork,
      }],
    })
    if (typeof ctx.effect === 'function') {
      ctx.effect(() => registerType(), 'personal-todo: sidebar tab type')
    } else {
      disposers.push(registerType())
    }
  } catch (error) {
    console.error('[dsh-personal-todo] 右侧待办 tab 类型注册失败:', error)
  }

  try {
    disposers.push(ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
      name: 'sidebar.right.pane.tab',
      key: TAB_ID,
    }, TodoSidebar as never)))
  } catch (error) {
    console.error('[dsh-personal-todo] 右侧待办正文注册失败:', error)
  }

  return () => {
    for (const dispose of disposers.splice(0)) {
      try { dispose() } catch { }
    }
  }
}

/**
 * 悬浮层（到期 toast + 完成确认框）注册进外壳的 shell.overlay 座位：
 * 顺序 60：先于会话提醒的浮层（61）注册。
 */
export function registerOverlay(ctx: SeatContext): () => void {
  return ctx.slots.inject('shell.overlay', () => ctx.slots.register({
    name: 'shell.overlay',
    id: 'personal-todo-layer',
    order: 60,
  }, ReminderLayer as never))
}
