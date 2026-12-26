// 提醒调度自检：到点提醒、每小时重复、完成即停、过期只计数、稍后提醒重置节奏。
// 跑法：node test/reminder.test.mjs
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { TodoService } from '../lib/service.js'

const HOUR = 60 * 60 * 1000
const dir = mkdtempSync(join(tmpdir(), 'todo-reminder-'))
const service = new TodoService(join(dir, 'todos.json'))
const results = []
const check = (name, ok, detail) => results.push({ name, ok, detail })
const remindersFor = (todoId) => service.state().reminders.filter((reminder) => reminder.todoId === todoId)

try {
  const now = Date.now()

  // 1) 首次到点 + 每小时重复
  const first = service.add({ title: '每小时提醒', dueAt: now })
  service.tick(now)
  const firstReminders = remindersFor(first.id)
  check('首次到点生成提醒', firstReminders.length === 1 && firstReminders[0]?.expired !== true, JSON.stringify(firstReminders))
  const firstAfter = service.state().todos.find((todo) => todo.id === first.id)
  check('首次提醒后标记并预约一小时后', firstAfter?.reminded === true && firstAfter?.repeatAt === now + HOUR, String(firstAfter?.repeatAt))

  const firstReminderId = firstReminders[0]?.id
  service.tick(now + HOUR - 1000)
  check('未到下一个整点不重复提醒', remindersFor(first.id).length === 1 && remindersFor(first.id)[0]?.id === firstReminderId, JSON.stringify(remindersFor(first.id)))

  service.tick(now + HOUR)
  const secondReminders = remindersFor(first.id)
  check('一小时后再次提醒', secondReminders.length === 1 && secondReminders[0]?.firedAt === now + HOUR, JSON.stringify(secondReminders))
  check('旧的未处理提醒被替换', secondReminders[0]?.id !== firstReminderId, `${firstReminderId} -> ${secondReminders[0]?.id}`)
  check('重复后预约再一小时后', service.state().todos.find((todo) => todo.id === first.id)?.repeatAt === now + 2 * HOUR, String(service.state().todos.find((todo) => todo.id === first.id)?.repeatAt))

  service.complete(first.id)
  service.tick(now + 2 * HOUR)
  check('完成后不再提醒', remindersFor(first.id).length === 0, JSON.stringify(remindersFor(first.id)))

  // 2) 超过 30 分钟才被调度发现：只留计数，不弹
  const stale = service.add({ title: '过期提醒', dueAt: now - 31 * 60_000 })
  service.tick(now)
  const staleReminders = remindersFor(stale.id)
  check('超过 30 分钟标为过期', staleReminders.length === 1 && staleReminders[0]?.expired === true, JSON.stringify(staleReminders))
  check('过期提醒仍预约下一次整点', service.state().todos.find((todo) => todo.id === stale.id)?.repeatAt === now + 29 * 60_000, String(service.state().todos.find((todo) => todo.id === stale.id)?.repeatAt))

  // 3) 稍后提醒会清掉当前提醒并重置每小时节奏
  const snoozedTodo = service.add({ title: '稍后提醒', dueAt: now })
  service.tick(now)
  check('稍后前先有提醒', remindersFor(snoozedTodo.id).length === 1, JSON.stringify(remindersFor(snoozedTodo.id)))
  const snoozed = service.snooze(snoozedTodo.id, 10)
  check('稍后提醒清除当前事件与重复计划', remindersFor(snoozedTodo.id).length === 0 && snoozed?.reminded === false && snoozed?.repeatAt === undefined && (snoozed?.snoozedUntil ?? 0) > now, JSON.stringify(snoozed))
  const snoozeUntil = snoozed?.snoozedUntil ?? 0
  service.tick(snoozeUntil - 1)
  check('稍后期间不提醒', remindersFor(snoozedTodo.id).length === 0, JSON.stringify(remindersFor(snoozedTodo.id)))
  service.tick(snoozeUntil)
  const resumed = remindersFor(snoozedTodo.id)
  check('稍后到点重新提醒并按整点继续', resumed.length === 1 && resumed[0]?.firedAt === snoozeUntil && service.state().todos.find((todo) => todo.id === snoozedTodo.id)?.repeatAt === snoozeUntil + HOUR, JSON.stringify(resumed))
} finally {
  for (const result of results) console.log(`${result.ok ? '✅' : '❌'} ${result.name}${result.ok ? '' : '  ← ' + result.detail}`)
  const failed = results.filter((result) => !result.ok).length
  console.log(`\n${results.length - failed}/${results.length} 通过`)
  rmSync(dir, { recursive: true, force: true })
  process.exit(failed === 0 ? 0 : 1)
}
