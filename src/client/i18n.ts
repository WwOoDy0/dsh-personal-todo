/**
 * 客户端文案层：**跟随 DSH 主界面语言**，不猜操作系统语言。
 *
 * 做法：向外壳的 `locale` 服务登记英文词典，再用 `locale.bind(ns)` 取词。
 * key 直接用界面上的中文原文 —— locale 服务的查找顺序是「当前语言 → 该语言的
 * fallback 链 → common → 最后显示 key 本身」，所以：
 *   · 没登记的 key 自动显示中文（不会出现空白或乱码）
 *   · 英文只维护一份差异词典，不必和 key 保持两套命名同步
 *   · locale 服务不存在（老版本 DSH）时退回浏览器语言判断，仍然能显示英文
 *
 * 组件侧用 `useT()`：订阅 locale 快照，切语言时原地重渲染。
 * @module dsh-personal-todo/client/i18n
 */

import { useSyncExternalStore } from 'react'

/** 本插件在 locale 注册表里的命名空间（与 cordis.patch.yml 的插件名一致）。 */
const NS = 'dsh-personal-todo'

/** 已登记的英文词典：key = 中文原文。 */
export const EN: Record<string, string> = {
  // 入口 / 面板骨架
  '待办': 'Todos',
  '提醒': 'Reminders',
  '提醒我': 'Remind me',
  '设置': 'Settings',
  '待办面板': 'Todo panel',
  '个人待办': 'Personal to-dos',
  '添加代办': 'Add todo',
  '代办标题': 'Todo title',
  '标签': 'Tag',
  '备注': 'Note',
  '要做什么？': 'What to do?',
  '添加标签': 'Add tag',
  '标签名称': 'Tag name',
  '标签已存在': 'Tag already exists',
  '标签过长（最多 40 个字）': 'Tag is too long (at most 40 characters)',
  '+添加': '+ Add',
  '保存失败：{error}': 'Save failed: {error}',
  '管理个人待办': 'Manage personal to-dos',
  '管理个人待办与提醒': 'Manage personal to-dos and reminders',
  // 存储位置
  '存储位置': 'Storage location',
  '打开': 'Open',
  '更改…': 'Change…',
  '更改存储位置': 'Change storage location',
  '当前存储位置': 'Current storage location',
  '目标文件夹': 'Destination folder',
  '输入文件夹路径': 'Enter a folder path',
  '选择文件夹…': 'Choose folder…',
  '迁移': 'Migrate',
  '正在迁移…': 'Migrating…',
  '请输入目标文件夹': 'Enter a destination folder',
  '请输入完整的绝对路径': 'Enter a full absolute path',
  '新位置和当前位置相同': 'The new location is the same as the current one',
  '新旧位置不能互相包含': 'The new and current locations cannot contain each other',
  '目标路径不是文件夹': 'The destination path is not a folder',
  '目标文件夹里已经存在待办数据': 'The destination folder already contains todo data',
  '当前存储位置不可用': 'The current storage location is unavailable',
  '复制或校验数据失败': 'Failed to copy or verify the data',
  '当前 DSH 版本不支持保存存储位置': 'This DSH version cannot save the storage location',
  '保存存储位置失败，已切回原位置': 'Failed to save the storage location; switched back to the old location',
  '已有迁移正在进行': 'A migration is already in progress',
  '请等待正在执行的待办结束': 'Wait for running todos to finish',
  '当前 DSH 版本不支持存储位置迁移': 'This DSH version cannot migrate the storage location',
  '无法打开目录选择器，请手动输入路径': 'Could not open the folder picker; enter the path manually',
  '切换存储位置失败：{error}': 'Failed to change the storage location: {error}',
  '将把整个数据文件夹复制到新位置，包含 todos.json、备份和其他文件；旧文件夹会保留。迁移前请等待正在执行的待办结束，迁移过程中会暂停写入。':
    'The whole data folder will be copied to the new location, including todos.json, backups, and other files; the old folder is kept. Wait for running todos to finish first; writes are paused during migration.',
  '选择盘符根目录时会自动使用该盘下的 personal-todo 文件夹。':
    'Choosing a drive root will use the personal-todo folder on that drive automatically.',
  // 0.7.0：标签删除 / 待办提醒 / 每小时重复
  '该标签仍被未完成的待办使用，不能删除': 'This tag is used by an unfinished todo and cannot be deleted',
  '添加提醒时间': 'Add reminder time',
  '请输入大于 0 的整数': 'Enter a positive whole number',
  '提醒时间太长（最多 365 天）': 'Reminder time is too long (max 365 days)',
  '该提醒时间已存在': 'That reminder time already exists',
  '最多添加 {count} 个提醒时间': 'You can add at most {count} reminder times',
  '数量': 'Amount',
  '小时': 'hours',
  '天': 'days',
  '{n} 分钟后': 'In {n} min',
  '{n} 小时后': 'In {n} h',
  '{n} 天后': 'In {n} d',
  '到点后会先弹提醒，之后每小时重复一次，直到完成。': 'Reminds you when due, then repeats hourly until you mark it done.',
  '系统通知': 'System notifications',
  '已开启': 'On',
  '未开启': 'Off',
  '当前环境不支持系统通知': 'System notifications are not supported here',
  '忽略本次': 'Dismiss this time',
  '点击回到 DSH 处理（完成 / 稍后提醒 / 忽略本次）': 'Open DSH to handle it (done / snooze / dismiss this time)',
  // 0.7.2：详情弹窗 / 系统通知
  '详情': 'Details',
  '待办详情': 'Todo details',
  '到点后用系统通知提醒，之后每小时重复，直到完成。': 'Uses a system notification when due, then repeats hourly until done.',
  '下次重复：{time}': 'Next repeat: {time}',
  '点击回到 DSH 查看待办': 'Click to open DSH and view your todos',
  // 0.8.0：附件 / 宿主通知
  '文件': 'Files',
  '选择文件…': 'Choose files…',
  '可直接粘贴图片，或选择文件；文件会复制到存储位置，完成待办时一并删除。单个 ≤ {size}MB，最多 {count} 个。':
    'Paste an image or choose files; files are copied to the storage location and deleted when the todo is completed. Up to {size} MB per file, {count} files total.',
  '可直接粘贴图片，或选择文件；文件会复制到存储位置，完成待办时一并删除。单个 ≤ {size}MB，最多 {count} 个。添加和移除会立即保存。':
    'Paste an image or choose files; files are copied to the storage location and deleted when the todo is completed. Up to {size} MB per file, {count} files total. Attachment changes are saved immediately.',
  '「{name}」是空文件': '“{name}” is an empty file',
  '「{name}」超过 {size}MB，不能添加': '“{name}” is larger than {size} MB and cannot be added',
  '最多附加 {count} 个文件': 'You can attach at most {count} files',
  '待办已创建，但附件上传失败：{error}': 'The todo was created, but an attachment failed to upload: {error}',
  '附件上传失败：{error}': 'Attachment upload failed: {error}',
  '附件移除失败：{error}': 'Attachment removal failed: {error}',
  '测试通知': 'Test notification',
  '已发送测试通知': 'Test notification sent',
  '系统通知发送失败': 'Could not send the system notification',
  '系统通知发送失败：{error}': 'Could not send the system notification: {error}',
  '这是 ToDoList 的系统通知测试。': 'This is a ToDoList system notification test.',
  // 0.8.1：图片预览
  '图片加载失败': 'Could not load the image',
  // 通用按钮
  '添加': 'Add',
  '取消': 'Cancel',
  '完成': 'Done',
  '忽略': 'Dismiss',
  '删除': 'Delete',
  '保存': 'Save',
  '全部忽略': 'Dismiss all',
  '确认完成': 'Confirm done',
  // 提醒 toast
  '稍后 {minutes} 分钟': 'Snooze {minutes} min',
  '确定完成「{title}」吗？': 'Mark “{title}” as done?',
  '点击回到 DSH 处理（完成 / 稍后提醒 / 忽略）': 'Open DSH to handle it (done / snooze / dismiss)',
  // 样式名
  '信息': 'Info',
  '完成提醒': 'Done',
  '注意': 'Warning',
  '紧急': 'Urgent',
  // 表单
  '要提醒自己什么？': 'What should I be reminded of?',
  '备注（可选）': 'Note (optional)',
  '完成需确认': 'Confirm before completing',
  '还没有待办。添加一条，或设置提醒时间，到期后这里会弹出提醒。':
    'No todos yet. Add one — optionally with a reminder time — and it will pop up when due.',
  // 存储告警
  '数据告警': 'Storage warning',
  // 面板细节
  '已完成': 'Completed',
  '待办提醒': 'Todo reminders',
  '系统通知已阻止': 'Notifications blocked',
  '开启系统通知': 'Enable notifications',
  '📋 个人待办 —— 你自己的事情': '📋 Personal todos — your own things',
  '响铃样式': 'Sound by style',
  '稍后提醒': 'Snooze options',
  '分钟': 'min',
  '待办提醒音': 'Todo sound',
  '页面内响铃': 'In-page sound',
  '音量': 'Volume',
  '紧急连响': 'Urgent repeats',
  '试听': 'Preview',
  '打开文件夹': 'Open folder',
  '右侧待办条': 'Right-edge dock',
  '显示': 'Show',
  '收起时显示下一条': 'Show next item when collapsed',
  '有 {count} 条提醒超过 30 分钟才被检查到，没有弹窗打扰你。':
    '{count} reminder(s) were noticed more than 30 minutes late and did not pop up.',
  // 右侧待办条
  '标记完成': 'Mark done',
  '稍后': 'Snooze',
  '删除这条待办': 'Delete this todo',
  '暂无待办': 'No todos',
  '无待办': 'Nothing scheduled',
  '收起到边缘': 'Collapse to edge',
  '收起': 'Collapse',
  '展开': 'Expand',
  '还有 {count} 条待办': '{count} more todo(s)',
  '要做什么？回车添加': 'What to do? Enter to add',
  '什么时候提醒': 'When to remind',
  '没有待办。': 'No todos.',
  '上面加一条，到点会提醒你。': 'Add one above and it will remind you when due.',
  '打开完整面板': 'Open full panel',
  '💾 数据': '💾 Data',
  '导出 JSON': 'Export JSON',
  '导出 Markdown': 'Export Markdown',
  '导入': 'Import',
  '复制 ICS 地址': 'Copy ICS URL',
  '已导入 {added} 条，跳过 {skipped} 条': 'Imported {added}, skipped {skipped}',
  '导入失败：{error}': 'Import failed: {error}',
  'ICS 地址已复制': 'ICS URL copied',
  '不提醒': 'No reminder',
  '10 分钟后': 'In 10 min',
  '30 分钟后': 'In 30 min',
  '1 小时后': 'In 1 hour',
  '3 小时后': 'In 3 hours',
  '明天 9:00': 'Tomorrow 9:00',
  '点击展开清单 · 上下拖动可移动': 'Click to expand · drag to move',
  '拖动可上下移动': 'Drag to move',
  '稍后 {minutes} 分钟再提醒': 'Snooze {minutes} min',
  // 到期文案（Dock / 面板共用）
  '{style}：{title}': '{style}: {title}',
  '今天 {clock}': 'Today {clock}',
  '明天 {clock}': 'Tomorrow {clock}',
  '{month}/{day}': '{month}/{day}',
  '{month}月{day}日 {clock}': '{month}/{day} {clock}',
  '已逾期 {minutes} 分钟': 'Overdue {minutes} min',
  '已逾期 {hours} 小时': 'Overdue {hours} h',
  // 样式名（styles.ts 的 STYLE_META.label）
  '纪念': 'Milestone',
  // 设置项提示（title 属性）
  '开启后，切出到别的窗口也能收到系统通知': 'Also notify when the window is in the background',
  '关闭面板（Esc 也可以）': 'Close panel (Esc)',
  '关闭': 'Close',
  '{style}：这类待办提醒是否出声': '{style}: whether this kind of reminder plays a sound',
  '稍后提醒的分钟数（逗号分隔，如 5,15,60）': 'Snooze minutes, comma separated (e.g. 5,15,60)',
  '开启后，标签页开着也会出声；关闭则只剩系统通知的默认提示音（且仅在切出时）':
    'On: ring while the tab is open. Off: only the system notification sound, and only when in the background.',
  '待办提醒音量（与会话提醒音量互相独立）': 'Todo volume (independent of session reminders)',
  'danger 样式提醒连响几次': 'How many times a danger reminder repeats',
  '试听待办提醒音': 'Preview the todo sound',
  '在文件管理器里打开音效文件所在目录': 'Reveal the sound folder in your file manager',
  '音源 ~/.dsh/personal-todo/sound.mp3（缺省用内置合成音）':
    'Source: ~/.dsh/personal-todo/sound.mp3 (falls back to the built-in tone)',
  '窗口右侧边缘常驻的待办小窗，可收起': 'A small dock on the right edge, collapsible',
  '收起时直接显示下一件要做的事（到期时间 + 标题）': 'When collapsed, show the next item (due time + title)',
  '导出为 JSON：含结构版本与设置，可以原样导回': 'Export JSON: schema version + settings, importable as-is',
  '导出为 Markdown：给人看或贴进笔记': 'Export Markdown: for humans and notes',
  '导入之前导出的 JSON；按 id + 创建时间去重，导两次也不会翻倍':
    'Import a previous JSON export; deduplicated by id + created time',
  '系统日历里「添加日历 → 订阅 URL」填这个地址；提醒由系统日历执行，浏览器关着也有效':
    'Subscribe to this URL in your calendar app; alarms fire even with the browser closed',
  '提醒时间': 'Reminder time',
  // 音效来源
  '未解锁（在页面里点一下即可）': 'Locked (click anywhere in the page)',
  '自定义音效文件': 'Custom sound file',
  '内置合成音': 'Built-in tone',
  // 执行闭环（0.5.0）
  '执行中': 'Running',
  '执行失败': 'Failed',
  '已取消': 'Cancelled',
  '可执行': 'Runnable',
  '执行目标：{target}': 'Target: {target}',
  '取消执行': 'Cancel run',
  '打开会话': 'Open session',
  '交给 agent': 'Hand to agent',
  '{n} 条正在由 agent 执行': '{n} running with an agent',
  '已交给 agent，跑完会自动完成并写摘要': 'Handed to the agent; the todo completes itself with a summary when done',
  '执行未能启动：{error}': 'Could not start the run: {error}',
  '这次执行要的权限高于当前会话默认，确认继续？执行会消耗 API 额度。':
    'This run needs more permission than the current session default. Continue? It consumes API quota.',
  '会话 {id}（当前外壳不支持直接跳转）': 'Session {id} (this shell cannot jump to sessions)',
  '交给 agent 执行': 'Run with an agent',
  '工作区 id（可选）': 'Workspace id (optional)',
  '预设 id（可选）': 'Preset id (optional)',
  '附加指令（可选）': 'Extra instructions (optional)',
  '会拼在待办标题后面一起发给 agent': 'Appended after the todo title when sent to the agent',
  '留空用当前会话的工作区': 'Leave empty to use the current workspace',
  'agent 预设 id，留空用外壳默认': 'Agent preset id; empty means the shell default',
  '权限高于当前会话默认时，起跑前会再问你一次': 'If this exceeds the session default, you are asked again before it starts',
  '执行会消耗 API 额度，单日上限 20 次；需要 DSH 0.2.2 以上。到期不会自动跑，点「交给 agent」才跑。':
    'Runs consume API quota, max 20 per day, DSH 0.2.2+. Due time never auto-runs — press “Hand to agent”.',
  '让 agent 现在就把这条做掉；跑完待办自动完成并写一行摘要':
    'Let the agent do it now; the todo completes itself with a one-line summary',
  '勾上后，这条待办可以一键交给 agent 真去做：host 上起会话，浏览器关着也跑完并回写':
    'When checked, this todo can be handed to a real agent run (starts on the host, finishes even with the browser closed)',
  '现在就让 agent 去做；执行会消耗 API 额度': 'Start the agent now; runs consume API quota',
}

