/**
 * 提醒层：挂在外壳 `shell.overlay` 座位上的浮层，渲染完成确认弹窗，并通过
 * SSE 实时订阅 host 状态变化；到点的提醒始终用系统原生通知（无声音），
 * 不再显示页面内提醒 toast。
 * @module dsh-personal-todo/client/ReminderLayer
 */

import { t, tp, useT } from './i18n.ts'
import { useEffect, useRef, useSyncExternalStore, type ReactElement } from 'react'
import { todoStore } from './todo-store.ts'
import { STYLE_META } from './styles.ts'
import type { TodoState } from '../types.ts'

function ConfirmDialog(): ReactElement | null {
  const { confirming } = useSyncExternalStore(todoStore.subscribe, todoStore.getSnapshot)
  if (confirming === null) return null
  return (
    <div className="ptodo-modal-backdrop">
      <div className="ptodo-modal">
        <h3 className="ptodo-modal-title">{t('确认完成')}</h3>
        <p className="ptodo-modal-message">
          {tp('确定完成「{title}」吗？', { title: confirming.todo.title })}
        </p>
        <div className="ptodo-modal-footer">
          <button type="button" className="ptodo-btn" onClick={() => todoStore.cancelConfirm()}>
            {t('取消')}
          </button>
          <button type="button" className="ptodo-btn primary" onClick={() => void todoStore.confirmComplete()}>
            {t('确认完成')}
          </button>
        </div>
      </div>
    </div>
  )
}

export function ReminderLayer(): ReactElement {
  useT() // 订阅主界面语言切换
  const { data, freshReminders } = useSyncExternalStore(todoStore.subscribe, todoStore.getSnapshot)
  const hostControlled = data?.hostNotifications === true

  // 处理过的提醒 id：`applyState` 每次都产出新的 settings 对象，effect 会重新
  // 执行；没有这道闸门，同一条提醒会被反复触发系统通知。
  const handled = useRef<Set<string>>(new Set())

  // 新提醒 → 系统通知（无声音）。
  // Windows 由 host 直接发 Windows Toast，这里只清掉旧的网页通知队列；
  // 其他平台的网页回退：窗口在前台也弹系统通知，不再回落页面内 toast。
  useEffect(() => {
    if (hostControlled) {
      if (freshReminders.length > 0) todoStore.clearFreshReminders(freshReminders.map((reminder) => reminder.id))
      return
    }
    const fresh = freshReminders.filter((reminder) => !handled.current.has(reminder.id))
    if (fresh.length === 0) return
    const canNotify = typeof Notification !== 'undefined' && Notification.permission === 'granted'
    for (const reminder of fresh) {
      handled.current.add(reminder.id)
      if (!canNotify) continue
      const meta = STYLE_META[reminder.style]
      try {
        const notice = new Notification(tp('{style}：{title}', { style: `${meta.icon} ${t(meta.label)}`, title: reminder.title }), {
          body: t('点击回到 DSH 查看待办'),
          tag: `dsh-personal-todo-${reminder.id}`,
          silent: true,
        })
        notice.onclick = () => {
          window.focus()
          notice.close()
        }
      } catch {
        // 个别环境不支持，忽略。
      }
    }
    todoStore.clearFreshReminders(fresh.map((reminder) => reminder.id))
  }, [freshReminders, hostControlled])

  // SSE 实时订阅 + 回到前台时兜底轮询。
  useEffect(() => {
    const es = new EventSource('/api/personal-todo/events')
    es.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data) as { type?: string; state?: TodoState }
        if (message.type === 'state' && message.state !== undefined) {
          todoStore.applyState(message.state)
        }
      } catch {
        // 解析失败忽略，等待下一条或轮询兜底。
      }
    }
    const onVisibility = (): void => {
      if (document.visibilityState === 'visible') void todoStore.refresh()
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      es.close()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  // 不再自动请求网页通知权限：Windows 走宿主 Toast；其他平台由设置里的
  // 「开启系统通知」按钮在用户手势中请求。
  return <ConfirmDialog />
}
