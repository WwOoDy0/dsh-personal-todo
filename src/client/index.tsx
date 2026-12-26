/**
 * dsh-personal-todo 浏览器半：注入样式，注册 DSH 官方座位 ——
 * 右侧栏「待办」tab（默认不自动打开，从引导页 ToDoList 卡片手动打开）+ 全局浮层（到期 toast + 完成确认）。
 *
 * 右侧栏是会话级停靠面：需要时从右侧栏引导页打开；无会话页面不显示；窄窗口由 DSH 自动全屏显示右栏。
 * 失败策略：座位注册异常只记录、不抛出（外部插件不得拖垮 GUI 启动）。
 * @module dsh-personal-todo/client
 */

import { attachLocale } from './i18n.ts'
import { registerOverlay, registerSidebar, type SeatContext } from './panel-seat.tsx'
import { injectStyles } from './styles.ts'
import { todoStore } from './todo-store.ts'

/** 依赖的外壳服务：官方座位 + 右侧栏 tab 注册表。 */
export const inject = ['slots', 'sidebarRightTabs']

/** 客户端上下文最小接口。 */
export interface TodoClientContext extends SeatContext {
  get?<T>(name: string): T | undefined
  on?(event: string, callback: () => void): void
}

export function apply(ctx: TodoClientContext): () => void {
  injectStyles()

  const disposers: Array<() => void> = []

  // 文案跟随 DSH 主界面语言（locale 服务可选，缺了退回浏览器语言），随插件一起解绑。
  try { disposers.push(attachLocale((ctx as any).get?.('locale'))) } catch (error) { console.error('[dsh-personal-todo] locale 接线失败:', error) }

  // 执行摘要里「打开会话」用：uiWorkspace 可选，缺了只退化成显示会话 id（不新增内部依赖）。
  try { todoStore.attachShell({ uiWorkspace: (ctx as any).get?.('uiWorkspace') }) } catch { }

  // 右侧栏待办 tab = sidebarRightTabs + sidebar.right.pane.tab + 引导页 ToDoList 入口。
  // 默认不自动打开；需要时由用户从右侧栏引导页手动打开。
  // 不保留 DOM 注入回退：回退会静默接管，让人以为修好了，实际一直跑旧路径。
  // 座位不可用时宁可不显示，也不假装正常。
  try { disposers.push(registerSidebar(ctx)) } catch (error) { console.error('[dsh-personal-todo] 右侧待办注册失败:', error) }
  // 悬浮层 = shell.overlay 列表（到期 toast + 完成确认框）。
  try { disposers.push(registerOverlay(ctx)) } catch (error) { console.error('[dsh-personal-todo] 悬浮层注册失败:', error) }

  /** 统一清理：幂等（splice 后为空即无事），dispose 事件与返回值共用。 */
  const cleanup = (): void => {
    for (const dispose of disposers.splice(0)) {
      try { dispose() } catch { }
    }
  }

  // 外壳停用插件时不一定调用返回的清理函数，顺手订阅 cordis 的 dispose 事件兜住。
  try {
    const onDispose = ctx.on
    if (typeof onDispose === 'function') onDispose.call(ctx, 'dispose', cleanup)
  } catch { }

  return cleanup
}