/**
 * 中文词典：key 就是原文，值等于 key —— 看起来「什么都没做」，但必须显式登记。
 *
 * 外壳的查找顺序是「当前语言词典 → 该语言的 fallback 链 → 默认语言 → key 本身」，
 * **默认语言排在 key 之前**。只登记英文时，主界面是中文也会先命中默认语言（en-US）
 * 拿到我们登记的英文词典，界面就整体变成英文了 —— 这就是「为什么我的是英文版」。
 * 把中文语言 id 也登记一遍（自映射），中文环境才会先命中中文词典、原样显示原文。
 */
const ZH: Record<string, string> = Object.fromEntries(Object.keys(EN).map((key) => [key, key]))

/** 需要登记英文的语言 id（主界面语言可能是 en / en-US / en-GB）。 */
const EN_LOCALES = ['en', 'en-US', 'en-GB']

/** 需要登记中文的语言 id（繁体用简体原文也不别扭，总好过变英文）。 */
const ZH_LOCALES = ['zh', 'zh-CN', 'zh-TW', 'zh-HK', 'zh-Hant']

type Translate = (key: string) => string

/** 外壳 locale 服务的最小接口（只用到登记与取词）。 */
export interface LocaleFace {
  register(ns: string, locale: string, dict: Record<string, string>): unknown
  bind(ns: string): Translate
  getLocale?(): { active?: string }
  subscribe?(listener: () => void): () => void
}

