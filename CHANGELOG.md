# 更新日志

本项目遵循[语义化版本](https://semver.org/lang/zh-CN/)；破坏性变更以 `!` 标注。

## 0.8.8 — 不依赖 npm 的 GitHub Release 发布

- 发布流程改为 GitHub Release：`v*` tag 触发构建、全量测试、`npm pack`，并把 tarball 作为 Release 附件；不再需要 npm 账号或 NPM_TOKEN。
- README 安装说明改为从 Release 下载 tarball 后运行 `dsh plugin --profile desktop add <tgz>`；保留源码 `link:` 安装方式。
- 0.8.7 快照在 `trash/versions/0.8.7-20261226`；界面、数据、schema、接口不变。

## 0.8.7 — 发布归属与仓库元数据

- `package.json` 的 `author` 改为 `WwOoDy0`，`repository` / `homepage` / `bugs` 改为 `github.com/WwOoDy0/dsh-personal-todo`。
- `LICENSE` 追加修改版权声明 `Modifications Copyright 2026 WwOoDy0`，保留上游 `MichengAI` 与 `Meltllsy` 两段版权声明。
- README 与 README.en 移除上游配套插件链接和「配套插件」表格；旧版 `settings.attention` / `settings.ball` 兼容说明保留。
- `.gitignore` 忽略本地规则文件 `AGENTS.md`，不进入公开仓库；本地文件保留。
- 0.8.6 快照在 `trash/versions/0.8.6-20261226`；代码、界面、数据、schema、接口不变。

## 0.8.6 — 发布前整理

- 新增 `locale/en.json` 与 `locale/zh.json`（标题、描述）和 36×36 线稿图标 `icon.svg`，并在 `package.json` 中导出 `./locale/*.json` 与 `./icon`、纳入 npm 包文件。
- `@deepseek-ai/schemastery` 从 `dependencies` 移到 `peerDependencies`（同时保留在 `devDependencies`），由 DSH 宿主提供。
- 修正 README 中失效的截图引用和过时的安装说明；`docs/README.md` 更新；CI 与 release 工作流增加构建、全量测试和 i18n 检查；`.gitignore` 忽略 `trash/`。
- 0.8.5 快照在 `trash/versions/0.8.5-20261226`；界面、数据、schema、接口不变。

## 0.8.5 — 卡片点击详情与设置对齐

- 待办卡片改为整卡点击打开「详情」弹窗（键盘 Enter/Space 也可用），移除卡片上的「详情」按钮；完成、删除按钮阻止点击冒泡，右侧保留「完成」「删除」并排。
- 删除按钮改为红色字体；鼠标悬停时只把边框变红，底色保持不变。
- 设置区标题与「标签 / 提醒时间 / 系统通知 / 存储位置」四行统一 16px 图标槽、8px 间距和左侧起点；系统通知状态行同步对齐。
- 0.8.4 快照在 `trash/versions/0.8.4-20261226`；数据、schema、接口不变。

## 0.8.4 — 界面排版整理

- 全页改用本地线性 SVG 图标：个人待办、设置、标签、提醒时间、系统通知、存储位置、附件、关闭/添加按钮、表单字段等，移除界面里的 emoji 图标；列表空态也带图标。
- 设置区改成统一的行结构：左侧「图标 + 名称」，右侧蓝色文字操作；各行用细分隔线分开，标签/提醒时间等 chip 保持彩色并可删除；「打开」「更改…」统一为链接按钮。
- 卡片右侧操作列改为网格：完成、删除、详情（蓝色，图标+文字）；详情仍贴卡片底部，右侧与底部间距和之前一致。卡片保持内容自适应高度并禁止被 flex 压缩，边框保持加深后的 `border-l2`。
- 弹窗新增右上角关闭按钮，统一标题栏高度、宽度、内边距与字段间距；各字段标签增加图标；添加/取消等按钮样式统一。
- 0.8.3 快照在 `trash/versions/0.8.3-20261226`；数据、schema、接口不变。

## 0.8.3 — 卡片不显示附件

- 待办卡片不再显示图片缩略图和附件数量；附件仍可在「详情」弹窗中查看、预览和移除，添加弹窗的附件功能不变。
- 清理卡片图片缩略图专用样式和主界面的图片预览状态；0.8.2 快照在 `trash/versions/0.8.2-20261226`；数据、schema、接口不变。

## 0.8.2 — 卡片「详情」按钮贴底对齐

- 待办卡片右侧操作列撑满卡片高度，「详情」按钮通过 `margin-top: auto` 贴住卡片底部内边距，右侧仍与「删除」对齐，颜色保持蓝色。
- 0.8.1 快照在 `trash/versions/0.8.1-20261226`；数据、schema、接口不变。

## 0.8.1 — 卡片恢复自适应高度与图片应用内预览

- 待办卡片恢复按内容自适应高度：去掉 128px 固定高度、`overflow: hidden` 与标题/备注的最多 2 行截断，保留加深后的边框；卡片随标题、备注、标签和图片缩略图数量自然伸缩。
- 修复「详情」按钮不是蓝色的问题：把蓝色规则移到基础按钮样式之后并提高选择器权重，普通/悬停状态都为蓝色。
- 卡片显示图片附件缩略图（最多 3 个，超过显示「+N」）；点击卡片或详情弹窗里的缩略图在应用内弹层查看大图，不再依赖新标签页；非图片附件仍可下载；新增图片加载失败提示。
- 0.8.0 快照在 `trash/versions/0.8.0-20261226`；数据与 schema 不变。

## 0.8.0 — 附件、固定卡片高度与 Windows 宿主通知修复

- 添加待办弹窗和「详情」弹窗新增附件：支持粘贴图片、从系统选择文件（可多选）；文件复制到当前数据目录的 `attachments/<待办ID>/`，原文件不动；单文件 20MB、每条待办最多 20 个；图片可预览、其他文件可查看/下载；详情里可移除附件（移到 `<数据目录>/trash/attachments/`）；删除待办时附件移到 trash；完成待办或 `update done:true` 时永久删除复制的附件并清空附件元数据。
- 修复 0.7.2 到期提醒不弹：Windows 改由宿主直接发 Windows Toast（PowerShell WinRT，AUMID `electron.app.DeepSeek Harness`，静音），不再依赖浏览器 Notification 权限；`TodoState.hostNotifications` 让前端跳过网页提醒认领；新增 `POST /api/personal-todo/notify/test` 与设置里的「测试通知」按钮。非 Windows 继续用页面静默通知。
- 待办卡片统一固定高度 128px，标题/备注各最多 2 行并截断；边框改为 `--dsw-alias-border-l2`；「详情」按钮是蓝色文字，放到「删除」下方，右/下间距与删除一致。
- 数据 schema 升到 **6**（`TodoItem.attachments`，旧 5 自动迁移）。新增 `test/attachment.test.mjs`（23 项）和 v5→v6 迁移断言，自检 10 套 283 条。0.7.2 快照在 `trash/versions/0.7.2-20261226`。

## 0.7.2 — 待办详情弹窗、固定按钮高度与系统通知

- 每条待办新增「详情」按钮：弹窗展示标题、标签、备注和提醒状态，可编辑标题/标签/备注；底部提供完成、删除、关闭，正在提醒时可「稍后提醒」。
- 「添加代办」按钮固定为 34px 高（`flex: 0 0 34px` + min/max），防止作为 flex 子项被压缩而改变高度。
- 到期提醒改为始终使用电脑系统通知（无声音）：移除页面内提醒 toast，窗口可见/隐藏都发系统通知，点击通知聚焦 DSH；`freshReminders` 改为排队消费，避免同一轮到点的多条提醒互相覆盖；系统通知未授权时不再有页面内兜底提醒，可在设置里开启通知权限。
- 0.7.1 快照在 `trash/versions/0.7.1-20261226`；数据与 schema 不变。

## 0.7.1 — 不显示迁移提示

- 旧数据升级成功后不再把「数据已从 vX 迁移到 vY」写入 `TodoState.warning`，内容区不再出现这条更新提示；内部仍保留 `migratedFrom` 与 host 日志。损坏、未来版本只读、条目丢弃、写回失败等真实数据告警仍保留。
- 0.7.0 快照在 `trash/versions/0.7.0-20261226`；数据、接口、提醒逻辑不变。

## 0.7.0 — 按小时重复的静默提醒与标签删除

- 设置区标签行支持删除：默认与自定义标签都可删；仍被未完成待办引用的标签由 host 校验拒绝（`/set-settings` 返回 400 `tag-in-use`），仅被已完成待办引用或未被引用时可删；标签列表允许清空（不再回填默认）。
- 新增待办的「提醒」下拉：选项来自设置，默认 `[60, 120, 180]` 分钟（1/2/3 小时后），默认选「不提醒」；设置里可按分钟/小时/天添加提醒时间并删除，最多 30 个、1 分钟到 365 天。
- 带提醒的待办到期时：窗口可见则弹页面 toast，窗口隐藏时发静默系统通知；未完成则每小时重复提醒一次，直到完成；错过超过 30 分钟只计数不弹；稍后提醒会重置每小时节奏；完成或改时间会停止旧计划。
- 提醒全程无声：移除页面内声音与提示音设置入口；系统通知 `silent: true`；修复「页面内提醒后系统通知被去重跳过」的问题，页面隐藏时仍会弹出系统通知。
- 设置区新增「系统通知」权限状态与开启按钮。
- 数据 schema 升到 **5**（新增 `TodoItem.repeatAt`、`TodoSettings.reminderOptions`，旧 4 自动迁移）；导出/导入、执行与 agent 工具兼容。
- 测试新增 `test/reminder.test.mjs`（13 项），总数 9 套 256 条断言。0.6.0 快照在 `trash/versions/0.6.0-20261226`。

## 0.6.0 — 存储位置可迁移

- 新增存储位置设置：待办「设置」里显示当前数据目录，可调用 DSH 原生目录选择器（拿不到时手动输入路径）迁移到指定盘符/目录；目标已有 `todos.json` 时拒绝覆盖。
- 迁移会完整复制整个数据目录（`todos.json`、`.bak`、`backups/`、自定义音效、执行工作区及后续文件/图片），逐文件校验 SHA-256；旧目录保留作备份。迁移期间暂停写入，有运行中的执行任务时拒绝迁移。
- 位置作为 DSH 插件配置 `dataDir`（volatile，空 = 默认）由 configEditor 写回 profile；配置保存失败会自动切回旧目录。`TodoState` 新增 `dataDir`，新增 `POST /api/personal-todo/storage/migrate`（`/api/ptodo` 别名同样可用）。
- 新增 `test/storage.test.mjs`（20 项）；0.5.2 快照在 `trash/versions/0.5.2-20261226`。

## 0.5.2 — 设置区折叠与标签配色

- ToDoList 设置区改为可折叠面板：默认展开，点击 `⚙️ 设置` 标题收起全部设置内容，再点展开；展开时最高占待办面板高度的 1/3，内部滚动，待办列表自动占满剩余高度。
- 标签按在设置列表中的顺序固定分配 8 色配色；待办标签、设置区标签、添加弹窗的标签选项统一带颜色。
- 设置标题增加 `⚙️` 图标，与「📋 个人待办」的图标风格一致；数据、接口、提醒逻辑不变。
- 0.5.1 快照在 `trash/versions/0.5.1-20261225`。

## 0.5.1 — 默认不自动打开待办

- 移除进入对话时自动展开右侧栏「待办」tab 的逻辑；新建对话默认不显示待办 tab，需要时从右侧栏引导页的同级 `ToDoList` 卡片点击打开。
- 保留到期提醒浮层、提醒/执行等 host 能力、旧数据与 agent 工具；文档与模型公告同步（0.5.0 快照在 `trash/versions/0.5.0-20261225`）。

## 0.5.0 — ToDoList 极简页与标签

- 按用户附图重做待办页：固定 `ToDoList` 标题，内容区可滚动、待办列表限高内滚；「添加代办」改为弹窗，含标题、标签、备注。
- 新增标签：默认「邮件」「日常事务」，创建待办时单选，可 `+添加` 自定义标签；数据 schema 升到 4，旧数据自动迁移，未知标签保留。
- 待办列表只显示未完成项；移除面板里的提醒/声音/执行/导入导出/ICS 等界面，host 的旧能力、旧字段与数据继续保留，后续可再启用。
- 0.4.2 快照在 `trash/versions/0.4.2-20261225`。

## 0.4.2 — ToDoList 入口高度

- 右侧栏引导页「ToDoList」卡片补充描述「管理个人待办与提醒」，与上方三个入口一样走「标题 + 描述」两行布局，高度一致；同步英文描述。
- 0.4.1 快照在 `trash/versions/0.4.1-20261225`；数据、接口、提醒逻辑不变。

## 0.4.1 — ToDoList 入口图标

- 右侧栏引导页「ToDoList」卡片补齐图标：36×36 蓝色线稿清单（两个圆角复选框 + 对勾 + 两条横线，颜色 #539CFA），替换默认占位方块，风格对齐工作区文件、新建终端、浏览器、更多工具。
- 0.4.0 快照在 `trash/versions/0.4.0-20261225`；数据、接口、提醒逻辑不变。

## 0.4.0 — 右侧栏引导页 ToDoList 入口

- 右侧栏 tab 定义的 `guide` 增加 `ToDoList` 入口卡片（order 30），关掉「待办」tab 后可从右侧栏引导页（「打开侧边栏」）重新打开，与「工作区文件」「新建终端」同级。
- 文档与模型公告同步说明入口；数据、接口、提醒逻辑不变；0.3.0 快照在 `trash/versions/0.3.0-20261225`。

## 0.3.0 — 右侧栏常驻待办

- 待办显示从 `shell.bottom` 底部区块改为 DSH 原生右侧栏 tab：进入对话时自动打开并展开，对话主栏居中让出右列；正文复用 `TodoPanel`。
- 移除 `TodoBlock`（已移至 `trash/removed-0.3.0/`）；`shell.overlay` 只保留到期 toast 与完成确认框。
- 右侧栏是会话级停靠面：欢迎页等无会话页面不显示；窗口窄于 768px 时 DSH 会自动全屏显示右栏。
- 数据文件、接口与提醒逻辑不变；0.2.0 快照在 `trash/versions/0.2.0-20261225`。

## 0.2.0 — 底部常驻待办区块

- 待办显示从「侧边栏入口 + `main` 整页面板 + 右缘 Dock」改为独占 `shell.bottom` 的底部通栏常驻区块：跨会话、跨主面板常驻；收起态显示计数、快速添加和前三条待办，展开态复用完整面板，展开状态记在 localStorage。
- 移除侧边栏入口、`main` 面板注册与右侧 `TodoDock`；提醒 toast 与完成确认仍走 `shell.overlay`。
- 新增 `ptodo-block*` 样式与英文文案 `展开`、`还有 {count} 条待办`。
- 数据文件与接口不变；0.1.0 快照在 `trash/versions/0.1.0-20261225`。

## 0.1.0 — TodoReminderCustom 起点

- 源码级 fork 自 [dsh-todo-reminder](https://github.com/Meltllsy/dsh-todo-reminder) v0.5.3（Apache-2.0，保留上游 LICENSE 与署名）。
- 独立身份：包名 `dsh-personal-todo`、cordis 插件 id `personal-todo`、侧边栏面板 id `personal-todo`、API 前缀 `/api/personal-todo`（别名 `/api/ptodo`）、agent 工具 `ptodo_*`、数据目录 `$DSH_HOME/personal-todo`、CSS 前缀 `ptodo-`、locale 命名空间 `dsh-personal-todo`。
- 功能与结构保持上游 0.5.3 的 1:1 基线（本阶段只搭骨架，不列新功能）。

## 0.5.3 — 2026-12-13

执行会话在侧边栏里认不出是谁：一串「待办执行」，点进去才知道是哪条。

### 变更

- **子会话标题带上待办标题**：`待办 · <待办标题>`（超过 30 字截断并加省略号；待办没标题时退回「待办执行」）。锚点会话标题仍是「待办执行」——它是所有执行记录的容器，不应该跟着最近一次待办漂移。
- **执行会话归到具名工作区**：没指定工作区的待办，其锚点会话挂到 `$DSH_HOME/todo-reminder/exec-workspace` 这个工作区下，侧边栏分组显示「待办执行」，不再掉进什么都说明不了的「未分组」；指定了 `exec.workspaceId` 的待办，锚点落在那个项目自己的工作区里。取不到 `workspaceRegistry`（老宿主）或目录建不出来时静默退回原行为。

### 修复

- **锚点会话没有被复用**：`TodoService.settings()` 返回的是白名单深拷贝，`execAnchorSessionId` 从来没被拷出来，`ensureAnchor()` 每次都读到 `undefined` —— 于是每执行一次就新建一条「待办执行」顶层会话，正是侧边栏里那串重名会话的来源。现在 `settings()` 带上锚点字段，并按 `exec.workspaceId` 分桶存进 `settings.execAnchors`（旧字段 `execAnchorSessionId` 仍然读得到，作为「未指定工作区」那一桶的兜底）。
- **重启后锚点会话恢复不了**：重启之后持久化的锚点不在活体表里，`agents.get()` 拿不到它的 Agent，执行只能退回顶层会话——侧边栏于是又冒出一条重名条目。现在用 `ctx.agents.resume()` 把锚点会话重新加载成活体 Agent，跑完 `dispose()` 还回去；同一锚点的并发执行共用一次 resume。会话确实被删掉（resume 也失败）时清空这一桶并重建一次再试，不会每次都撞同一具尸体。
- 自检 `test/subagent.test.mjs` 共 54 条（新增 8 条：resume 复用而不新建会话、跑完释放临时 Agent、失效锚点重建），全套 206 条。

## 0.5.2 — 2026-12-10

执行不再「每跑一次多一条顶层会话」。

### 变更

- **执行改走宿主官方的 subagent 通道**：`ctx.subagents.startActivation()`（`provider: spawn`）把待办跑成一个子任务，挂在一条固定的「待办执行」锚点会话下。之前用 `sessionController.create({ origin:'subagent' })` 自造子会话，`prompt` 会被宿主守卫挡回来（`session "…" is owned by subagent routing`）—— 那个口子是留给 `subagents` 投递的。
- **结果直接来自 `activation.result`**：不用再轮询会话，`stopReason === 'completed'` 才算成功，摘要取子任务最后一段正文；失败保留诊断（`diagnostic`）写进 run.error，待办保持未完成。
- **激活失败自动退回顶层会话**：没有 `subagents` 服务（老版本 DSH）、锚点没有活体 Agent、provider 缺失、或 `startActivation` 抛错时，退回原来的 `sessionController` 路径，功能不因一条非关键路径失效。失败现场写 `exec-trace.log`。
- 锚点会话记在 `settings.execAnchorSessionId`，跨重启复用；建完尝试改名为「待办执行」，改名失败不影响执行。
- 自检新增 `test/subagent.test.mjs`（27 条）：provider 选择、成功回写、失败不回写、激活失败退回、无服务降级、幂等。

## 0.5.1 — 2026-12-09

这一版没有新功能，是把 0.5.0 里「文档承诺了、代码没做到」的地方补上（三份对抗性审查的产物）。

### 安全

- **HTTP 接口加同源栅栏**：所有写接口（`add` / `update` / `delete` / `complete` / `snooze` / `set-settings` / `import` / `exec/*`）现在先过一道门 —— 优先问宿主的 `connection.requestRejection(req)`；拿不到该服务时走内置判定：Host 必须是回环（`127.0.0.1` / `localhost` / `[::1]`）或在 `connection.trustedHosts` 里，`sec-fetch-site` 不能是 `cross-site`，带了 Origin 就必须与 Host 同源。被拒返回 401/403 并带中英提示。**原因**：插件的精确路由会绕过宿主自己的 `/api` 鉴权，等于给任何网页留了一个能改你待办的口子。
- **确认令牌**：`danger-full-access` 的待办不再认请求体里的 `confirmed: true`（模型和 HTTP 都能伪造）。改为宿主签发一次性令牌：`start` 被拒时返回 `confirmToken`，2 分钟过期、绑定 todoId、用后作废。
- `todo_run` 工具删掉 `confirmed` 参数；需要确认时它会明确告诉模型「我无法代签，请在面板里点一次」。

### 修复

- **失败后可以重跑**（文档一直这么写，但代码要求带 `force`）：`findRunByKey` 改成取**最新**一条 run —— 原来取最旧那条，失败的记录会把后面所有重跑都挡成 `already-ran`。
- **并发守卫仍然严格**：同一待办正在跑时，`force` 也不能再起第二份。
- **`input-required` / 用户取消不会再被当成完成**：只有 `wait` 返回 `idle` 才算成功；`timeout` 且会话仍活跃时先 `cancel` 再判失败。
- **`exec/runs?id=` 真的生效**（原来忽略 query，永远返回全量）。
- **`/api/todo-reminder/*` 现在真的等价**：注册期用别名表补齐全部路由（之前只有导出去重了，`state` 等仍是 404）。
- **ICS 事件不再是零长度**：`DTEND = DTSTART + 1 分钟`，非法时间戳直接跳过；折行/转义同时处理裸 `CR`。
- **未来版本只读**：读到 `schemaVersion > 3` 的文件只展示不写入（原来下一次 tick 就会把未知字段按 v3 覆盖掉）。
- **原子写加固**：临时文件带 pid + 时间戳、`fsync` 后才 rename；读入先剥 BOM；条目级校验失败时把整份原件另存为 `todos.json.dropped-<时间戳>.json`。
- **提醒不再重复响**：客户端按提醒 id 去重（原来每次 `applyState` 都产出新 settings 对象，同一条提醒会被反复播）。
- **多窗口租约**：提醒被领走后 10 分钟释放（原来领走即永久，窗口一关该提醒就丢）。
- **待办行状态指错记录**：面板改成取最新一条 run（原来取最旧）。
- `POST /api/todo/open-dir` 与 attention 的同名路由补 `error` 监听（命令不存在时不再把 host 带崩）。

### 文档

- README 的中英两版按实际行为重写：限制章节补齐「30 分钟补弹阈值」「多窗口租约」「时区与夏令时」「`permission` 只是记录」「Host 断网会失败」；删掉「画中画」「页面内富 toast」这类实现里没有的东西（attention 那边）；`15/15` 改成**功能矩阵**，并说明自检只核字符串契约。
- `engines.dsh` 从 `>=0.2.0-rc.2` 提到 `>=0.2.2`（执行闭环真正的下限）。
- `npm run check:compat` 输出改成 `n/15 通过，k 跳过，m 失败`，跳过不再被当成通过。

### 自检

6 套、143 条断言（新增 `test/security.test.mjs` 39 条：同源栅栏、令牌、重跑语义、ICS 边界、只读模式）。

## 0.5.0 — 2026-12-08

### 新增

- **执行闭环（重点）**：待办可以绑定「交给 agent 执行」。点一次就在 **Host 进程**里起一个会话、把待办内容投喂进去、等它跑完，然后把待办置完成并写一行摘要 —— **浏览器关着也照跑**，因为它走的是宿主 `sessionController`，不是页面里的 `uiWorkspace`。
- **两个入口**：待办行上的 `▶ 交给 agent`；到期 toast 上的第四个按钮 `🤖 交给 agent`（只对绑了执行的待办出现，不绑就不给假按钮）。
- **状态可见**：待办行显示执行徽章（执行中 / 已完成 / 执行失败 / 已取消）；完成显示摘要，失败显示原因；执行中可以就地取消；跑过的可以从待办行「打开会话」跳过去（外壳没暴露 `uiWorkspace` 时退化成显示会话 id）。
- **工具 8 个**：新增 `todo_run`（现在就跑）、`todo_exec_status`（看最近运行）、`todo_cancel_exec`（取消）。前 5 个不变。
- **路由**：`POST /api/todo/exec/start`、`POST /api/todo/exec/cancel`、`GET /api/todo/exec/runs?id=`（`/api/todo-reminder` 前缀等价）。
- **建待办时就能绑执行**：`POST /api/todo/add` 与 `/api/todo/update` 现在接受 `exec` 字段（`update` 传 `null` 表示取消绑定），`todo_add` 工具也新增 `exec` 参数 —— 脚本和 agent 都能一条命令建「到点提醒并且我来做」的待办。

### 变更

- **数据结构 v3**：`todos.json` 新增 `runs`（执行流水，保留最近 50 条）；`TodoItem` 新增可选的 `exec` 配置。迁移仍走 `MIGRATIONS`，v2 → v3 只是补空数组，旧文件直接读。
- `state` 接口现在同时返回 `runs`，面板与 Dock 共用同一份数据。
- **调用契约记一笔**：`sessionController` 的 `create/prompt/wait/cancel` 都是 `(request, signal)` 两个参数，取消信号在**第二个位置**，塞进 request 对象会被严格 schema 拒绝；少了它实现内部 `signal.throwIfAborted()` 会直接抛 `TypeError`。代码里已按这个签名对接，并在自检里用一个「缺 signal 就崩」的假控制器锁住回归。

### 设计取舍（都写进 README 了）

- **到期不会自动跑**：只有你点「交给 agent」或调用 `todo_run` 才跑。重复待办自动执行会按天烧额度，所以默认关闭。
- **单日上限 20 次**，超了直接拒绝并说明原因；每次执行都算一次真实 API 消耗。
- **完全访问权限需要二次确认**（0.5.1 起改为宿主签发的一次性令牌），取消则记一次 `cancelled`，待办保持未完成。`permission` 本身只是记录，插件不改会话权限。
- **幂等**：同一待办 + 同一到期时间不会并发跑第二份；成功即完成；**失败可直接重跑**（0.5.1 修正，之前误要求 `force`）。
- **需要 DSH 0.2.2+**：`sessionController` 是 0.2.2 才有的宿主服务。老版本上执行区块照常显示但点了会明确说「当前版本不支持后台执行」，其余功能不受影响 —— 兼容性夹具 0.2.0-rc.2 / 0.2.1-alpha.2 的字符串契约自检仍为 15/15，但**执行功能在这两个版本上不可用**（宿主没有 `sessionController`）。

### 修复

- **摘要落成 `append`**：抽取摘要时宽递归所有字段，`tool/call` 事件里的 `args.mode` 被当成「最后一段人话」。改成容器白名单下钻（`records/event/data/message/content/output/items/payload`），只认 `content[]` 里 `type === 'text'` 的正文，白名单取不到才退回宽递归；自检补了「带工具噪音的 transcript 不许产生 append」的断言。
- **点完「交给 agent」界面装死**：链路其实通了（run 已经在跑），但页面一句都不承认。现在 toast 就地变成运行态（按钮整排换成「已交给 agent，跑完会自动完成并写摘要」+「关闭」），Dock 收起态的图标变成 🤖、展开态标题旁多一枚 `🤖 n` 计数徽章 —— 关掉面板也看得见在跑。
- **主按钮主次反了**：绑了执行的待办，第一颗按钮改成 `🤖 交给 agent`（primary），`完成` 退第二；不绑执行的仍是「完成」打头。
- **toast 压住 Dock**：两者都贴右上角，弹提醒时正好盖住 Dock 的表头和输入框。新增 `stackY`：有 toast 时 Dock 的最小 `top` 抬到 136，toast 散了自动回落，拖动位置照旧记在 localStorage。

### 限制（如实写）

- **「关浏览器」不等于「退出程序」**：关窗口/关标签页/断网，会话照跑（执行者在 Host 进程里）；但**完全退出 DSH** 会把 Host 一起结束，正在跑的 run 记 `failed`、错误是 `Session observation ended before a stopping state`，待办保持未完成，重开后可再点一次。真机上验过这条边界。

## 0.4.0 — 2026-12-08

### 新增

- **结构版本与迁移**：`todos.json` 现在带 `schemaVersion`（当前 `2`）。读到旧文件（没有该字段 = v1）先逐级迁移、再**原子写回**；迁移前把原件另存为 `todos.json.pre-v1.bak`。遇到比当前插件更新的版本只做兼容读取、不覆盖。升级路径集中写在 `src/store.ts` 的 `MIGRATIONS`，加字段时补一级即可。
- **导出 / 导入**：`GET /api/todo/export?format=json|md`（JSON 可原样导回，Markdown 给人看）、`POST /api/todo/import`。导入按 `id + createdAt` 去重，同一份文件导两次不会翻倍；非法条目单独计数。面板「💾 数据」区有三个按钮 + 导入文件选择器。
- **自动备份**：每次写入前把上一版留成 `todos.json.bak`（回退一格），每天一份 `backups/todos-YYYY-MM-DD.json`，只保留最近 7 份，自动淘汰最旧的。备份失败只告警，不影响本次写入。
- **日历订阅**：`GET /api/todo/calendar.ics`，把「未完成 + 有截止时间」的待办导出成 VEVENT + VALARM，交给系统日历提醒——**浏览器关着也能到点响**，这是本插件第一个不依赖页面打开的送达通道。
- `/api/todo-reminder/*` 与既有的 `/api/todo/*` 两套前缀等价，文档写哪个都能用。

### 修复

- **主界面是中文时面板变成英文**。外壳的词典查找顺序是「当前语言词典 → fallback 链 → 默认语言 → key 本身」，默认语言排在 key 之前；此前只登记了英文词典，中文查询落空后先命中了默认语言（en-US），于是整个面板被顶成英文。现在登记 `zh / zh-CN / zh-TW / zh-HK / zh-Hant` 的自映射词典（key 即原文），界面语言跟着 DSH 主界面走。
- 补齐此前绕过词典的文案：到期日期与逾期时长、样式名（提醒/纪念/注意/紧急）、各设置项 `title`、音源说明、提示音来源。

### 自检

新增 `_i18n_audit` 对账：源码里 `t()/tp()` 用到的 key 与词典逐条比对，当前 72 个 key 全覆盖、词典 101 条。

### 兼容性

- 旧 `todos.json` 直接可读；所有写入仍是 `tmp → rename` 原子替换。
- 没有新增任何运行时依赖（host 半依旧只有 `node:` 内置模块）。
- `check:compat` 在 `0.2.0-rc.2` 与 `0.2.1-alpha.2` 两个夹具上仍为 **15/15**。

### 自检

新增四份可重跑的自检脚本：迁移 14 项、导出导入 20 项（真起 http 服务打接口）、备份 9 项、ICS 14 项，全部通过。

## 0.3.1 — 2026-12-07

### 文档

- README 重写：一句话定位 → 截图/动图 → 一条安装命令；新增**「限制（先说清楚）」独立小节**，把 5 条边界写在明面上：界面完全关闭期间到期的提醒会暂存、下次打开补弹但不会准点响；页面全关时没有页面内音效、系统通知只能用系统默认音；提醒精度约 5 秒；系统通知需要授权；数据只在本机。
- 新增 `README.en.md`，与中文版内容对应。

### 包元数据

- `description` 改为中英双语一句话（进 GitHub 搜索与社交预览）。
- `keywords` 补长尾词：`dsh-plugin`、`deepseek`、`todo-list`、`task-list`、`due-date`、`desktop-notification`、`待办事项`、`任务清单`、`提醒事项`、`到期提醒`。
- `files` 增加 `README.en.md` 与 `docs`（npm 页面上的截图才能显示）。

没有运行时代码变更。`check:compat` 在 `0.2.0-rc.2` 与 `0.2.1-alpha.2` 两个夹具上仍为 **15/15**。

## 0.3.0 — 2026-10-16

### 破坏性变更

- **界面全部改为外壳官方座位**：侧边栏图标走 `sidebar.panellist`、面板页走 `main`、提醒层与悬浮球走 `shell.overlay`，删除 DOM 注入实现。不再往 `#root` 里塞节点，也不再依赖 `[data-pane="sidebar"]` 之类的结构；外壳不声明某个座位时，对应部分静默不渲染（不报错、不拖垮启动）。

### 修复

- 入口与悬浮窗同时消失：读取服务异常不再连坐整个全局层。
- 侧边栏入口重复出现。
- 面板挂载点校验 + CSS 作用域化，避免切换插件后样式占满整个 UI。
- 侧边栏入口样式：修掉样式表升级失效与选中态灰底。

## 0.1.0 — 2026-09

首个版本：全局面板、右侧待办条、到期提醒（富 toast + 系统通知）、四种提醒样式、自定义音效、完成需确认、5 个 agent 工具（`todo_add` / `todo_list` / `todo_complete` / `todo_snooze` / `todo_delete`）。
