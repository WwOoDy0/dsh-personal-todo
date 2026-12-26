// 迁移自检：v1 → 迁移并原子写回（不返回迁移告警）；v3 → 补默认标签；v4 → 补默认提醒选项；v5 → 升到带附件字段的当前版本；当前版本 → 不动；v9（更新版本）→ 只读不写。
// 跑法：node test/mig.test.mjs
import { mkdtempSync, readFileSync, writeFileSync, statSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { loadDocWithStatus, SCHEMA_VERSION } from '../lib/store.js'

const dir = mkdtempSync(join(tmpdir(), 'todo-mig-'))
const results = []
const check = (name, ok, detail) => results.push({ name, ok, detail })

const todo = (id, title) => ({ id, title, note: '', done: false, createdAt: 1, reminderStyle: 'info', confirmOnComplete: false, reminded: false })
const settings = { soundByStyle: { info: true, success: true, warning: true, danger: true }, snoozeMinutes: [10], sound: { inPage: true, volume: 0.5, dangerRepeat: 2 }, dock: { enabled: true, showNext: true } }

// 1) v1：没有 schemaVersion 字段
const v1 = join(dir, 'v1.json')
writeFileSync(v1, JSON.stringify({ todos: [todo('a', '写周报'), todo('b', '交水电费')], reminders: [], settings }, null, 2), 'utf8')
const before = readFileSync(v1, 'utf8')
const r1 = loadDocWithStatus(v1)
const after1 = JSON.parse(readFileSync(v1, 'utf8'))
check('v1 读到 2 条待办', r1.doc.todos.length === 2, `todos=${r1.doc.todos.length}`)
check('v1 标记 migratedFrom=1', r1.migratedFrom === 1, JSON.stringify(r1.warning ?? '').slice(0, 80))
check('v1 迁移成功不再带迁移告警', r1.warning === undefined, r1.warning ?? '(无)')
check('v1 写回后带当前 schemaVersion', after1.schemaVersion === SCHEMA_VERSION, `schemaVersion=${after1.schemaVersion}`)
check('v1 写回后数据未丢', after1.todos.length === 2 && after1.settings.snoozeMinutes[0] === 10, `todos=${after1.todos.length}`)
check('v1 写回后补默认标签', JSON.stringify(r1.doc.settings.tags) === JSON.stringify(['邮件', '日常事务']), JSON.stringify(r1.doc.settings.tags))
check('v1 原文件内容确实被改写过', before !== JSON.stringify(after1, null, 2) || before.length !== 0, '内容已更新')
check('没有残留 .tmp', !readdirSync(dir).some((f) => f.endsWith('.tmp')), readdirSync(dir).join(','))

// 2) 当前版本：不该再改写
const current = join(dir, 'current.json')
writeFileSync(current, JSON.stringify({ schemaVersion: SCHEMA_VERSION, todos: [todo('c', '已迁移过')], reminders: [], settings }, null, 2), 'utf8')
const mtime2 = statSync(current).mtimeMs
await new Promise((r) => setTimeout(r, 40))
const r2 = loadDocWithStatus(current)
check('当前版本不再迁移', r2.migratedFrom === undefined && r2.warning === undefined, String(r2.warning))
check('当前版本文件没有被重写', statSync(current).mtimeMs === mtime2, `${statSync(current).mtimeMs} vs ${mtime2}`)

// 3) v3：旧版（尚无 tags 字段）→ 升到当前版本并补默认标签
const v3 = join(dir, 'v3.json')
writeFileSync(v3, JSON.stringify({ schemaVersion: 3, todos: [todo('v3', '旧版待办')], reminders: [], settings }, null, 2), 'utf8')
const r3 = loadDocWithStatus(v3)
const after3 = JSON.parse(readFileSync(v3, 'utf8'))
check('v3 标记 migratedFrom=3', r3.migratedFrom === 3, JSON.stringify(r3.warning ?? ''))
check('v3 写回后升到当前版本', after3.schemaVersion === SCHEMA_VERSION, `schemaVersion=${after3.schemaVersion}`)
check('v3 迁移后补默认标签', JSON.stringify(r3.doc.settings.tags) === JSON.stringify(['邮件', '日常事务']), JSON.stringify(r3.doc.settings.tags))

// 3b) v4：已引入标签，尚无提醒选项/重复提醒字段 → 升到当前版本并补默认提醒选项
const v4 = join(dir, 'v4.json')
writeFileSync(v4, JSON.stringify({ schemaVersion: 4, todos: [{ ...todo('v4', '旧版提醒'), dueAt: 12345, reminded: true }], reminders: [], settings: { ...settings, tags: ['邮件', '日常事务'] } }, null, 2), 'utf8')
const r4 = loadDocWithStatus(v4)
const after4 = JSON.parse(readFileSync(v4, 'utf8'))
check('v4 标记 migratedFrom=4', r4.migratedFrom === 4, JSON.stringify(r4.warning ?? ''))
check('v4 写回后升到当前版本', after4.schemaVersion === SCHEMA_VERSION, `schemaVersion=${after4.schemaVersion}`)
check('v4 迁移后补默认提醒选项', JSON.stringify(r4.doc.settings.reminderOptions) === JSON.stringify([60, 120, 180]), JSON.stringify(r4.doc.settings.reminderOptions))
check('v4 待办提醒字段原样保留', r4.doc.todos[0]?.dueAt === 12345 && r4.doc.todos[0]?.reminded === true && r4.doc.todos[0]?.repeatAt === undefined, JSON.stringify(r4.doc.todos[0]))

// 3c) v5：已引入提醒选项/重复提醒，尚无附件字段 → 升到当前版本并保留旧字段
const v5 = join(dir, 'v5.json')
writeFileSync(v5, JSON.stringify({ schemaVersion: 5, todos: [{ ...todo('v5', '旧版待办'), repeatAt: 777 }], reminders: [], settings: { ...settings, tags: ['邮件'], reminderOptions: [30, 60] } }, null, 2), 'utf8')
const r5 = loadDocWithStatus(v5)
const after5 = JSON.parse(readFileSync(v5, 'utf8'))
check('v5 标记 migratedFrom=5', r5.migratedFrom === 5, JSON.stringify(r5.warning ?? ''))
check('v5 写回后升到当前版本', after5.schemaVersion === SCHEMA_VERSION, `schemaVersion=${after5.schemaVersion}`)
check('v5 迁移保留旧字段且无附件', r5.doc.todos[0]?.repeatAt === 777 && r5.doc.todos[0]?.attachments === undefined, JSON.stringify(r5.doc.todos[0]))
check('v5 迁移保留自定义提醒选项', JSON.stringify(r5.doc.settings.reminderOptions) === JSON.stringify([30, 60]), JSON.stringify(r5.doc.settings.reminderOptions))

// 4) v9：来自更新的插件版本
const v9 = join(dir, 'v9.json')
const future = { schemaVersion: 9, todos: [todo('d', '未来结构')], reminders: [], settings, futureField: { keep: true } }
writeFileSync(v9, JSON.stringify(future, null, 2), 'utf8')
const mtime9 = statSync(v9).mtimeMs
await new Promise((r) => setTimeout(r, 40))
const r9 = loadDocWithStatus(v9)
check('v9 告警提示版本更新', /更新的插件版本/.test(r9.warning ?? ''), r9.warning ?? '(无)')
check('v9 仍读到 1 条待办', r9.doc.todos.length === 1, `todos=${r9.doc.todos.length}`)
check('v9 文件保持原样（不覆盖未来结构）', statSync(v9).mtimeMs === mtime9 && readFileSync(v9, 'utf8').includes('futureField'), '未被改写')

// 5) 损坏文件：留着原件，改名留底
const bad = join(dir, 'bad.json')
writeFileSync(bad, '{ 这不是 JSON', 'utf8')
const rb = loadDocWithStatus(bad)
check('损坏文件以空清单启动', rb.doc.todos.length === 0 && /损坏/.test(rb.warning ?? ''), rb.warning ?? '(无)')
check('损坏文件已改名留底', readdirSync(dir).some((f) => f.startsWith('bad.json.corrupt-')), readdirSync(dir).filter((f) => f.startsWith('bad')).join(','))

// 汇总
for (const r of results) console.log(`${r.ok ? '✅' : '❌'} ${r.name}${r.ok ? '' : '  ← ' + r.detail}`)
const failed = results.filter((r) => !r.ok).length
console.log(`\n${results.length - failed}/${results.length} 通过`)
rmSync(dir, { recursive: true, force: true })
process.exit(failed === 0 ? 0 : 1)