let revision = 0
let host: LocaleFace | undefined
let bound: Translate | undefined
let englishFallback = false
const listeners = new Set<() => void>()

function emit(): void {
  revision += 1
  for (const listener of listeners) listener()
}

function browserPrefersEnglish(): boolean {
  const language = typeof navigator === 'undefined' ? 'zh' : navigator.language || 'zh'
  return !/^zh/i.test(language)
}

/** 外壳当前语言；服务不提供快照时退回浏览器语言。 */
function activeLanguage(): string {
  try {
    const snapshot = host?.getLocale?.()
    if (snapshot !== undefined && typeof snapshot.active === 'string' && snapshot.active !== '') {
      return snapshot.active
    }
  } catch { }
  return typeof navigator === 'undefined' ? 'zh' : navigator.language || 'zh'
}

/**
 * 接入外壳 locale 服务；`undefined` 表示服务不存在（老版本 DSH），退回浏览器语言。
 * @returns 解绑函数（随插件 dispose 调用）。
 */
export function attachLocale(face: LocaleFace | undefined): () => void {
  if (face !== undefined && typeof face.register === 'function' && typeof face.bind === 'function') {
    try {
      // 同一 (ns, locale) 只能登记一次：热重载时第二次会抛，但词典已在，
      // 吞掉即可继续 bind —— 否则一次热更新就把英文界面悄悄弄丢。
      host = face
      for (const locale of EN_LOCALES) {
        try { face.register.call(face, NS, locale, EN) } catch { }
      }
      for (const locale of ZH_LOCALES) {
        try { face.register.call(face, NS, locale, ZH) } catch { }
      }
      const fn = face.bind.call(face, NS)
      bound = (key: string): string => {
        try {
          const value = fn(key)
          return typeof value === 'string' && value !== '' ? value : key
        } catch {
          return key
        }
      }
      englishFallback = false
      let off: unknown
      if (typeof face.subscribe === 'function') off = face.subscribe.call(face, emit)
      emit()
      return () => {
        if (typeof off === 'function') (off as () => void)()
        host = undefined
        bound = undefined
        emit()
      }
    } catch (error) {
      console.warn('[dsh-personal-todo] locale 服务接入失败，退回浏览器语言:', error)
    }
  }
  host = undefined
  bound = undefined
  englishFallback = browserPrefersEnglish()
  emit()
  return () => {
    englishFallback = false
    emit()
  }
}

/** 取词：直接按外壳当前语言二选一，不依赖词典链。 */
export function t(key: string): string {
  // 词典链末端永远回落到 en（外壳 fallbackChain 会追加 FALLBACK_LOCALE），
  // 一旦当前语言缺该键就会突然冒出英文；所以中文界面直接用 key 原文。
  if (host !== undefined && typeof host.getLocale === 'function') {
    return /^zh/i.test(activeLanguage()) ? key : EN[key] ?? key
  }
  if (bound !== undefined) return bound(key)
  if (englishFallback) return EN[key] ?? key
  return key
}

/** 带占位符的取词：`t('稍后 {minutes} 分钟', { minutes: 15 })`。 */
export function tp(key: string, params: Record<string, string | number>): string {
  let text = t(key)
  for (const [name, value] of Object.entries(params)) text = text.split(`{${name}}`).join(String(value))
  return text
}

function subscribeLocale(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const getRevision = (): number => revision

/**
 * 组件用取词钩子：订阅 locale 变化，切换语言时原地刷新。
 * 返回 `t` 本身（函数引用稳定），调用时机在渲染期，读到的永远是最新语言。
 */
export function useT(): Translate {
  useSyncExternalStore(subscribeLocale, getRevision, getRevision)
  return t
}
