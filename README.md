# dsh-personal-todo

> TodoReminderCustom：基于 [Meltllsy/dsh-todo-reminder](https://github.com/Meltllsy/dsh-todo-reminder) v0.5.3 的源码级定制版（Apache-2.0，保留上游 LICENSE 与署名）。本版已改为独立身份：包名 `dsh-personal-todo`、cordis 插件 id `personal-todo`、API 前缀 `/api/personal-todo`（别名 `/api/ptodo`）、agent 工具 `ptodo_*`、默认数据目录 `$DSH_HOME/personal-todo`（可在设置里迁移到指定盘符/目录）。

**DSH 的全局个人待办。** 右侧栏提供一个「待办」tab，默认不自动打开；需要时从右侧栏引导页的同级 `ToDoList` 卡片点击打开，打开后对话主栏居中让出右列；ToDoList 极简页支持标题、备注和标签（邮件 / 日常事务 / 自定义），已完成项先隐藏——和你所有会话、所有项目都无关的一份清单。数据默认在本机 `$DSH_HOME/personal-todo`，设置里可整体迁到指定盘符/目录。**到期提醒、执行等 host 能力保留在后台，界面按需再打开；附件会复制到当前数据目录，完成待办时随待办删除。**

![license](https://img.shields.io/badge/license-Apache--2.0-blue)
![dsh](https://img.shields.io/badge/dsh-%3E%3D0.2.2-blue)

## 截图

| 右侧栏引导页的 ToDoList 入口 | 待办为空 / 设置区 |
| --- | --- |
| ![右侧栏引导页的 ToDoList 入口](docs/images/guide-entry.png) | ![待办为空与设置区](docs/images/todo-empty.png) |

| 添加代办 | 待办列表 |
| --- | --- |
| ![添加代办弹窗](docs/images/todo-add-dialog.png) | ![待办列表与设置区](docs/images/todo-list.png) |

## 安装

本仓库是源码级定制版，包名 `dsh-personal-todo`，**不发布 npm**。在 [Releases](https://github.com/WwOoDy0/dsh-personal-todo/releases) 下载 `dsh-personal-todo-<版本>.tgz`，然后运行 `dsh plugin --profile desktop add <下载的 .tgz 路径>`。从源码构建：`pnpm install && pnpm run build && pnpm run build:client`（或 `pnpm pack` 生成安装包）；从源码目录用 `dsh plugin --profile desktop add link:<克隆目录>`。

## 能做什么

- **右侧栏待办 tab**：默认不自动打开。需要时在 DSH 右侧栏引导页（对话页的「打开侧边栏」）点同级 `ToDoList` 卡片打开并展开「待办」tab；对话主栏居中让出右列，右栏可拖宽、折叠、全屏，都走 DSH 原生控件。关掉「待办」tab 后，从同一引导页重新打开。欢迎页等无会话页面不显示右栏。
- **ToDoList 极简页**：固定标题；待办列表占满剩余高度并内部滚动；整页使用本地线性 SVG 图标；底部设置区（齿轮图标的「设置」标题）点击可折叠/展开，展开时最高占面板 1/3；点「添加代办」弹窗录入标题 / 标签 / 提醒 / 备注；标签默认「邮件」「日常事务」，可点「添加」自定义，并按标签显示不同颜色，点标签旁的移除图标可删除（被未完成待办占用的标签不能删）；已完成项先隐藏；点击待办卡片可打开「详情」弹窗查看/编辑标题、标签、备注，正在提醒时可稍后提醒。待办卡片按内容自适应高度，卡片上不显示附件；附件只在「详情」弹窗里查看，图片可在应用内预览大图。添加弹窗和「详情」弹窗都支持粘贴图片或选择电脑文件作为附件：文件会复制到当前数据目录的 attachments/<待办ID>/，原文件留在原处；单文件 20MB、每条待办最多 20 个；附件可在详情里移除（文件移到数据目录的 trash/attachments/），完成待办时这些复制的附件一并永久删除。设置区可配置提醒时间（默认 1/2/3 小时后，可按分钟/小时/天添加或删除）、查看系统通知状态并用「测试通知」验证（Windows 由宿主直接发系统通知，不需要页面通知权限）。
- **到期提醒（每小时重复）**：host 每 5 秒扫一次；Windows 上由宿主直接发系统通知（Windows Toast，无声音；界面最小化或关闭都不影响），其他平台仍由页面发静默系统通知；页面内不显示提醒 toast。首次提醒后未完成则每小时再提醒一次，直到完成。
- **给 agent 的 8 个工具**：`ptodo_add` / `ptodo_list` / `ptodo_complete` / `ptodo_snooze` / `ptodo_delete` / `ptodo_run` / `ptodo_exec_status` / `ptodo_cancel_exec`——说一句「提醒我 20 分钟后交周报」它就记进去了。
- **数据是你的**：导 JSON / 导 Markdown / 导入去重 / 每日快照留 7 份 / `calendar.ics` 订阅。
- **存储位置可迁移**：待办「设置」里显示当前数据目录，点「更改…」可用 DSH 原生目录选择器或手动输入新路径；迁移完整复制整个数据目录并逐文件校验，旧目录保留，位置保存在 DSH 插件配置里，失败自动回退。

> **0.5.0 起界面精简（0.7.0 / 0.8.0 / 0.8.1 / 0.8.4 / 0.8.5 / 0.8.6 / 0.8.7 / 0.8.8 调整）**：待办页保留清单、标签、添加弹窗、提醒时间设置、系统通知状态与测试；0.8.0 新增附件和详情弹窗，提醒改为宿主直接发系统通知（Windows Toast，静音）；0.8.1 恢复卡片自适应高度并支持图片应用内预览；0.8.4 统一线性 SVG 图标、设置行与弹窗排版；0.8.5 改为点击卡片打开详情（移除「详情」按钮）、删除按钮红字并悬停红框、设置区标题与行对齐；0.8.6 补齐插件展示元数据（locale / 图标）与发布配置，界面无变化；0.8.7 更新发布元数据归属（作者与仓库改为 WwOoDy0）并移除上游配套插件链接，界面无变化；0.8.8 发布方式改为 GitHub Release tarball，不依赖 npm；提醒声音仍移除；执行 / 导入导出 / ICS 的高级界面暂时收起，host 侧能力、旧数据与 agent 工具保留。

## 交给 agent 去做

给待办绑一个「执行」配置（工作区 / 预设 / 权限 / 附加指令），到点后一键交给 agent：

- **执行能力保留在 host 端**：当前极简页不显示「交给 agent」按钮；可用 agent 工具 `ptodo_run` 触发已绑定执行的待办。起跑的是 **Host 进程**里的会话，**关掉页面/标签页也照跑完**。
- **跑完自动回写**：收尾把待办置完成并写一行摘要；失败则保留未完成 + 记录原因，**再点一次就能重跑**（不需要额外开关）。
- **看得见**：待办行显示「执行中 / 已完成 / 执行失败 / 已取消」，执行中可取消，完成后可「打开会话」。
- **不烧冤枉额度**：到期**不会**自动跑，必须你点；单日上限 20 次；**完全访问权限（danger-full-access）的待办必须先确认**——确认令牌由宿主签发、一次性、2 分钟过期，请求体里的布尔值不认。
- **幂等**：同一待办 + 同一到期时间不会并发跑第二份；成功即完成；失败可重跑。
- 需要 DSH **0.2.2+**（`sessionController`）。低版本上待办与提醒照常，执行功能会明确提示「当前 DSH 不支持」。

## 限制（先说清楚）

1. **提醒需要 DSH 进程在跑。** 到期判定发生在 host（每 5 秒一次）。Windows 上系统通知也由 host 直接发（Windows Toast），界面最小化或关闭都不影响；DSH 完全退出期间到期的提醒不会弹，下次启动时只补 30 分钟内到期的，超过 30 分钟的只计数不弹。非 Windows 仍由页面发系统通知，需要至少一个界面连着。每小时重复提醒也按同一窗口处理。
2. **同一条提醒只发一次。** Windows 上由宿主直接发系统通知；非 Windows 由页面认领，若领走它的窗口被直接关掉，租约 **10 分钟**后释放，另一个窗口才会再拿到它。
3. **提醒全程静默。** 页面内不播声音，系统通知也设为静默；旧版自定义 mp3 不再播放。
4. **提醒精度约 5 秒。** 09:00 的提醒可能在 09:00:00–09:00:05 之间到。
5. **系统通知权限。** Windows 上的提醒由宿主直接发 Windows Toast，不依赖浏览器通知权限；设置里有「测试通知」。非 Windows 仍由页面发 Notification，被拒绝时需在设置里开启。
6. **时间一律按 Host 本机时区。** 到期时间由添加弹窗里的提醒选项（相对当前时间）或 agent/API 传入的时间决定，host 按本机时区判断；夏令时跳变那一小时里的提醒可能偏移或不触发（建议避开 02:00–03:00）。「单日 20 次」按 host 本地零点切分。
7. **数据只在本机。** 不联网、不同步。数据目录可在「设置」里迁到指定盘符/目录；换机请复制整个数据目录，或用导出/导入。
8. **「关页面」不等于「退出程序」。** 执行活在 Host 进程里，所以关窗口、关标签页不影响；但**完全退出 DSH** 会结束 Host，正在跑的 run 记 `failed`，待办保持未完成。**Host 所在机器断网**同样会失败（要调模型）。
9. **`permission` 只是记录。** 会话由宿主按自己的默认权限创建，插件不改权限；只有 `danger-full-access` 这一档会强制人工确认。
10. **右侧栏只在对话页显示。** 右侧栏是每会话的停靠面，欢迎页、设置页等无会话页面不显示；窗口窄于 768px 时打开右栏，DSH 会自动全屏显示它。
11. **附件是复制、不是引用。** 粘贴或选择的文件会复制到当前数据目录的 `attachments/<待办ID>/`，原文件不动；单文件 20MB、每条最多 20 个。手动移除附件或删除待办时文件移到 `<数据目录>/trash/attachments/`；完成待办时这些复制的附件永久删除。数据目录迁移会连同 `attachments/` 一起复制。

## 数据与接口

以下路径相对于当前数据目录；默认是 `$DSH_HOME/personal-todo`，可在设置里迁移。

| 项 | 位置 |
|---|---|
| 当前数据目录 | `GET /api/personal-todo/state` 的 `dataDir`（默认 `$DSH_HOME/personal-todo`） |
| 数据文件 | `<数据目录>/todos.json`（待办 + 提醒事件 + 运行记录 + 设置，原子写） |
| 上一版备份 | `<数据目录>/todos.json.bak`（每次写入前留一份） |
| 每日快照 | `<数据目录>/backups/todos-YYYY-MM-DD.json`（留最近 7 份） |
| 损坏隔离 | 解析失败时原件改为 `todos.json.corrupt-<时间戳>`；个别条目非法时整份另存 `todos.json.dropped-<时间戳>.json`，可从这些文件手工恢复 |
| 旧版自定义提醒音 | `<数据目录>/sound.{mp3,wav,ogg,m4a}`（保留，0.7.0 起不播放） |
| 附件 | `<数据目录>/attachments/<待办ID>/<存储名>`（从原文件复制；原文件留在原处；完成待办时整个待办附件目录永久删除） |
| 附件回收 | `<数据目录>/trash/attachments/`（手动移除附件或删除待办时移入，不物理删除） |
| 附件 API | `POST /api/personal-todo/attachment/upload?todoId=&name=`（原始二进制，≤20MB）；`GET/HEAD /api/personal-todo/attachment/file?todoId=&attachmentId=`；`POST /api/personal-todo/attachment/delete` |
| 系统通知测试 | `POST /api/personal-todo/notify/test` |
| 只读状态 | `GET /api/personal-todo/state` |
| 实时推送 | `GET /api/personal-todo/events`（SSE） |
| 写入 | `POST /api/personal-todo/{add,update,delete,complete,snooze,dismiss-reminder,set-settings}` |
| 存储迁移 | `POST /api/personal-todo/storage/migrate`（body `{"targetDir":"..."}`；旧目录保留） |
| 执行 | `POST /api/personal-todo/exec/{start,cancel}`、`GET /api/personal-todo/exec/runs?id=` |
| 导出 / 导入 | `GET /api/personal-todo/export?format=json\|md`、`POST /api/personal-todo/import`（按 `id + createdAt` 去重） |
| 日历订阅 | `GET /api/personal-todo/calendar.ics`（未完成 + 有截止时间 → VEVENT + VALARM） |

`/api/ptodo/*` 是 `/api/personal-todo/*` 的运行时别名，注册期自动补齐，两套等价。
所有写接口走同源栅栏：只接受回环 Host（或在 `connection.trustedHosts` 里）且 `sec-fetch-site` 不是 `cross-site` 的请求。

`set-settings` 现接受 `reminderOptions`（分钟数组，空数组可保存）；`tags` 可清空；删除仍被未完成待办引用的标签会被拒绝，返回 400 `tag-in-use`。

### 结构版本与迁移

`todos.json` 带 `schemaVersion`（当前 **6**）。读到旧文件（无该字段 = v1）会逐级迁移再原子写回，原件另存 `todos.json.pre-v<旧版本>.bak`。
读到**比当前插件更新**的版本时进入**只读模式**：照常展示，但拒绝一切写入并返回原因，避免把未知字段写没。

### 存储位置

默认数据目录是 `$DSH_HOME/personal-todo`。待办「设置」里显示当前路径；点「更改…」可用 DSH 原生目录选择器选文件夹，拿不到选择器时可在弹窗里手动输入路径。

- 迁移把当前数据目录**整个复制**到新目录（含 `todos.json`、`.bak`、`backups/`、`attachments/`、自定义音效、执行工作区），逐文件校验 SHA-256；旧目录保留作备份。
- 目标目录已有 `todos.json` 时拒绝覆盖；迁移期间暂停写入；有运行中的执行任务时拒绝迁移。
- 位置作为 DSH 插件配置 `dataDir`（volatile，空 = 默认）通过 configEditor 写回 profile；配置保存失败会自动切回旧目录。

### 日历订阅

系统日历里「订阅 URL」，填 `http://127.0.0.1:<端口>/api/personal-todo/calendar.ics`。
刷新由系统日历负责，所以**页面关着也能到点提醒**——前提是 Host 进程在跑、机器没休眠。

## 兼容性

DSH 演进快，插件依赖的一些**内部点**（服务名、事件名、类名、路由前缀）会变。仓库自带自检脚本：

```bash
npm run check:compat                         # 检查本机已装的 DSH
node scripts/check-compat.mjs --from <dir>   # 检查指定目录（CI 用）
```

| 项目 | 0.2.0-rc.2 | 0.2.1-alpha.2 | 0.2.2+ |
|---|---|---|---|
| 待办 / 提醒 / 右侧常驻待办栏 | ✅ | ✅ | ✅ |
| 交给 agent 执行 | ❌ 无 `sessionController` | ❌ 同左 | ✅ |
| 15 个内部依赖点自检 | 15/15 | 15/15 | 15/15 |

`check:compat` 只核 **字符串契约**（服务名 / 事件名 / 类名 / 路由前缀），给的是 `n/15 通过，k 跳过，m 失败`；跳过表示扫描范围里没看到对应包，**不等于通过**。执行闭环、存储位置迁移、备份、导出导入、ICS、提醒调度、标签删除、附件与安全由 `test/` 下的 10 套自检覆盖。

## 开发

```bash
npm install
npm run build        # host 半：tsc → lib/
npm run build:client # client 半：tsdown → lib/client.js
npm run typecheck
npm test             # 10 套自检 283 条断言，零依赖
npm run test:i18n    # 词典覆盖率：源码用到的 key 是否都有英文
```

host 半依赖 `node:` 内置模块和 `@deepseek-ai/schemastery`（peerDependency，配置 schema）；client 半由 tsdown 打成 ModuleLoader 包，React 交给宿主运行时。
从源码装：`git clone` 后 `dsh plugin --profile desktop add link:<克隆目录>`（仓库自带 `lib/`）。

自检覆盖：结构迁移与只读、备份轮转、ICS 生成、导出/导入路由、标签删除与提醒选项、每小时重复提醒、附件（复制 / 移除进 trash / 完成与 update done 永久删除 / HTTP 上传读取删除 / 宿主通知 XML）、执行闭环（幂等 / 日上限 / 令牌确认 / 取消 / 摘要抽取）、存储位置迁移（整目录复制校验 / 切换 / 配置失败回滚 / 路由）、安全（同源栅栏 / 令牌 / 重跑语义）。

`todos.json` 里若残留旧版二合一插件写的 `settings.attention` / `settings.ball`，本插件忽略不删。

## License

Apache-2.0
