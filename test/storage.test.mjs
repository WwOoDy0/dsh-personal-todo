// 存储位置自检：目录解析、整目录复制校验、manager 迁移/回滚、HTTP 路由。
// 跑法：先 build，再 node test/storage.test.mjs
import { createServer } from 'node:http'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { TodoService } from '../lib/service.js'
import { buildTodoRoutes } from '../lib/routes.js'
import {
  copyTodoDataDir,
  dataFileIn,
  defaultTodoDataDir,
  normalizeMigrationTarget,
  resolveDataDir,
  TodoStorageManager,
} from '../lib/storage.js'

const root = mkdtempSync(join(tmpdir(), 'todo-storage-'))
const results = []
const check = (name, ok, detail) => results.push({ name, ok, detail })
const makeEditor = (holder) => ({
  async edit(entry, change) {
    if (entry !== 'ENTRY') throw new Error('bad-entry')
    const next = change({})
    if (typeof next.dataDir !== 'string') throw new Error('bad-data-dir')
    holder.current = next.dataDir
  },
})

try {
  // 1) 路径解析与盘符根目录
  check('空配置使用默认数据目录', resolveDataDir('') === defaultTodoDataDir(), resolveDataDir(''))
  check('自定义目录保留原路径', resolveDataDir(root) === root, resolveDataDir(root))
  if (process.platform === 'win32') {
    check('盘符根目录落到 personal-todo', normalizeMigrationTarget('D:\\').toLowerCase() === 'd:\\personal-todo', normalizeMigrationTarget('D:\\'))
  }

  // 2) 直接复制整目录（含嵌套文件和未来附件）
  const sourceDir = join(root, 'source', 'personal-todo')
  const copiedDir = join(root, 'copied', 'personal-todo')
  const service = new TodoService({ dataDir: sourceDir })
  service.add({ title: '迁移测试', note: '带备注', tag: '邮件' })
  mkdirSync(join(sourceDir, 'backups'), { recursive: true })
  writeFileSync(join(sourceDir, 'backups', 'todos-2026-12-25.json'), '{"schemaVersion":4,"todos":[]}')
  mkdirSync(join(sourceDir, 'files'), { recursive: true })
  writeFileSync(join(sourceDir, 'files', 'pic.bin'), Buffer.from([1, 2, 3, 4]))

  const summary = copyTodoDataDir(sourceDir, copiedDir)
  check('整目录复制返回文件数', summary.files === 4, JSON.stringify(summary))
  check('整目录复制保留源目录与原内容', readFileSync(join(sourceDir, 'todos.json'), 'utf8').includes('迁移测试') && readFileSync(join(copiedDir, 'todos.json'), 'utf8').includes('迁移测试'), 'source+target')
  check('嵌套文件/附件被复制并校验', existsSync(join(copiedDir, 'files', 'pic.bin')) && readFileSync(join(copiedDir, 'files', 'pic.bin')).length === 4, 'files')
  check('已存在同名文件拒绝覆盖', (() => {
    try { copyTodoDataDir(sourceDir, copiedDir); return false } catch (error) { return error instanceof Error && error.message === 'target-conflict' }
  })(), 'target-conflict')
  check('目标在源内拒绝迁移', (() => {
    try { copyTodoDataDir(sourceDir, join(sourceDir, 'nested')); return false } catch (error) { return error instanceof Error && error.message === 'nested-directory' }
  })(), 'nested-directory')

  // 3) manager：复制 → 校验 → 切换 → 写配置
  const targetDir = join(root, 'target', 'personal-todo')
  const holder = { current: '' }
  const storage = new TodoStorageManager({ service, entry: 'ENTRY', getEditor: () => makeEditor(holder) })
  const result = await storage.migrate(targetDir)
  check('manager 迁移成功并切换服务目录', result.dataDir === targetDir && service.dataDir() === targetDir, JSON.stringify(result))
  check('state 暴露新 dataDir 且待办还在', service.state().dataDir === targetDir && service.state().todos[0]?.title === '迁移测试', service.state().dataDir)
  check('配置写回了新 dataDir', holder.current === targetDir, holder.current)
  check('迁移后写入落到新目录', (() => {
    service.add({ title: '迁移后' })
    return readFileSync(join(targetDir, 'todos.json'), 'utf8').includes('迁移后') && readFileSync(join(sourceDir, 'todos.json'), 'utf8').includes('迁移后') === false
  })(), 'post-migration write')
  check('未来附件目录也完整复制', existsSync(join(targetDir, 'files', 'pic.bin')), 'files')

  // 4) 配置保存失败：服务回滚到旧目录
  const source2 = join(root, 'source2', 'personal-todo')
  const target2 = join(root, 'target2', 'personal-todo')
  const service2 = new TodoService({ dataDir: source2 })
  service2.add({ title: '回滚测试' })
  const failingStorage = new TodoStorageManager({
    service: service2,
    entry: 'ENTRY',
    getEditor: () => ({ async edit() { throw new Error('config-down') } }),
  })
  let failedCode = ''
  try { await failingStorage.migrate(target2) } catch (error) { failedCode = error instanceof Error ? error.message : String(error) }
  check('配置保存失败返回 config-save-failed', failedCode === 'config-save-failed', failedCode)
  check('配置失败后服务切回旧目录且数据仍在', service2.dataDir() === source2 && readFileSync(join(source2, 'todos.json'), 'utf8').includes('回滚测试'), service2.dataDir())
  check('配置失败后目标副本保留但不启用', existsSync(join(target2, 'todos.json')), 'target copy kept')

  // 5) 无 configEditor / 无 entry：拒绝且不复制
  const noConfigTarget = join(root, 'noconfig', 'personal-todo')
  const noConfigStorage = new TodoStorageManager({ service: service2, entry: undefined, getEditor: () => undefined })
  let noConfigCode = ''
  try { await noConfigStorage.migrate(noConfigTarget) } catch (error) { noConfigCode = error instanceof Error ? error.message : String(error) }
  check('迁移前缺配置编辑能力返回 config-unavailable', noConfigCode === 'config-unavailable' && !existsSync(noConfigTarget), noConfigCode)

  // 6) HTTP 路由：主前缀 + /api/ptodo 别名
  const source3 = join(root, 'source3', 'personal-todo')
  const target3 = join(root, 'target3', 'personal-todo')
  const service3 = new TodoService({ dataDir: source3 })
  service3.add({ title: '路由迁移' })
  const holder3 = { current: '' }
  const manager3 = new TodoStorageManager({ service: service3, entry: 'ENTRY', getEditor: () => makeEditor(holder3) })
  const routes = buildTodoRoutes(service3, undefined, undefined, manager3)
  const server = createServer((req, res) => {
    const url = req.url ?? '/'
    const route = routes.find((r) => r.path === url.split('?')[0])
    if (route === undefined) { res.writeHead(404); res.end('{}'); return }
    void route.handler(req, res)
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${server.address().port}`
  const post = async (path, body) => {
    const res = await fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
    return { status: res.status, json: JSON.parse(await res.text()) }
  }
  try {
    const migrateRes = await post('/api/ptodo/storage/migrate', { targetDir: target3 })
    check('HTTP 迁移路由（别名前缀）成功', migrateRes.status === 200 && migrateRes.json.dataDir === target3 && service3.dataDir() === target3, JSON.stringify(migrateRes.json))
    const badRes = await post('/api/personal-todo/storage/migrate', { targetDir: target3 })
    check('HTTP 迁移拒绝同目录', badRes.status === 400 && badRes.json.error === 'same-directory', JSON.stringify(badRes.json))
    const noStorageRoutes = buildTodoRoutes(service3)
    const noStorageRoute = noStorageRoutes.find((r) => r.path === '/api/personal-todo/storage/migrate')
    check('无 storage 时路由仍存在（运行时返回 storage-unsupported）', noStorageRoute !== undefined, 'route present')
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
} finally {
  rmSync(root, { recursive: true, force: true })
}

for (const r of results) console.log(`${r.ok ? '✅' : '❌'} ${r.name}${r.ok ? '' : '  ← ' + r.detail}`)
const failed = results.filter((r) => !r.ok).length
console.log(`\n${results.length - failed}/${results.length} 通过`)
process.exit(failed === 0 ? 0 : 1)
