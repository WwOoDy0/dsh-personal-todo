// 附件与宿主通知自检：附件复制到数据目录、手动移除进 trash、删除待办保留文件、完成待办永久删除附件、HTTP 上传/读取/删除、宿主通知测试接口。
// 跑法：node test/attachment.test.mjs
import { createServer } from 'node:http'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { TodoService } from '../lib/service.js'
import { makeTodoRoutes } from '../lib/routes.js'
import { attachmentFilePath, attachmentTodoDir, attachmentTrashDir } from '../lib/attachments.js'
import { buildToastXml } from '../lib/notifier.js'

const dir = mkdtempSync(join(tmpdir(), 'todo-attachment-'))
const service = new TodoService({ dataDir: dir, hostNotifications: true })
const results = []
const check = (name, ok, detail) => results.push({ name, ok, detail })

try {
  // 1) 附件写入当前数据目录，不是引用原文件
  const todo = service.add({ title: '带附件', tag: '邮件' })
  const first = service.addAttachment(todo.id, { name: '清单.txt', mime: 'text/plain', data: Buffer.from('hello') })
  const second = service.addAttachment(todo.id, { name: '../图片.png', mime: 'image/png', data: Buffer.from([0x89, 0x50, 0x4e, 0x47]) })
  const firstPath = attachmentFilePath(dir, todo.id, first.attachment.storedName)
  check('附件保存在当前数据目录', existsSync(firstPath) && readFileSync(firstPath, 'utf8') === 'hello', firstPath)
  check('原文件名去掉路径并保留中文', second.attachment.name === '图片.png', second.attachment.name)
  check('待办记录两个附件元数据', service.getTodo(todo.id)?.attachments?.length === 2, JSON.stringify(service.getTodo(todo.id)?.attachments))
  check('宿主通知模式写入状态', service.state().hostNotifications === true, String(service.state().hostNotifications))

  // 2) 手动移除：文件进 trash，元数据删除；删除待办：整个附件目录进 trash
  const removed = service.removeAttachment(todo.id, first.attachment.id)
  check('手动移除只删元数据里的那个附件', removed.attachments?.length === 1 && removed.attachments?.[0]?.id === second.attachment.id, JSON.stringify(removed.attachments))
  check('手动移除的原文件已不在附件目录', !existsSync(firstPath), firstPath)
  check('手动移除的文件在 trash 中', existsSync(attachmentTrashDir(dir)) && readdirSync(attachmentTrashDir(dir)).some((name) => name.endsWith(first.attachment.storedName)), readdirSync(attachmentTrashDir(dir)).join(','))
  const removedTodo = service.add({ title: '删除待办' })
  service.addAttachment(removedTodo.id, { name: '保留.txt', mime: 'text/plain', data: Buffer.from('keep') })
  service.remove(removedTodo.id)
  check('删除待办不物理删除附件', !existsSync(attachmentTodoDir(dir, removedTodo.id)) && existsSync(attachmentTrashDir(dir)), attachmentTodoDir(dir, removedTodo.id))

  // 3) 完成待办（含 update done=true）：按用户要求永久删除附件
  service.complete(todo.id)
  check('完成待办永久删除附件目录', !existsSync(attachmentTodoDir(dir, todo.id)), attachmentTodoDir(dir, todo.id))
  check('完成待办清空附件元数据', service.getTodo(todo.id)?.attachments === undefined, JSON.stringify(service.getTodo(todo.id)))
  const updatedTodo = service.add({ title: 'update 完成' })
  service.addAttachment(updatedTodo.id, { name: 'a.bin', mime: 'application/octet-stream', data: Buffer.from('bin') })
  service.update(updatedTodo.id, { done: true })
  check('update done 也永久删除附件', !existsSync(attachmentTodoDir(dir, updatedTodo.id)), attachmentTodoDir(dir, updatedTodo.id))

  // 4) Toast XML：说明文字会转义，且静音
  const xml = buildToastXml({ title: 'A&B <x>', body: '第一行\n第二行' })
  check('Toast XML 转义标题', xml.includes('A&amp;B &lt;x&gt;'), xml)
  check('Toast XML 静音', xml.includes('<audio silent="true"/>'), xml)
  check('Toast XML 不含换行文本节点', xml.includes('第一行 第二行'), xml)

  // 5) HTTP：上传原始二进制、读取、删除、完成时清理；宿主通知测试接口
  const calls = []
  const notifier = {
    available: true,
    notify: async (notification) => {
      calls.push(notification)
      return true
    },
  }
  const routes = makeTodoRoutes(service, undefined, undefined, notifier)
  const server = createServer((req, res) => {
    const path = (req.url ?? '/').split('?')[0]
    const route = routes.find((r) => r.path === path)
    if (route === undefined) { res.writeHead(404); res.end('{}'); return }
    void route.handler(req, res)
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${server.address().port}`
  const postJson = async (path, body) => {
    const res = await fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
    return { status: res.status, json: await res.json() }
  }
  const created = await postJson('/api/personal-todo/add', { title: 'HTTP 附件' })
  const httpTodo = created.json.todo
  const upload = await fetch(`${base}/api/personal-todo/attachment/upload?todoId=${encodeURIComponent(httpTodo.id)}&name=${encodeURIComponent('说明 文档.txt')}`, {
    method: 'POST',
    headers: { 'content-type': 'text/plain' },
    body: Buffer.from('HTTP attachment'),
  })
  const uploaded = await upload.json()
  check('HTTP 上传附件 200', upload.status === 200 && uploaded.ok === true && uploaded.attachment?.mime === 'text/plain', JSON.stringify(uploaded))
  const attachmentId = uploaded.attachment?.id
  const fileRes = await fetch(`${base}/api/personal-todo/attachment/file?todoId=${encodeURIComponent(httpTodo.id)}&attachmentId=${encodeURIComponent(attachmentId)}`)
  check('HTTP 读取附件 200', fileRes.status === 200 && await fileRes.text() === 'HTTP attachment', String(fileRes.status))
  check('HTTP 读取非图片附件走下载', String(fileRes.headers.get('content-disposition')).startsWith('attachment;'), String(fileRes.headers.get('content-disposition')))
  const imageUpload = await fetch(`${base}/api/personal-todo/attachment/upload?todoId=${encodeURIComponent(httpTodo.id)}&name=pic.png`, {
    method: 'POST',
    headers: { 'content-type': 'image/png' },
    body: Buffer.from([0x89, 0x50, 0x4e, 0x47]),
  })
  const imageJson = await imageUpload.json()
  const imageRes = await fetch(`${base}/api/personal-todo/attachment/file?todoId=${encodeURIComponent(httpTodo.id)}&attachmentId=${encodeURIComponent(imageJson.attachment?.id)}`)
  check('HTTP 图片附件走 inline', String(imageRes.headers.get('content-disposition')).startsWith('inline;'), String(imageRes.headers.get('content-disposition')))
  const notified = await postJson('/api/personal-todo/notify/test', {})
  check('宿主通知测试接口', notified.status === 200 && notified.json.backend === 'host' && notified.json.sent === true && calls.length === 1, JSON.stringify(notified.json))
  const deleted = await postJson('/api/personal-todo/attachment/delete', { todoId: httpTodo.id, attachmentId })
  check('HTTP 删除附件元数据', deleted.status === 200 && deleted.json.todo?.attachments?.length === 1, JSON.stringify(deleted.json))
  const gone = await fetch(`${base}/api/personal-todo/attachment/file?todoId=${encodeURIComponent(httpTodo.id)}&attachmentId=${encodeURIComponent(attachmentId)}`)
  check('已删除附件读取 404', gone.status === 404, String(gone.status))
  const completed = await postJson('/api/personal-todo/complete', { id: httpTodo.id })
  check('HTTP 完成待办仍成功', completed.status === 200 && completed.json.ok === true, JSON.stringify(completed.json))
  check('HTTP 完成待办清掉附件目录', !existsSync(attachmentTodoDir(dir, httpTodo.id)), attachmentTodoDir(dir, httpTodo.id))
  server.close()
} finally {
  for (const result of results) console.log(`${result.ok ? '✅' : '❌'} ${result.name}${result.ok ? '' : '  ← ' + result.detail}`)
  const failed = results.filter((result) => !result.ok).length
  console.log(`\n${results.length - failed}/${results.length} 通过`)
  rmSync(dir, { recursive: true, force: true })
  process.exit(failed === 0 ? 0 : 1)
}
