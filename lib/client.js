window.__ModuleLoader__.load({
	id: "dsh-personal-todo",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/client/i18n.ts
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
		/** 本插件在 locale 注册表里的命名空间（与 cordis.patch.yml 的插件名一致）。 */
		const NS = "dsh-personal-todo";
		/** 已登记的英文词典：key = 中文原文。 */
		const EN = {
			"待办": "Todos",
			"提醒": "Reminders",
			"提醒我": "Remind me",
			"设置": "Settings",
			"待办面板": "Todo panel",
			"个人待办": "Personal to-dos",
			"添加代办": "Add todo",
			"代办标题": "Todo title",
			"标签": "Tag",
			"备注": "Note",
			"要做什么？": "What to do?",
			"添加标签": "Add tag",
			"标签名称": "Tag name",
			"标签已存在": "Tag already exists",
			"标签过长（最多 40 个字）": "Tag is too long (at most 40 characters)",
			"+添加": "+ Add",
			"保存失败：{error}": "Save failed: {error}",
			"管理个人待办": "Manage personal to-dos",
			"管理个人待办与提醒": "Manage personal to-dos and reminders",
			"存储位置": "Storage location",
			"打开": "Open",
			"更改…": "Change…",
			"更改存储位置": "Change storage location",
			"当前存储位置": "Current storage location",
			"目标文件夹": "Destination folder",
			"输入文件夹路径": "Enter a folder path",
			"选择文件夹…": "Choose folder…",
			"迁移": "Migrate",
			"正在迁移…": "Migrating…",
			"请输入目标文件夹": "Enter a destination folder",
			"请输入完整的绝对路径": "Enter a full absolute path",
			"新位置和当前位置相同": "The new location is the same as the current one",
			"新旧位置不能互相包含": "The new and current locations cannot contain each other",
			"目标路径不是文件夹": "The destination path is not a folder",
			"目标文件夹里已经存在待办数据": "The destination folder already contains todo data",
			"当前存储位置不可用": "The current storage location is unavailable",
			"复制或校验数据失败": "Failed to copy or verify the data",
			"当前 DSH 版本不支持保存存储位置": "This DSH version cannot save the storage location",
			"保存存储位置失败，已切回原位置": "Failed to save the storage location; switched back to the old location",
			"已有迁移正在进行": "A migration is already in progress",
			"请等待正在执行的待办结束": "Wait for running todos to finish",
			"当前 DSH 版本不支持存储位置迁移": "This DSH version cannot migrate the storage location",
			"无法打开目录选择器，请手动输入路径": "Could not open the folder picker; enter the path manually",
			"切换存储位置失败：{error}": "Failed to change the storage location: {error}",
			"将把整个数据文件夹复制到新位置，包含 todos.json、备份和其他文件；旧文件夹会保留。迁移前请等待正在执行的待办结束，迁移过程中会暂停写入。": "The whole data folder will be copied to the new location, including todos.json, backups, and other files; the old folder is kept. Wait for running todos to finish first; writes are paused during migration.",
			"选择盘符根目录时会自动使用该盘下的 personal-todo 文件夹。": "Choosing a drive root will use the personal-todo folder on that drive automatically.",
			"该标签仍被未完成的待办使用，不能删除": "This tag is used by an unfinished todo and cannot be deleted",
			"添加提醒时间": "Add reminder time",
			"请输入大于 0 的整数": "Enter a positive whole number",
			"提醒时间太长（最多 365 天）": "Reminder time is too long (max 365 days)",
			"该提醒时间已存在": "That reminder time already exists",
			"最多添加 {count} 个提醒时间": "You can add at most {count} reminder times",
			"数量": "Amount",
			"小时": "hours",
			"天": "days",
			"{n} 分钟后": "In {n} min",
			"{n} 小时后": "In {n} h",
			"{n} 天后": "In {n} d",
			"到点后会先弹提醒，之后每小时重复一次，直到完成。": "Reminds you when due, then repeats hourly until you mark it done.",
			"系统通知": "System notifications",
			"已开启": "On",
			"未开启": "Off",
			"当前环境不支持系统通知": "System notifications are not supported here",
			"忽略本次": "Dismiss this time",
			"点击回到 DSH 处理（完成 / 稍后提醒 / 忽略本次）": "Open DSH to handle it (done / snooze / dismiss this time)",
			"详情": "Details",
			"待办详情": "Todo details",
			"到点后用系统通知提醒，之后每小时重复，直到完成。": "Uses a system notification when due, then repeats hourly until done.",
			"下次重复：{time}": "Next repeat: {time}",
			"点击回到 DSH 查看待办": "Click to open DSH and view your todos",
			"文件": "Files",
			"选择文件…": "Choose files…",
			"可直接粘贴图片，或选择文件；文件会复制到存储位置，完成待办时一并删除。单个 ≤ {size}MB，最多 {count} 个。": "Paste an image or choose files; files are copied to the storage location and deleted when the todo is completed. Up to {size} MB per file, {count} files total.",
			"可直接粘贴图片，或选择文件；文件会复制到存储位置，完成待办时一并删除。单个 ≤ {size}MB，最多 {count} 个。添加和移除会立即保存。": "Paste an image or choose files; files are copied to the storage location and deleted when the todo is completed. Up to {size} MB per file, {count} files total. Attachment changes are saved immediately.",
			"「{name}」是空文件": "“{name}” is an empty file",
			"「{name}」超过 {size}MB，不能添加": "“{name}” is larger than {size} MB and cannot be added",
			"最多附加 {count} 个文件": "You can attach at most {count} files",
			"待办已创建，但附件上传失败：{error}": "The todo was created, but an attachment failed to upload: {error}",
			"附件上传失败：{error}": "Attachment upload failed: {error}",
			"附件移除失败：{error}": "Attachment removal failed: {error}",
			"测试通知": "Test notification",
			"已发送测试通知": "Test notification sent",
			"系统通知发送失败": "Could not send the system notification",
			"系统通知发送失败：{error}": "Could not send the system notification: {error}",
			"这是 ToDoList 的系统通知测试。": "This is a ToDoList system notification test.",
			"图片加载失败": "Could not load the image",
			"添加": "Add",
			"取消": "Cancel",
			"完成": "Done",
			"忽略": "Dismiss",
			"删除": "Delete",
			"保存": "Save",
			"全部忽略": "Dismiss all",
			"确认完成": "Confirm done",
			"稍后 {minutes} 分钟": "Snooze {minutes} min",
			"确定完成「{title}」吗？": "Mark “{title}” as done?",
			"点击回到 DSH 处理（完成 / 稍后提醒 / 忽略）": "Open DSH to handle it (done / snooze / dismiss)",
			"信息": "Info",
			"完成提醒": "Done",
			"注意": "Warning",
			"紧急": "Urgent",
			"要提醒自己什么？": "What should I be reminded of?",
			"备注（可选）": "Note (optional)",
			"完成需确认": "Confirm before completing",
			"还没有待办。添加一条，或设置提醒时间，到期后这里会弹出提醒。": "No todos yet. Add one — optionally with a reminder time — and it will pop up when due.",
			"数据告警": "Storage warning",
			"已完成": "Completed",
			"待办提醒": "Todo reminders",
			"系统通知已阻止": "Notifications blocked",
			"开启系统通知": "Enable notifications",
			"📋 个人待办 —— 你自己的事情": "📋 Personal todos — your own things",
			"响铃样式": "Sound by style",
			"稍后提醒": "Snooze options",
			"分钟": "min",
			"待办提醒音": "Todo sound",
			"页面内响铃": "In-page sound",
			"音量": "Volume",
			"紧急连响": "Urgent repeats",
			"试听": "Preview",
			"打开文件夹": "Open folder",
			"右侧待办条": "Right-edge dock",
			"显示": "Show",
			"收起时显示下一条": "Show next item when collapsed",
			"有 {count} 条提醒超过 30 分钟才被检查到，没有弹窗打扰你。": "{count} reminder(s) were noticed more than 30 minutes late and did not pop up.",
			"标记完成": "Mark done",
			"稍后": "Snooze",
			"删除这条待办": "Delete this todo",
			"暂无待办": "No todos",
			"无待办": "Nothing scheduled",
			"收起到边缘": "Collapse to edge",
			"收起": "Collapse",
			"展开": "Expand",
			"还有 {count} 条待办": "{count} more todo(s)",
			"要做什么？回车添加": "What to do? Enter to add",
			"什么时候提醒": "When to remind",
			"没有待办。": "No todos.",
			"上面加一条，到点会提醒你。": "Add one above and it will remind you when due.",
			"打开完整面板": "Open full panel",
			"💾 数据": "💾 Data",
			"导出 JSON": "Export JSON",
			"导出 Markdown": "Export Markdown",
			"导入": "Import",
			"复制 ICS 地址": "Copy ICS URL",
			"已导入 {added} 条，跳过 {skipped} 条": "Imported {added}, skipped {skipped}",
			"导入失败：{error}": "Import failed: {error}",
			"ICS 地址已复制": "ICS URL copied",
			"不提醒": "No reminder",
			"10 分钟后": "In 10 min",
			"30 分钟后": "In 30 min",
			"1 小时后": "In 1 hour",
			"3 小时后": "In 3 hours",
			"明天 9:00": "Tomorrow 9:00",
			"点击展开清单 · 上下拖动可移动": "Click to expand · drag to move",
			"拖动可上下移动": "Drag to move",
			"稍后 {minutes} 分钟再提醒": "Snooze {minutes} min",
			"{style}：{title}": "{style}: {title}",
			"今天 {clock}": "Today {clock}",
			"明天 {clock}": "Tomorrow {clock}",
			"{month}/{day}": "{month}/{day}",
			"{month}月{day}日 {clock}": "{month}/{day} {clock}",
			"已逾期 {minutes} 分钟": "Overdue {minutes} min",
			"已逾期 {hours} 小时": "Overdue {hours} h",
			"纪念": "Milestone",
			"开启后，切出到别的窗口也能收到系统通知": "Also notify when the window is in the background",
			"关闭面板（Esc 也可以）": "Close panel (Esc)",
			"关闭": "Close",
			"{style}：这类待办提醒是否出声": "{style}: whether this kind of reminder plays a sound",
			"稍后提醒的分钟数（逗号分隔，如 5,15,60）": "Snooze minutes, comma separated (e.g. 5,15,60)",
			"开启后，标签页开着也会出声；关闭则只剩系统通知的默认提示音（且仅在切出时）": "On: ring while the tab is open. Off: only the system notification sound, and only when in the background.",
			"待办提醒音量（与会话提醒音量互相独立）": "Todo volume (independent of session reminders)",
			"danger 样式提醒连响几次": "How many times a danger reminder repeats",
			"试听待办提醒音": "Preview the todo sound",
			"在文件管理器里打开音效文件所在目录": "Reveal the sound folder in your file manager",
			"音源 ~/.dsh/personal-todo/sound.mp3（缺省用内置合成音）": "Source: ~/.dsh/personal-todo/sound.mp3 (falls back to the built-in tone)",
			"窗口右侧边缘常驻的待办小窗，可收起": "A small dock on the right edge, collapsible",
			"收起时直接显示下一件要做的事（到期时间 + 标题）": "When collapsed, show the next item (due time + title)",
			"导出为 JSON：含结构版本与设置，可以原样导回": "Export JSON: schema version + settings, importable as-is",
			"导出为 Markdown：给人看或贴进笔记": "Export Markdown: for humans and notes",
			"导入之前导出的 JSON；按 id + 创建时间去重，导两次也不会翻倍": "Import a previous JSON export; deduplicated by id + created time",
			"系统日历里「添加日历 → 订阅 URL」填这个地址；提醒由系统日历执行，浏览器关着也有效": "Subscribe to this URL in your calendar app; alarms fire even with the browser closed",
			"提醒时间": "Reminder time",
			"未解锁（在页面里点一下即可）": "Locked (click anywhere in the page)",
			"自定义音效文件": "Custom sound file",
			"内置合成音": "Built-in tone",
			"执行中": "Running",
			"执行失败": "Failed",
			"已取消": "Cancelled",
			"可执行": "Runnable",
			"执行目标：{target}": "Target: {target}",
			"取消执行": "Cancel run",
			"打开会话": "Open session",
			"交给 agent": "Hand to agent",
			"{n} 条正在由 agent 执行": "{n} running with an agent",
			"已交给 agent，跑完会自动完成并写摘要": "Handed to the agent; the todo completes itself with a summary when done",
			"执行未能启动：{error}": "Could not start the run: {error}",
			"这次执行要的权限高于当前会话默认，确认继续？执行会消耗 API 额度。": "This run needs more permission than the current session default. Continue? It consumes API quota.",
			"会话 {id}（当前外壳不支持直接跳转）": "Session {id} (this shell cannot jump to sessions)",
			"交给 agent 执行": "Run with an agent",
			"工作区 id（可选）": "Workspace id (optional)",
			"预设 id（可选）": "Preset id (optional)",
			"附加指令（可选）": "Extra instructions (optional)",
			"会拼在待办标题后面一起发给 agent": "Appended after the todo title when sent to the agent",
			"留空用当前会话的工作区": "Leave empty to use the current workspace",
			"agent 预设 id，留空用外壳默认": "Agent preset id; empty means the shell default",
			"权限高于当前会话默认时，起跑前会再问你一次": "If this exceeds the session default, you are asked again before it starts",
			"执行会消耗 API 额度，单日上限 20 次；需要 DSH 0.2.2 以上。到期不会自动跑，点「交给 agent」才跑。": "Runs consume API quota, max 20 per day, DSH 0.2.2+. Due time never auto-runs — press “Hand to agent”.",
			"让 agent 现在就把这条做掉；跑完待办自动完成并写一行摘要": "Let the agent do it now; the todo completes itself with a one-line summary",
			"勾上后，这条待办可以一键交给 agent 真去做：host 上起会话，浏览器关着也跑完并回写": "When checked, this todo can be handed to a real agent run (starts on the host, finishes even with the browser closed)",
			"现在就让 agent 去做；执行会消耗 API 额度": "Start the agent now; runs consume API quota"
		};
		/**
		* 中文词典：key 就是原文，值等于 key —— 看起来「什么都没做」，但必须显式登记。
		*
		* 外壳的查找顺序是「当前语言词典 → 该语言的 fallback 链 → 默认语言 → key 本身」，
		* **默认语言排在 key 之前**。只登记英文时，主界面是中文也会先命中默认语言（en-US）
		* 拿到我们登记的英文词典，界面就整体变成英文了 —— 这就是「为什么我的是英文版」。
		* 把中文语言 id 也登记一遍（自映射），中文环境才会先命中中文词典、原样显示原文。
		*/
		const ZH = Object.fromEntries(Object.keys(EN).map((key) => [key, key]));
		/** 需要登记英文的语言 id（主界面语言可能是 en / en-US / en-GB）。 */
		const EN_LOCALES = [
			"en",
			"en-US",
			"en-GB"
		];
		/** 需要登记中文的语言 id（繁体用简体原文也不别扭，总好过变英文）。 */
		const ZH_LOCALES = [
			"zh",
			"zh-CN",
			"zh-TW",
			"zh-HK",
			"zh-Hant"
		];
		let revision = 0;
		let host;
		let bound;
		let englishFallback = false;
		const listeners = /* @__PURE__ */ new Set();
		function emit() {
			revision += 1;
			for (const listener of listeners) listener();
		}
		function browserPrefersEnglish() {
			const language = typeof navigator === "undefined" ? "zh" : navigator.language || "zh";
			return !/^zh/i.test(language);
		}
		/** 外壳当前语言；服务不提供快照时退回浏览器语言。 */
		function activeLanguage() {
			try {
				const snapshot = host?.getLocale?.();
				if (snapshot !== void 0 && typeof snapshot.active === "string" && snapshot.active !== "") return snapshot.active;
			} catch {}
			return typeof navigator === "undefined" ? "zh" : navigator.language || "zh";
		}
		/**
		* 接入外壳 locale 服务；`undefined` 表示服务不存在（老版本 DSH），退回浏览器语言。
		* @returns 解绑函数（随插件 dispose 调用）。
		*/
		function attachLocale(face) {
			if (face !== void 0 && typeof face.register === "function" && typeof face.bind === "function") try {
				host = face;
				for (const locale of EN_LOCALES) try {
					face.register.call(face, NS, locale, EN);
				} catch {}
				for (const locale of ZH_LOCALES) try {
					face.register.call(face, NS, locale, ZH);
				} catch {}
				const fn = face.bind.call(face, NS);
				bound = (key) => {
					try {
						const value = fn(key);
						return typeof value === "string" && value !== "" ? value : key;
					} catch {
						return key;
					}
				};
				englishFallback = false;
				let off;
				if (typeof face.subscribe === "function") off = face.subscribe.call(face, emit);
				emit();
				return () => {
					if (typeof off === "function") off();
					host = void 0;
					bound = void 0;
					emit();
				};
			} catch (error) {
				console.warn("[dsh-personal-todo] locale 服务接入失败，退回浏览器语言:", error);
			}
			host = void 0;
			bound = void 0;
			englishFallback = browserPrefersEnglish();
			emit();
			return () => {
				englishFallback = false;
				emit();
			};
		}
		/** 取词：直接按外壳当前语言二选一，不依赖词典链。 */
		function t(key) {
			if (host !== void 0 && typeof host.getLocale === "function") return /^zh/i.test(activeLanguage()) ? key : EN[key] ?? key;
			if (bound !== void 0) return bound(key);
			if (englishFallback) return EN[key] ?? key;
			return key;
		}
		/** 带占位符的取词：`t('稍后 {minutes} 分钟', { minutes: 15 })`。 */
		function tp(key, params) {
			let text = t(key);
			for (const [name, value] of Object.entries(params)) text = text.split(`{${name}}`).join(String(value));
			return text;
		}
		function subscribeLocale(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
		const getRevision = () => revision;
		/**
		* 组件用取词钩子：订阅 locale 变化，切换语言时原地刷新。
		* 返回 `t` 本身（函数引用稳定），调用时机在渲染期，读到的永远是最新语言。
		*/
		function useT() {
			(0, react.useSyncExternalStore)(subscribeLocale, getRevision, getRevision);
			return t;
		}
		//#endregion
		//#region src/client/api.ts
		const API_BASE = "/api/personal-todo";
		function errorCode(payload, fallback) {
			const record = typeof payload === "object" && payload !== null ? payload : void 0;
			return typeof record?.error === "string" ? record.error : fallback;
		}
		async function todoFetch(path, body) {
			const response = await fetch(path, body === void 0 ? {} : {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(body)
			});
			if (!response.ok) {
				let payload = null;
				try {
					payload = await response.json();
				} catch {}
				throw new Error(errorCode(payload, `todo ${path} failed: ${response.status}`));
			}
			return await response.json();
		}
		/** 存储位置迁移失败：prefer code 做本地化映射，message 保留原始错误。 */
		var StorageMigrationError = class extends Error {
			code;
			constructor(code) {
				super(code);
				this.name = "StorageMigrationError";
				this.code = code;
			}
		};
		const todoApi = {
			/** 在文件管理器里打开数据目录（自定义音效放这里）。 */
			openDir: () => todoFetch("/api/personal-todo/open-dir", {}),
			/** 把整个数据目录复制到 targetDir 并切换过去；旧目录保留。 */
			migrateStorage: async (targetDir) => {
				const response = await fetch("/api/personal-todo/storage/migrate", {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({ targetDir })
				});
				let payload = null;
				try {
					payload = await response.json();
				} catch {}
				if (!response.ok) throw new StorageMigrationError(typeof payload?.error === "string" ? payload.error : `http-${response.status}`);
				return payload;
			},
			state: () => todoFetch("/api/personal-todo/state"),
			add: (input) => todoFetch("/api/personal-todo/add", input),
			/** 附件的浏览器地址：图片走 inline 预览，其他文件按下载返回。 */
			attachmentUrl: (todoId, attachmentId) => `${API_BASE}/attachment/file?todoId=${encodeURIComponent(todoId)}&attachmentId=${encodeURIComponent(attachmentId)}`,
			/** 上传一个附件：原始二进制 + 文件名查询参数（host 负责复制进当前存储位置）。 */
			uploadAttachment: async (todoId, blob, name) => {
				const path = `${API_BASE}/attachment/upload?todoId=${encodeURIComponent(todoId)}&name=${encodeURIComponent(name)}`;
				const response = await fetch(path, {
					method: "POST",
					headers: { "content-type": blob.type === "" ? "application/octet-stream" : blob.type },
					body: blob
				});
				let payload = null;
				try {
					payload = await response.json();
				} catch {}
				if (!response.ok) throw new Error(errorCode(payload, `todo ${path} failed: ${response.status}`));
				return payload;
			},
			removeAttachment: (todoId, attachmentId) => todoFetch("/api/personal-todo/attachment/delete", {
				todoId,
				attachmentId
			}),
			/** 测试系统通知：Windows 走宿主 Toast，其他平台由前端发网页通知。 */
			notifyTest: () => todoFetch("/api/personal-todo/notify/test", {}),
			update: (id, patch) => todoFetch("/api/personal-todo/update", {
				id,
				patch
			}),
			remove: (id) => todoFetch("/api/personal-todo/delete", { id }),
			complete: (id) => todoFetch("/api/personal-todo/complete", { id }),
			snooze: (id, minutes) => todoFetch("/api/personal-todo/snooze", {
				id,
				minutes
			}),
			dismissReminder: (reminderId) => todoFetch("/api/personal-todo/dismiss-reminder", { reminderId }),
			/** 认领一条提醒：`won:true` 才由本窗口弹（多标签页互斥）。 */
			claimReminder: (reminderId) => todoFetch("/api/personal-todo/claim-reminder", { reminderId }),
			/** 一键清掉过期未弹的提醒。 */
			dismissExpired: () => todoFetch("/api/personal-todo/dismiss-expired", {}),
			setSettings: (settings) => todoFetch("/api/personal-todo/set-settings", { settings }),
			/** 导入：接受导出文件原文；按 id + createdAt 去重，imported 里带计数。 */
			importTodos: (payload) => todoFetch("/api/personal-todo/import", payload),
			/** 日历订阅地址（系统日历「添加日历 → 订阅 URL」）。 */
			calendarUrl: () => new URL("/api/personal-todo/calendar.ics", window.location.origin).toString(),
			/** 交给 agent 执行：host 上起会话并回写结果（浏览器关着也照跑）。 */
			startExec: (id, options = {}) => todoFetch("/api/personal-todo/exec/start", {
				id,
				...options.confirmToken === void 0 ? {} : { confirmToken: options.confirmToken }
			}),
			cancelExec: (runId) => todoFetch("/api/personal-todo/exec/cancel", { runId }),
			execRuns: (id) => todoFetch("/api/personal-todo/exec/runs" + (id === void 0 ? "" : "?id=" + encodeURIComponent(id)))
		};
		//#endregion
		//#region src/client/todo-store.ts
		/**
		* 浏览器端 store：单一实例，持有 host 状态快照 + 待确认完成 +
		* 当前展示的提醒 + 新提醒（供系统通知消费）。React 组件经 useSyncExternalStore 订阅。
		* @module dsh-personal-todo/client/todo-store
		*/
		var TodoStore = class {
			state = {
				data: null,
				error: null,
				activeReminders: [],
				expiredReminders: [],
				freshReminders: [],
				confirming: null
			};
			listeners = /* @__PURE__ */ new Set();
			/** 本窗口抢到的提醒 id：只有抢到的那一个窗口弹 toast / 响铃 / 发系统通知。 */
			mine = /* @__PURE__ */ new Set();
			/** 正在认领中的提醒 id（防并发重复请求）。 */
			claiming = /* @__PURE__ */ new Set();
			/** 外壳的 uiWorkspace（可选，惰性取）：跳回会话、选择目录都依赖它。 */
			uiWorkspace;
			/** 由 apply() 注入外壳服务；缺了不影响其余功能，只是相关按钮会退化。 */
			attachShell(services) {
				const candidate = services.uiWorkspace;
				if (candidate === void 0) return;
				if (typeof candidate.openSession !== "function" && typeof candidate.pickDirectory !== "function") return;
				this.uiWorkspace = candidate;
			}
			/** 跳到这次执行对应的会话；uiWorkspace 不可用时返回 false（调用方给出提示）。 */
			openRunSession(sessionId) {
				const open = this.uiWorkspace?.openSession;
				if (typeof open !== "function") return false;
				try {
					open.call(this.uiWorkspace, sessionId);
					return true;
				} catch {
					return false;
				}
			}
			subscribe = (listener) => {
				this.listeners.add(listener);
				return () => {
					this.listeners.delete(listener);
				};
			};
			getSnapshot = () => this.state;
			set(patch) {
				this.state = {
					...this.state,
					...patch
				};
				for (const listener of this.listeners) listener();
			}
			/** 用一份 host 状态更新 store，并认领还没人弹过的提醒。 */
			applyState(data) {
				this.set({
					data,
					error: null
				});
				this.recomputeReminders();
				this.claimPendingReminders();
			}
			/** 由当前 data 重算「要渲染的提醒」与「过期未弹的提醒」。 */
			recomputeReminders() {
				const data = this.state.data;
				if (data === null) return;
				for (const id of this.mine) if (!data.reminders.some((r) => r.id === id)) this.mine.delete(id);
				const hostControlled = data.hostNotifications === true;
				this.set({
					activeReminders: data.reminders.filter((r) => r.expired !== true && (hostControlled || r.claimedAt === void 0 || this.mine.has(r.id))),
					expiredReminders: data.reminders.filter((r) => r.expired === true)
				});
			}
			/**
			* 认领还没人弹过的提醒：host 侧 `claimedAt` 是互斥点，先到先得。
			* 抢到 → 进 freshReminders（发系统通知）；没抢到 → 直接从本地列表移除。
			*/
			claimPendingReminders() {
				const data = this.state.data;
				if (data === null) return;
				if (data.hostNotifications === true) return;
				for (const reminder of data.reminders) {
					if (reminder.expired === true) continue;
					if (reminder.claimedAt !== void 0) continue;
					if (this.claiming.has(reminder.id) || this.mine.has(reminder.id)) continue;
					this.claiming.add(reminder.id);
					const settle = (won) => {
						this.claiming.delete(reminder.id);
						if (!won) {
							this.recomputeReminders();
							return;
						}
						this.mine.add(reminder.id);
						const fresh = this.state.freshReminders.filter((item) => item.id !== reminder.id);
						this.set({ freshReminders: [...fresh, reminder] });
						this.recomputeReminders();
					};
					todoApi.claimReminder(reminder.id).then((result) => settle(result.won !== false), () => settle(true));
				}
			}
			/** 清掉过期未弹的提醒（面板上的「全部忽略」）。 */
			async dismissExpired() {
				try {
					await todoApi.dismissExpired();
				} catch {}
				await this.refresh();
			}
			/** 系统通知已经消费完的新提醒，从队列里移除。 */
			clearFreshReminders(ids) {
				if (ids.length === 0) return;
				const remove = new Set(ids);
				this.set({ freshReminders: this.state.freshReminders.filter((item) => !remove.has(item.id)) });
			}
			/** 拉取 host 状态（轮询兜底 / 标签页回到前台时调用）。 */
			async refresh() {
				try {
					this.applyState(await todoApi.state());
				} catch (error) {
					this.set({ error: error instanceof Error ? error.message : String(error) });
				}
			}
			/** 在文件管理器里打开数据目录（待办、备份、音效都在里面）。失败静默 —— 打不开文件夹不该报错打扰。 */
			async openDataDir() {
				try {
					await todoApi.openDir();
				} catch {}
			}
			/** 兼容旧调用名。 */
			async openSoundDir() {
				await this.openDataDir();
			}
			/** 调用 DSH 原生目录选择器；取消返回 null，不可用时提示手动输入。 */
			async pickDataDir() {
				const pick = this.uiWorkspace?.pickDirectory;
				if (typeof pick !== "function") throw new Error("dir-picker-unavailable");
				try {
					const result = await pick.call(this.uiWorkspace);
					return typeof result === "string" && result !== "" ? result : null;
				} catch {
					throw new Error("dir-picker-failed");
				}
			}
			/** 迁移整个数据目录并切换过去；host 成功后刷新状态。 */
			async migrateStorage(targetDir) {
				const result = await todoApi.migrateStorage(targetDir);
				await this.refresh();
				return result;
			}
			/** 返回新待办（携带 id），便于添加弹窗随后上传附件。 */
			async addTodo(input) {
				const result = await todoApi.add(input);
				await this.refresh();
				return result.todo;
			}
			/** 上传一个附件（已复制进当前数据目录）；host 返回后刷新状态。 */
			async uploadAttachment(todoId, blob, name) {
				await todoApi.uploadAttachment(todoId, blob, name);
				await this.refresh();
			}
			/** 移除一个附件（host 把文件移到数据目录的 trash/attachments 下）。 */
			async removeAttachment(todoId, attachmentId) {
				await todoApi.removeAttachment(todoId, attachmentId);
				await this.refresh();
			}
			/** 测试系统通知：Windows 由宿主发 Toast，其他平台返回 backend=web 由前端尝试网页通知。 */
			async notifyTest() {
				const result = await todoApi.notifyTest();
				return {
					backend: result.backend,
					sent: result.sent
				};
			}
			async updateTodo(id, patch) {
				await todoApi.update(id, patch);
				await this.refresh();
			}
			async removeTodo(id) {
				await todoApi.remove(id);
				await this.refresh();
			}
			async setSoundByStyle(style, enabled) {
				await todoApi.setSettings({ soundByStyle: { [style]: enabled } });
				await this.refresh();
			}
			async setSnoozeMinutes(minutes) {
				await todoApi.setSettings({ snoozeMinutes: minutes });
				await this.refresh();
			}
			async setSound(patch) {
				await todoApi.setSettings({ sound: patch });
				await this.refresh();
			}
			async setDock(patch) {
				await todoApi.setSettings({ dock: patch });
				await this.refresh();
			}
			async setTags(tags) {
				await todoApi.setSettings({ tags });
				await this.refresh();
			}
			/** 设置新增代办弹窗里的提醒时间下拉选项（分钟，可为空）。 */
			async setReminderOptions(reminderOptions) {
				await todoApi.setSettings({ reminderOptions });
				await this.refresh();
			}
			/**
			* 把待办交给 agent：host 上起会话，浏览器关着也照跑。
			* 权限高于会话默认时先返回 `confirm-required` 并附带一次性令牌，确认后再带令牌重试。
			*/
			async startExec(id, options = {}) {
				const result = await todoApi.startExec(id, options);
				await this.refresh();
				return result;
			}
			/** 取消一次还在跑的执行（会话内正在进行的轮次也会被中断）。 */
			async cancelExec(runId) {
				const result = await todoApi.cancelExec(runId);
				await this.refresh();
				return result;
			}
			/** 完成待办；若开启「完成需确认」则先弹确认框。 */
			async completeTodo(todo, reminderId) {
				if (todo.confirmOnComplete) {
					this.set({ confirming: {
						todo,
						reminderId
					} });
					return;
				}
				await todoApi.complete(todo.id);
				await this.refresh();
			}
			async confirmComplete() {
				const request = this.state.confirming;
				if (request === null) return;
				this.set({ confirming: null });
				await todoApi.complete(request.todo.id);
				if (request.reminderId !== void 0) await todoApi.dismissReminder(request.reminderId);
				await this.refresh();
			}
			cancelConfirm() {
				this.set({ confirming: null });
			}
			async snooze(reminder, minutes) {
				await todoApi.snooze(reminder.todoId, minutes);
				await this.refresh();
			}
			async dismissReminder(reminderId) {
				await todoApi.dismissReminder(reminderId);
				await this.refresh();
			}
		};
		/** 应用级单例（面板 / 提醒 / 确认框共用）。 */
		const todoStore = new TodoStore();
		//#endregion
		//#region src/client/styles.ts
		const STYLE_META = {
			info: {
				label: "提醒",
				icon: "ℹ️"
			},
			success: {
				label: "纪念",
				icon: "✅"
			},
			warning: {
				label: "注意",
				icon: "⚠️"
			},
			danger: {
				label: "紧急",
				icon: "🚨"
			}
		};
		const TODO_CSS = `/* --- 右侧栏 tab 正文：占满右栏可用高度，内部滚动交给列表 ------------------ */
.ptodo-sidebar { display: flex; flex-direction: column; flex: 1 1 auto; width: 100%; height: 100%; min-width: 0; min-height: 0; box-sizing: border-box; overflow: hidden; }

.ptodo-sidebar > .ptodo-panel { flex: 1 1 auto; min-height: 0; }

/* --- 面板主体 ------------------------------------------------------------ */
.ptodo-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-width: 0;
  min-height: 0;
  padding: 14px 16px 16px;
  gap: 12px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-family: var(--dsw-font-family);
}

.ptodo-header { display: flex; align-items: center; gap: 10px; flex: none; flex-wrap: wrap; }

.ptodo-title { margin: 0; font-size: 16px; font-weight: 700; color: var(--dsw-alias-label-primary); white-space: nowrap; }

.ptodo-count { flex: none; font-size: 12px; color: var(--dsw-alias-label-tertiary); background: var(--dsw-alias-interactive-bg-hover); border-radius: 999px; padding: 1px 8px; }

.ptodo-form { display: flex; flex-direction: column; gap: 8px; flex: none; }

.ptodo-form-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }

.ptodo-input { flex: 1; min-width: 160px; padding: 7px 10px; font-size: 13px; color: var(--dsw-alias-label-primary); background: var(--dsw-specific-input-major); border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; outline: none; font-family: inherit; }

.ptodo-input:focus { border-color: var(--dsw-alias-state-business-primary); }

.ptodo-input::placeholder { color: var(--dsw-alias-label-tertiary); }

.ptodo-select { padding: 7px 8px; font-size: 12.5px; color: var(--dsw-alias-label-primary); background: var(--dsw-specific-input-major); border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; outline: none; }

.ptodo-select:focus { border-color: var(--dsw-alias-state-business-primary); }

.ptodo-check { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; color: var(--dsw-alias-label-primary); cursor: pointer; user-select: none; }

.ptodo-check input { accent-color: var(--dsw-alias-state-business-primary); margin: 0; }

/* --- 设置行（响铃 / 稍后提醒分钟数） ------------------------------------ */
.ptodo-settings { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; flex: none; padding: 8px 10px; background: var(--dsw-alias-bg-layer-2); border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; }

.ptodo-settings-label { font-size: 12px; font-weight: 700; color: var(--dsw-alias-label-tertiary); }

.ptodo-settings-hint { font-size: 12px; color: var(--dsw-alias-label-tertiary); }

.ptodo-list { display: flex; flex-direction: column; gap: 8px; flex: 1; min-height: 0; overflow-y: auto; }

.ptodo-section-title { margin: 4px 0 0; font-size: 11px; font-weight: 700; color: var(--dsw-alias-label-tertiary); text-transform: none; letter-spacing: .02em; }

.ptodo-empty { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 28px 8px; text-align: center; font-size: 12px; color: var(--dsw-alias-label-tertiary); }

.ptodo-item {
  display: flex;
  align-items: flex-start;
  flex: none;
  cursor: pointer;
  gap: 12px;
  padding: 12px;
  background: var(--dsw-alias-bg-layer-2);
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 10px;
}

.ptodo-item:hover { border-color: var(--dsw-alias-border-l3); }

.ptodo-item[data-done] { opacity: .6; }

.ptodo-item-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }

.ptodo-item-title { font-size: 13px; font-weight: 600; line-height: 1.35; overflow-wrap: anywhere; }

.ptodo-item[data-done] .ptodo-item-title { text-decoration: line-through; }

.ptodo-item-note { font-size: 12px; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; white-space: pre-wrap; }

.ptodo-item-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 11px; color: var(--dsw-alias-label-tertiary); }

.ptodo-badge { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 999px; font-size: 11px; border: 1px solid var(--ptodo-accent, var(--dsw-alias-border-l2)); color: var(--ptodo-accent, var(--dsw-alias-label-secondary)); background: transparent; }

.ptodo-badge[data-style='info'] { --ptodo-accent: var(--dsw-alias-state-business-primary); }

.ptodo-badge[data-style='success'] { --ptodo-accent: var(--dsw-alias-state-success-primary); }

.ptodo-badge[data-style='warning'] { --ptodo-accent: var(--dsw-alias-state-warn-primary); }

.ptodo-badge[data-style='danger'] { --ptodo-accent: var(--dsw-alias-state-error-primary); }

/* 执行状态徽章：一行摘要，太长的部分省略，鼠标悬停看全文（title）。 */
.ptodo-run {
  display: inline-flex; align-items: center; gap: 6px;
  max-width: 100%; padding: 2px 8px; border-radius: 999px;
  font-size: 11px; border: 1px solid var(--ptodo-run-accent, var(--dsw-alias-border-l2));
  color: var(--ptodo-run-accent, var(--dsw-alias-label-secondary));
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.ptodo-run[data-status='running'] { --ptodo-run-accent: var(--dsw-alias-state-business-primary); }
.ptodo-run[data-status='done'] { --ptodo-run-accent: var(--dsw-alias-state-success-primary); }
.ptodo-run[data-status='failed'] { --ptodo-run-accent: var(--dsw-alias-state-error-primary); }
.ptodo-run[data-status='cancelled'] { --ptodo-run-accent: var(--dsw-alias-label-tertiary); }

.ptodo-actions { display: flex; align-items: center; gap: 4px; flex: none; }

.ptodo-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 4px;
  height: 26px; padding: 0 10px;
  background: transparent; border: none; border-radius: 6px;
  color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 12px; white-space: nowrap;
}

.ptodo-btn:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }

.ptodo-btn.primary { color: #fff; background: var(--dsw-alias-button-info-fill); padding: 0 12px; font-weight: 600; }

.ptodo-btn.primary:hover { background: var(--dsw-alias-button-info-hover); }

.ptodo-btn.danger { color: var(--dsw-alias-state-error-primary); border: 1px solid transparent; box-sizing: border-box; }

.ptodo-btn.danger:hover { color: var(--dsw-alias-state-error-primary); border-color: var(--dsw-alias-state-error-primary); background: transparent; }

.ptodo-btn[disabled] { opacity: .5; cursor: default; }

/* --- 提醒 toast ---------------------------------------------------------- */
.ptodo-toast-stack {
  position: fixed;
  top: 16px;
  right: 16px;
  z-index: 1400;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: min(360px, calc(100vw - 32px));
  pointer-events: none;
}

.ptodo-toast {
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--ptodo-accent, var(--dsw-alias-border-l2));
  border-left-width: 4px;
  border-radius: 10px;
  box-shadow: var(--dsw-shadow-lv3);
  color: var(--dsw-alias-label-primary);
  font-family: var(--dsw-font-family);
  animation: ptodo-toast-in 220ms ease;
}

.ptodo-toast[data-style='info'] { --ptodo-accent: var(--dsw-alias-state-business-primary); }

.ptodo-toast[data-style='success'] { --ptodo-accent: var(--dsw-alias-state-success-primary); }

.ptodo-toast[data-style='warning'] { --ptodo-accent: var(--dsw-alias-state-warn-primary); }

.ptodo-toast[data-style='danger'] { --ptodo-accent: var(--dsw-alias-state-error-primary); animation: ptodo-toast-in 220ms ease, ptodo-toast-pulse 1.6s ease-in-out infinite; }

.ptodo-toast-head { display: flex; align-items: center; gap: 8px; }

.ptodo-toast-icon { font-size: 16px; line-height: 1; }

.ptodo-toast-title { flex: 1; min-width: 0; font-size: 13px; font-weight: 700; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }

.ptodo-toast-sub { font-size: 11px; color: var(--ptodo-accent, var(--dsw-alias-label-tertiary)); }

.ptodo-toast-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }

/* 点完「交给 agent」后的就地状态行：占满左侧，右边只留一个「关闭」。 */
.ptodo-toast-note { flex: 1; min-width: 0; font-size: 12px; color: var(--ptodo-accent, var(--dsw-alias-label-secondary)); }

@keyframes ptodo-toast-in { from { opacity: 0; transform: translateX(16px); } to { opacity: 1; transform: none; } }

@keyframes ptodo-toast-pulse { 0%,100% { box-shadow: var(--dsw-shadow-lv3); } 50% { box-shadow: 0 0 0 3px var(--ptodo-accent, transparent); } }

/* --- 确认弹窗 ------------------------------------------------------------ */
.ptodo-modal-backdrop {
  position: fixed; inset: 0; z-index: 1500;
  display: flex; align-items: center; justify-content: center;
  background: var(--dsw-alias-bg-mask-1);
}

.ptodo-modal {
  display: flex; flex-direction: column; gap: 12px;
  width: min(440px, calc(100vw - 48px));
  padding: 18px;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 14px;
  box-shadow: var(--dsw-shadow-lv3);
  color: var(--dsw-alias-label-primary);
  font-family: var(--dsw-font-family);
}

.ptodo-modal-title { margin: 0; font-size: 15px; font-weight: 700; }

.ptodo-modal-message { margin: 0; font-size: 13px; line-height: 1.5; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }

.ptodo-modal-footer { display: flex; justify-content: flex-end; gap: 10px; margin-top: 4px; }

/* --- 个人待办 Dock（右侧边缘吸附，可收起） ------------------------------- */
.ptodo-dock {
  position: fixed;
  right: 0;
  /* 硬上限：任何情况下都不许长标题把 Dock 撑开（收起/展开两态共用）。 */
  max-width: min(340px, 82vw);
  z-index: 1350;
  display: flex;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-l2);
  border-right: none;
  box-shadow: var(--dsw-shadow-lv3);
  color: var(--dsw-alias-label-primary);
  font-family: var(--dsw-font-family);
  touch-action: none;
}

/* 收起态：贴边药丸，直接显示下一件要做的事。 */
.ptodo-dock[data-collapsed='true'] {
  flex-direction: row;
  align-items: center;
  gap: 7px;
  max-width: 220px;
  padding: 7px 10px 7px 13px;
  border-radius: 999px 0 0 999px;
  box-shadow: var(--dsw-shadow-lv2);
  cursor: pointer;
  user-select: none;
}

.ptodo-dock[data-collapsed='true']:hover { background: var(--dsw-alias-fill-secondary); }

/* 悬停 / 快到点时探出：显示标题（宽度另有内联 style 兜底）。 */
.ptodo-dock[data-collapsed='true'][data-peek='true'] { max-width: 344px; }

/* 展开态：右侧待办面板。 */
.ptodo-dock[data-collapsed='false'] {
  flex-direction: column;
  gap: 8px;
  width: 320px;
  padding: 12px;
  border-radius: 12px 0 0 12px;
  /* 同上：控件面板用箭头指针，文字不做选中。 */
  cursor: default;
  user-select: none;
}

/* 表单控件恢复自身的输入光标与可选中，不受面板的 user-select: none 影响。 */
.ptodo-dock input, .ptodo-dock select, .ptodo-dock textarea { cursor: auto; user-select: auto; }

.ptodo-dock[data-overdue='true'] { border-color: var(--dsw-alias-state-error-primary); }

.ptodo-dock[data-collapsed='true'][data-overdue='true'] { animation: ptodo-dock-pulse 1.8s ease-in-out infinite; }

@keyframes ptodo-dock-pulse {
  0%, 100% { box-shadow: var(--dsw-shadow-lv2); }
  50% { box-shadow: 0 0 0 4px var(--dsw-alias-state-error-primary); }
}

.ptodo-dock-icon { flex: none; font-size: 14px; line-height: 1; }

.ptodo-dock-time { flex: none; font-size: 12px; font-weight: 700; font-variant-numeric: tabular-nums; }

.ptodo-dock-time[data-overdue='true'] { color: var(--dsw-alias-state-error-primary); }

.ptodo-dock-next { flex: 1; min-width: 0; max-width: 150px; font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.ptodo-dock-idle { flex: none; font-size: 12px; color: var(--dsw-alias-label-tertiary); }

.ptodo-dock-head { display: flex; align-items: center; gap: 8px; cursor: grab; user-select: none; }

.ptodo-dock-head:active { cursor: grabbing; }

.ptodo-dock-title { margin: 0; flex: 1; font-size: 14px; font-weight: 700; }
.ptodo-dock-run { flex: none; font-size: 11px; font-weight: 700; padding: 1px 6px; border-radius: 999px; color: var(--ptodo-accent, currentColor); background: color-mix(in srgb, var(--ptodo-accent, currentColor) 16%, transparent); }

.ptodo-dock-add { display: flex; gap: 6px; }

.ptodo-dock-add .ptodo-input { flex: 1; min-width: 0; }

.ptodo-dock-when { flex: none; width: 96px; }

.ptodo-dock-body { display: flex; flex-direction: column; overflow-y: auto; max-height: 46vh; }

.ptodo-dock-row { display: flex; align-items: center; gap: 7px; padding: 6px 2px; border-bottom: 1px solid var(--dsw-alias-border-l1); }

.ptodo-dock-row:last-child { border-bottom: none; }

.ptodo-dock-check {
  flex: none;
  width: 17px; height: 17px;
  padding: 0;
  border: 1.5px solid var(--dsw-alias-border-l3);
  border-radius: 50%;
  background: transparent;
  color: transparent;
  font-size: 10px;
  line-height: 1;
  cursor: pointer;
}

.ptodo-dock-check:hover { border-color: var(--dsw-alias-state-success-primary); color: var(--dsw-alias-state-success-primary); }

.ptodo-dock-row-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }

.ptodo-dock-row-title { font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.ptodo-dock-row-due { font-size: 11px; color: var(--dsw-alias-label-tertiary); font-variant-numeric: tabular-nums; }

.ptodo-dock-row[data-overdue='true'] .ptodo-dock-row-due { color: var(--dsw-alias-state-error-primary); font-weight: 700; }

.ptodo-dock-row-actions { flex: none; display: flex; gap: 4px; opacity: 0; transition: opacity .12s ease; }

.ptodo-dock-row:hover .ptodo-dock-row-actions, .ptodo-dock-row:focus-within .ptodo-dock-row-actions { opacity: 1; }

.ptodo-dock-mini { flex: none; padding: 2px 7px; font-size: 11px; }

.ptodo-dock-empty { padding: 14px 4px; text-align: center; font-size: 12px; line-height: 1.6; color: var(--dsw-alias-label-tertiary); }

.ptodo-dock-foot { display: flex; gap: 6px; flex-wrap: wrap; }

.ptodo-settings-group {
  padding: 10px 2px 0;
  font-size: 12px;
  font-weight: 700;
  color: var(--dsw-alias-label-secondary);
}

.ptodo-range { flex: none; width: 96px; accent-color: var(--dsw-alias-state-business-primary); cursor: pointer; }

/* 存储告警 / 过期提醒提示条：只在真出问题时出现，平时不占位。 */
.ptodo-alert {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 8px 0 2px;
  padding: 8px 10px;
  font-size: 12px;
  line-height: 1.55;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-state-warning-secondary, #b58b00);
  background: var(--dsw-alias-state-warning-tertiary, rgba(181, 139, 0, 0.1));
  color: var(--dsw-alias-label-secondary);
}

.ptodo-alert-line { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

/* --- 底部常驻待办区块（shell.bottom） ------------------------------------ */
.ptodo-block {
  flex: none;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-family: var(--dsw-font-family);
}

.ptodo-block-compact {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 9px 16px 11px;
  border-top: 1px solid var(--dsw-alias-border-l1);
  box-sizing: border-box;
}

.ptodo-block-head { display: flex; align-items: center; gap: 8px; min-width: 0; }

.ptodo-block-icon { flex: none; font-size: 14px; line-height: 1; }

.ptodo-block-title { flex: none; font-size: 13px; font-weight: 700; white-space: nowrap; }

.ptodo-block-count { flex: none; font-size: 11.5px; color: var(--dsw-alias-label-tertiary); white-space: nowrap; }

.ptodo-block-run { flex: none; font-size: 11.5px; color: var(--dsw-alias-state-business-primary); white-space: nowrap; }

.ptodo-block-spacer { flex: 1; }

.ptodo-block-add { display: flex; align-items: center; gap: 8px; min-width: 0; }

.ptodo-block-add .ptodo-input { min-width: 0; height: 30px; padding: 4px 10px; box-sizing: border-box; }

.ptodo-block-when { flex: none; height: 30px; padding: 4px 8px; box-sizing: border-box; }

.ptodo-block-add .ptodo-btn { flex: none; height: 30px; }

.ptodo-block-list { display: flex; flex-direction: column; gap: 2px; min-width: 0; }

.ptodo-block-row { display: flex; align-items: center; gap: 8px; min-width: 0; padding: 3px 0; }

.ptodo-block-check {
  flex: none;
  width: 17px; height: 17px;
  padding: 0;
  border: 1.5px solid var(--dsw-alias-border-l3);
  border-radius: 50%;
  background: transparent;
  color: transparent;
  font-size: 10px;
  line-height: 1;
  cursor: pointer;
}

.ptodo-block-check:hover { border-color: var(--dsw-alias-state-success-primary); color: var(--dsw-alias-state-success-primary); }

.ptodo-block-row-main { flex: 1; min-width: 0; display: flex; align-items: baseline; gap: 8px; }

.ptodo-block-row-title { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; }

.ptodo-block-row-due { flex: none; font-size: 11px; color: var(--dsw-alias-label-tertiary); font-variant-numeric: tabular-nums; white-space: nowrap; }

.ptodo-block-row[data-overdue='true'] .ptodo-block-row-due { color: var(--dsw-alias-state-error-primary); font-weight: 700; }

.ptodo-block-empty { padding: 2px 0; font-size: 12px; color: var(--dsw-alias-label-tertiary); }

.ptodo-block-more { align-self: flex-start; height: 24px; padding: 0 6px; font-size: 11.5px; color: var(--dsw-alias-state-business-primary); }

.ptodo-block-expanded {
  height: clamp(260px, 42vh, 460px);
  min-height: 0;
  border-top: 1px solid var(--dsw-alias-border-l1);
  box-sizing: border-box;
  overflow: auto;
}

.ptodo-block-expanded > .ptodo-panel { height: 100%; box-sizing: border-box; }

/* --- 0.5.0 极简待办页：固定标题 + 内容区滚动 + 列表内滚 + 弹窗 --------------- */
.ptodo-panel-simple { gap: 0; overflow: hidden; }

.ptodo-header-simple { padding: 0 0 10px; border-bottom: 1px solid var(--dsw-alias-border-l1); }

.ptodo-title-simple { font-size: 22px; font-weight: 700; line-height: 1.3; }

.ptodo-body { display: flex; flex-direction: column; gap: 10px; flex: 1 1 auto; min-height: 0; overflow: hidden; padding: 12px 0 4px; }

.ptodo-todos-section { display: flex; flex-direction: column; gap: 10px; flex: 1 1 auto; min-height: 0; overflow: hidden; }

.ptodo-section-label { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: var(--dsw-alias-label-primary); }

.ptodo-add-btn { display: flex; align-items: center; justify-content: center; flex: 0 0 34px; width: 100%; height: 34px; min-height: 34px; max-height: 34px; gap: 6px; box-sizing: border-box; padding: 0 12px; border: 1px solid transparent; border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 18%, var(--dsw-alias-bg-base)); color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 13px; font-weight: 600; white-space: nowrap; cursor: pointer; }

.ptodo-add-btn:hover { background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 27%, var(--dsw-alias-bg-base)); }

.ptodo-list-scroll { flex: 1 1 auto; max-height: none; min-height: 0; }

/* 设置区：默认展开，最高占页面 1/3；点击标题收起/展开。 */
.ptodo-settings-section { display: flex; flex-direction: column; flex: 0 0 auto; max-height: 33.333%; min-height: 0; box-sizing: border-box; margin-top: 2px; padding-top: 4px; border-top: 1px solid var(--dsw-alias-border-l1); overflow: hidden; }

.ptodo-settings-toggle { display: flex; align-items: center; gap: 8px; width: 100%; height: 32px; flex: none; padding: 0; border: none; background: transparent; color: var(--dsw-alias-label-secondary); font-family: inherit; font-size: 12px; font-weight: 700; text-align: left; cursor: pointer; }

.ptodo-settings-toggle:hover { color: var(--dsw-alias-label-primary); }

.ptodo-settings-toggle:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: 2px; border-radius: 6px; }

.ptodo-settings-icon { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 16px; height: 16px; color: var(--dsw-alias-label-secondary); }

.ptodo-settings-title { flex: 1; }

.ptodo-settings-chevron { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 16px; height: 16px; color: var(--dsw-alias-label-tertiary); }

.ptodo-settings-content { display: flex; flex-direction: column; gap: 10px; flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 2px 0 4px; }

.ptodo-tag-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }

.ptodo-tag-groups { display: flex; flex-direction: column; gap: 6px; min-width: 0; }

.ptodo-tag-list { display: flex; flex-wrap: wrap; gap: 6px; }

/* 标签配色：按标签在设置列表中的顺序固定分配，8 色循环。 */
.ptodo-tag-tone-0 { --ptodo-tag-color: #2563EB; }

.ptodo-tag-tone-1 { --ptodo-tag-color: #059669; }

.ptodo-tag-tone-2 { --ptodo-tag-color: #D97706; }

.ptodo-tag-tone-3 { --ptodo-tag-color: #DC2626; }

.ptodo-tag-tone-4 { --ptodo-tag-color: #7C3AED; }

.ptodo-tag-tone-5 { --ptodo-tag-color: #DB2777; }

.ptodo-tag-tone-6 { --ptodo-tag-color: #0891B2; }

.ptodo-tag-tone-7 { --ptodo-tag-color: #65A30D; }

.ptodo-tag-chip { display: inline-flex; align-items: center; align-self: flex-start; padding: 1px 8px; border: 1px solid color-mix(in srgb, var(--ptodo-tag-color, var(--dsw-alias-border-l2)) 42%, transparent); border-radius: 999px; background: color-mix(in srgb, var(--ptodo-tag-color, var(--dsw-alias-interactive-bg-hover)) 15%, transparent); color: color-mix(in srgb, var(--ptodo-tag-color, var(--dsw-alias-label-secondary)) 70%, var(--dsw-alias-label-primary)); font-size: 11px; line-height: 1.5; }

.ptodo-tag-add { flex: none; padding: 2px 0; border: none; background: transparent; color: var(--dsw-alias-state-business-primary); font-family: inherit; font-size: 12px; cursor: pointer; }

.ptodo-tag-add:hover { opacity: .75; }

/* 存储位置行（设置区底部；设置区仍限高 1/3，内容超出时由 settings-content 滚动）。 */
.ptodo-storage-row { display: flex; flex-direction: column; gap: 6px; margin-top: 2px; padding-top: 10px; border-top: 1px solid var(--dsw-alias-border-l1); }

.ptodo-storage-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }

.ptodo-storage-label { font-size: 12px; font-weight: 700; color: var(--dsw-alias-label-secondary); }

.ptodo-storage-actions { display: flex; align-items: center; gap: 10px; flex: none; }

.ptodo-storage-path { padding: 4px 8px; border-radius: 6px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 1.4; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.ptodo-storage-picker { display: flex; align-items: center; gap: 8px; }

.ptodo-storage-picker .ptodo-input { flex: 1 1 auto; min-width: 0; }

.ptodo-storage-picker .ptodo-btn { flex: none; height: 32px; padding: 0 10px; white-space: nowrap; }

.ptodo-storage-hint { font-size: 11px; line-height: 1.5; color: var(--dsw-alias-label-tertiary); }

.ptodo-dialog { margin: auto; width: min(420px, calc(100vw - 48px)); max-height: calc(100vh - 48px); overflow-y: auto; box-sizing: border-box; padding: 18px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-family: var(--dsw-font-family); box-shadow: var(--dsw-shadow-lv3); }

.ptodo-dialog::backdrop { background: var(--dsw-alias-bg-mask-1); }

.ptodo-dialog-title { margin: 0 0 12px; font-size: 16px; font-weight: 700; }

.ptodo-dialog-form { display: flex; flex-direction: column; gap: 12px; }

.ptodo-field { display: flex; flex-direction: column; gap: 6px; }

.ptodo-field-label { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 600; color: var(--dsw-alias-label-secondary); }

.ptodo-dialog .ptodo-input { flex: none; width: 100%; min-width: 0; box-sizing: border-box; }

.ptodo-textarea { min-height: 64px; resize: vertical; }

.ptodo-tag-options { display: flex; flex-wrap: wrap; gap: 6px; }

.ptodo-tag-option { padding: 4px 10px; border: 1px solid color-mix(in srgb, var(--ptodo-tag-color, var(--dsw-alias-border-l2)) 45%, transparent); border-radius: 6px; background: color-mix(in srgb, var(--ptodo-tag-color, var(--dsw-alias-interactive-bg-hover)) 7%, transparent); color: color-mix(in srgb, var(--ptodo-tag-color, var(--dsw-alias-label-secondary)) 70%, var(--dsw-alias-label-primary)); font-family: inherit; font-size: 12px; cursor: pointer; }

.ptodo-tag-option:hover { border-color: var(--ptodo-tag-color, var(--dsw-alias-state-business-primary)); }

.ptodo-tag-option[data-active='true'] { border-color: var(--ptodo-tag-color, var(--dsw-alias-state-business-primary)); background: color-mix(in srgb, var(--ptodo-tag-color, var(--dsw-alias-state-business-primary)) 18%, transparent); color: color-mix(in srgb, var(--ptodo-tag-color, var(--dsw-alias-state-business-primary)) 70%, var(--dsw-alias-label-primary)); }

.ptodo-dialog-error { font-size: 12px; line-height: 1.4; color: var(--dsw-alias-state-error-primary); }

.ptodo-dialog-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 2px; }

.ptodo-dialog-actions .ptodo-btn { height: 30px; padding: 0 14px; }

/* --- 0.7.0 标签删除 / 提醒时间选项 / 无声音系统通知 --------------------------- */
.ptodo-settings-hint { font-size: 11px; line-height: 1.4; color: var(--dsw-alias-label-tertiary); }

.ptodo-settings-error { font-size: 11.5px; line-height: 1.4; color: var(--dsw-alias-state-error-primary); }

.ptodo-tag-remove { display: inline-flex; align-items: center; justify-content: center; width: 14px; height: 14px; margin-left: 4px; padding: 0; border: none; border-radius: 50%; background: transparent; color: inherit; font: inherit; font-size: 12px; line-height: 1; opacity: .65; cursor: pointer; }

.ptodo-tag-remove:hover { opacity: 1; background: color-mix(in srgb, var(--dsw-alias-label-secondary) 18%, transparent); }

.ptodo-reminder-chip { display: inline-flex; align-items: center; align-self: flex-start; padding: 1px 8px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-business-primary) 40%, transparent); border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 12%, transparent); color: var(--dsw-alias-label-primary); font-size: 11px; line-height: 1.5; }

.ptodo-dialog .ptodo-select { width: 100%; min-width: 0; box-sizing: border-box; }

.ptodo-reminder-input-row { display: flex; align-items: center; gap: 8px; }

.ptodo-reminder-input-row .ptodo-input { flex: 1 1 auto; min-width: 0; }

.ptodo-reminder-input-row .ptodo-select { flex: none; width: 96px; }

/* --- 0.7.2 待办详情弹窗 ------------------------------------------------- */
.ptodo-detail-actions { flex-wrap: wrap; }

.ptodo-detail-value { font-size: 12.5px; line-height: 1.5; color: var(--dsw-alias-label-primary); }

.ptodo-detail-hint { font-size: 11px; line-height: 1.5; color: var(--dsw-alias-label-tertiary); }

.ptodo-detail-snooze { display: flex; flex-wrap: wrap; gap: 6px; }

.ptodo-detail-snooze .ptodo-btn { height: 28px; padding: 0 10px; }

/* --- 0.8.0 待办附件 / 系统通知测试 -------------------------------------- */
.ptodo-settings-note { font-size: 11.5px; line-height: 1.4; color: var(--dsw-alias-label-tertiary); }

.ptodo-attachment-hint { font-size: 11px; line-height: 1.5; color: var(--dsw-alias-label-tertiary); }

.ptodo-attachment-list { display: flex; flex-direction: column; gap: 6px; max-height: 180px; overflow-y: auto; }

.ptodo-attachment-item { display: flex; align-items: center; gap: 8px; min-width: 0; padding: 4px 6px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-2); }

.ptodo-attachment-link { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 0; color: inherit; text-decoration: none; }

.ptodo-attachment-link:hover .ptodo-attachment-name { text-decoration: underline; }

.ptodo-attachment-thumb { flex: none; width: 36px; height: 36px; object-fit: cover; border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px; background: var(--dsw-alias-bg-base); }

.ptodo-attachment-file-icon { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 36px; height: 36px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px; background: var(--dsw-alias-bg-base); font-size: 18px; }

.ptodo-attachment-meta { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }

.ptodo-attachment-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; line-height: 1.35; color: var(--dsw-alias-label-primary); }

.ptodo-attachment-size { font-size: 11px; line-height: 1.3; color: var(--dsw-alias-label-tertiary); }

.ptodo-attachment-remove { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 20px; height: 20px; padding: 0; border: none; border-radius: 50%; background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 14px; line-height: 1; opacity: .7; cursor: pointer; }

.ptodo-attachment-remove:hover { opacity: 1; background: color-mix(in srgb, var(--dsw-alias-label-secondary) 18%, transparent); }

.ptodo-attachment-actions { display: flex; align-items: center; gap: 8px; }

.ptodo-attachment-actions .ptodo-btn { height: 30px; padding: 0 10px; border: 1px solid var(--dsw-alias-border-l2); }

/* --- 附件图片应用内预览 --------------------------------------------------- */
.ptodo-attachment-open { padding: 0; border: none; background: transparent; font: inherit; text-align: left; cursor: zoom-in; }

.ptodo-dialog:has(.ptodo-image-preview) { width: min(760px, calc(100vw - 32px)); }

.ptodo-image-preview { display: flex; align-items: center; justify-content: center; min-height: 180px; max-height: 70vh; overflow: auto; }

.ptodo-image-preview img { display: block; max-width: 100%; max-height: 70vh; object-fit: contain; border-radius: 8px; }

.ptodo-image-preview-error { padding: 24px 8px; font-size: 12px; color: var(--dsw-alias-label-tertiary); text-align: center; }

/* --- 0.8.4 UI 排版整理：线性图标 / 设置行 / 弹窗标题 / 卡片操作 ------------------ */
.ptodo-dialog { width: min(460px, calc(100vw - 48px)); padding: 20px; }

.ptodo-dialog-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }

.ptodo-dialog-head .ptodo-dialog-title { flex: 1; min-width: 0; margin: 0; }

.ptodo-dialog-close { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 28px; height: 28px; padding: 0; border: none; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-tertiary); cursor: pointer; }

.ptodo-dialog-close:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-interactive-bg-hover); }

.ptodo-dialog-close:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: 2px; }

.ptodo-dialog-form { gap: 14px; }

.ptodo-field-label > svg { flex: none; color: var(--dsw-alias-label-tertiary); }

.ptodo-setting-row { display: flex; flex-direction: column; gap: 6px; padding: 0 0 10px; border-bottom: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1) 70%, transparent); }

.ptodo-setting-row:last-child { padding-bottom: 0; border-bottom: none; }

.ptodo-setting-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }

.ptodo-setting-name { display: inline-flex; align-items: center; gap: 8px; min-width: 0; font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-secondary); }

.ptodo-setting-name > svg { flex: none; width: 16px; height: 16px; color: var(--dsw-alias-label-tertiary); }

.ptodo-setting-actions { display: flex; align-items: center; gap: 10px; flex: none; }

.ptodo-setting-value { display: flex; align-items: center; gap: 6px; padding-left: 24px; font-size: 11.5px; line-height: 1.4; color: var(--dsw-alias-label-tertiary); }

.ptodo-status-dot { flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--dsw-alias-label-tertiary); }

.ptodo-status-dot[data-on='true'] { background: var(--dsw-alias-state-success-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-success-primary) 16%, transparent); }

.ptodo-link-btn { display: inline-flex; align-items: center; gap: 4px; padding: 2px; border: none; border-radius: 4px; background: transparent; color: var(--dsw-alias-state-business-primary); font-family: inherit; font-size: 12px; font-weight: 600; line-height: 1.4; white-space: nowrap; cursor: pointer; }

.ptodo-link-btn:hover { opacity: .8; }

.ptodo-link-btn[disabled] { opacity: .5; cursor: default; }

.ptodo-link-btn:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: 2px; }

.ptodo-setting-row .ptodo-settings-note, .ptodo-setting-row .ptodo-settings-error { padding-left: 20px; }

.ptodo-empty svg { color: var(--dsw-alias-label-tertiary); opacity: .55; }

@media (prefers-reduced-motion: reduce){
  .ptodo-toast { animation: none; }
  .ptodo-toast[data-style='danger'] { animation: none; }
  .ptodo-dock[data-collapsed='true'][data-overdue='true'] { animation: none; }
}
`;
		/** 注入样式（幂等）。 */
		function injectStyles() {
			document.querySelectorAll("style[data-dsh-personal-todo-css]").forEach((el) => el.remove());
			const style = document.createElement("style");
			style.dataset.dshPersonalTodoCss = "";
			style.textContent = TODO_CSS;
			document.head.appendChild(style);
		}
		//#endregion
		//#region src/client/ReminderLayer.tsx
		/**
		* 提醒层：挂在外壳 `shell.overlay` 座位上的浮层，渲染完成确认弹窗，并通过
		* SSE 实时订阅 host 状态变化；到点的提醒始终用系统原生通知（无声音），
		* 不再显示页面内提醒 toast。
		* @module dsh-personal-todo/client/ReminderLayer
		*/
		function ConfirmDialog() {
			const { confirming } = (0, react.useSyncExternalStore)(todoStore.subscribe, todoStore.getSnapshot);
			if (confirming === null) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "ptodo-modal-backdrop",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "ptodo-modal",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
							className: "ptodo-modal-title",
							children: t("确认完成")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "ptodo-modal-message",
							children: tp("确定完成「{title}」吗？", { title: confirming.todo.title })
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "ptodo-modal-footer",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ptodo-btn",
								onClick: () => todoStore.cancelConfirm(),
								children: t("取消")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ptodo-btn primary",
								onClick: () => void todoStore.confirmComplete(),
								children: t("确认完成")
							})]
						})
					]
				})
			});
		}
		function ReminderLayer() {
			useT();
			const { data, freshReminders } = (0, react.useSyncExternalStore)(todoStore.subscribe, todoStore.getSnapshot);
			const hostControlled = data?.hostNotifications === true;
			const handled = (0, react.useRef)(/* @__PURE__ */ new Set());
			(0, react.useEffect)(() => {
				if (hostControlled) {
					if (freshReminders.length > 0) todoStore.clearFreshReminders(freshReminders.map((reminder) => reminder.id));
					return;
				}
				const fresh = freshReminders.filter((reminder) => !handled.current.has(reminder.id));
				if (fresh.length === 0) return;
				const canNotify = typeof Notification !== "undefined" && Notification.permission === "granted";
				for (const reminder of fresh) {
					handled.current.add(reminder.id);
					if (!canNotify) continue;
					const meta = STYLE_META[reminder.style];
					try {
						const notice = new Notification(tp("{style}：{title}", {
							style: `${meta.icon} ${t(meta.label)}`,
							title: reminder.title
						}), {
							body: t("点击回到 DSH 查看待办"),
							tag: `dsh-personal-todo-${reminder.id}`,
							silent: true
						});
						notice.onclick = () => {
							window.focus();
							notice.close();
						};
					} catch {}
				}
				todoStore.clearFreshReminders(fresh.map((reminder) => reminder.id));
			}, [freshReminders, hostControlled]);
			(0, react.useEffect)(() => {
				const es = new EventSource("/api/personal-todo/events");
				es.onmessage = (event) => {
					try {
						const message = JSON.parse(event.data);
						if (message.type === "state" && message.state !== void 0) todoStore.applyState(message.state);
					} catch {}
				};
				const onVisibility = () => {
					if (document.visibilityState === "visible") todoStore.refresh();
				};
				document.addEventListener("visibilitychange", onVisibility);
				return () => {
					es.close();
					document.removeEventListener("visibilitychange", onVisibility);
				};
			}, []);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfirmDialog, {});
		}
		//#endregion
		//#region src/client/icons.tsx
		function IconBase(props) {
			const size = props.size ?? 16;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				width: size,
				height: size,
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: props.strokeWidth ?? 1.7,
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				focusable: "false",
				className: props.className,
				children: props.children
			});
		}
		/** 个人待办 / 清单 */
		function ClipboardIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(IconBase, {
				...props,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: "5",
						y: "4",
						width: "14",
						height: "17",
						rx: "2.2"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M9 4.2h6a1.4 1.4 0 0 1 0 2.8H9A1.4 1.4 0 0 1 9 4.2Z" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8.5 11h7" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8.5 14.5h7" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8.5 18h4.5" })
				]
			});
		}
		/** 设置 */
		function SettingsIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(IconBase, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "12",
					r: "3"
				})]
			});
		}
		/** 标签 */
		function TagIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(IconBase, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2.8 12.8V2.8h10l7.8 7.8a2 2 0 0 1 0 2.8Z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "7.5",
					cy: "7.5",
					r: "1.2"
				})]
			});
		}
		/** 提醒时间 */
		function ClockIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(IconBase, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "12",
					r: "9"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 7v5l3 2" })]
			});
		}
		/** 系统通知 */
		function BellIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(IconBase, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M10.3 21a2 2 0 0 0 3.4 0" })]
			});
		}
		/** 存储位置 */
		function FolderIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" })
			});
		}
		/** 添加 */
		function PlusIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 5v14M5 12h14" })
			});
		}
		/** 选择 / 附加文件 */
		function PaperclipIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m21.4 11.1-9.19 9.19a6 6 0 0 1-8.49-8.49l9.2-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" })
			});
		}
		/** 普通文件 */
		function FileIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(IconBase, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M14 2v6h6" })]
			});
		}
		/** 收起 / 下拉 */
		function ChevronDownIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m6 9 6 6 6-6" })
			});
		}
		/** 展开 / 详情 */
		function ChevronRightIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m9 6 6 6-6 6" })
			});
		}
		/** 关闭 */
		function CloseIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M6 6l12 12M18 6 6 18" })
			});
		}
		//#endregion
		//#region src/types.ts
		/** 单个附件上限：20 MB。 */
		const MAX_ATTACHMENT_BYTES = 20971520;
		/** 可以直接 inline 显示在 <img> 里的安全图片类型（不含 SVG，避免同源脚本）。 */
		function isInlineImageMime(mime) {
			const value = mime.trim().toLowerCase();
			return value === "image/png" || value === "image/jpeg" || value === "image/gif" || value === "image/webp" || value === "image/bmp" || value === "image/avif";
		}
		/** 待办标签的默认选项。 */
		const DEFAULT_TODO_TAGS = ["邮件", "日常事务"];
		/** 新增代办时可选提醒时间的默认选项（分钟）：1/2/3 小时后。 */
		const DEFAULT_REMINDER_OPTIONS = [
			60,
			120,
			180
		];
		const DEFAULT_TODO_SETTINGS = {
			soundByStyle: {
				info: true,
				success: true,
				warning: true,
				danger: true
			},
			snoozeMinutes: [
				5,
				15,
				60
			],
			sound: {
				inPage: true,
				volume: .7,
				dangerRepeat: 3
			},
			dock: {
				enabled: true,
				showNext: true
			},
			tags: [...DEFAULT_TODO_TAGS],
			reminderOptions: [...DEFAULT_REMINDER_OPTIONS]
		};
		//#endregion
		//#region src/client/TodoPanel.tsx
		/**
		* Todo 面板：固定标题 ToDoList + 可滚动的待办内容；标签管理（可删除）；
		* 添加代办弹窗（标题 / 标签 / 提醒时间 / 备注）；设置里管理标签、提醒时间、
		* 系统通知与存储位置。
		* @module dsh-personal-todo/client/TodoPanel
		*/
		const TAG_TONE_COUNT = 8;
		/** 标签按在设置列表里的顺序固定分色；不在列表里的旧标签按名称散列。 */
		function tagTone(tag, tags) {
			const index = tags.indexOf(tag);
			if (index >= 0) return index % TAG_TONE_COUNT;
			let hash = 0;
			for (let i = 0; i < tag.length; i += 1) hash = hash * 31 + tag.charCodeAt(i) >>> 0;
			return hash % TAG_TONE_COUNT;
		}
		function tagToneClass(tag, tags) {
			return `ptodo-tag-tone-${tagTone(tag, tags)}`;
		}
		/** 把分钟数渲染成「1 小时后 / 30 分钟后 / 2 天后」。 */
		function reminderOptionLabel(minutes) {
			if (minutes >= 1440 && minutes % 1440 === 0) return tp("{n} 天后", { n: minutes / 1440 });
			if (minutes >= 60 && minutes % 60 === 0) return tp("{n} 小时后", { n: minutes / 60 });
			return tp("{n} 分钟后", { n: minutes });
		}
		/** 把时间显示成「今天 HH:mm」或「M月D日 HH:mm」。 */
		function formatDateTime(ms) {
			const date = new Date(ms);
			const pad = (value) => String(value).padStart(2, "0");
			const clock = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
			const now = /* @__PURE__ */ new Date();
			if (date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate()) return tp("今天 {clock}", { clock });
			return tp("{month}月{day}日 {clock}", {
				month: date.getMonth() + 1,
				day: date.getDate(),
				clock
			});
		}
		const MAX_ATTACHMENT_MB = Math.round(MAX_ATTACHMENT_BYTES / 1024 / 1024);
		function formatBytes(bytes) {
			if (bytes < 1024) return `${bytes} B`;
			if (bytes < 1048576) return `${(bytes / 1024).toFixed(bytes < 10240 ? 1 : 0)} KB`;
			return `${(bytes / 1048576).toFixed(1)} MB`;
		}
		let pendingSequence = 0;
		function pastedFileName(file, index) {
			if (file.name !== "") return file.name;
			const subtype = file.type.startsWith("image/") ? file.type.split("/")[1]?.replace("jpeg", "jpg") || "png" : "bin";
			return `粘贴文件-${Date.now()}-${index}.${subtype}`;
		}
		/** 校验待添加文件：空文件、单文件 20MB、每条待办最多 20 个。返回被接受的 File 与最后一条错误。 */
		function validateAttachmentFiles(files, currentCount) {
			const accepted = [];
			let error = "";
			for (let index = 0; index < files.length; index += 1) {
				const raw = files[index];
				const file = raw.name === "" ? new File([raw], pastedFileName(raw, index), {
					type: raw.type === "" ? "application/octet-stream" : raw.type,
					lastModified: Date.now()
				}) : raw;
				if (file.size <= 0) {
					error = tp("「{name}」是空文件", { name: file.name });
					continue;
				}
				if (file.size > 20971520) {
					error = tp("「{name}」超过 {size}MB，不能添加", {
						name: file.name,
						size: MAX_ATTACHMENT_MB
					});
					continue;
				}
				if (currentCount + accepted.length >= 20) {
					error = tp("最多附加 {count} 个文件", { count: 20 });
					break;
				}
				accepted.push(file);
			}
			return {
				accepted,
				error
			};
		}
		function AttachmentSection(props) {
			const inputRef = (0, react.useRef)(null);
			const pick = () => {
				if (!props.disabled) inputRef.current?.click();
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "ptodo-field ptodo-attachment-field",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: "ptodo-field-label",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PaperclipIcon, { size: 14 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("文件") })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "ptodo-attachment-hint",
						children: props.hint
					}),
					props.items.length === 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "ptodo-attachment-list",
						children: props.items.map((item) => {
							const preview = item.previewUrl === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "ptodo-attachment-file-icon",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FileIcon, { size: 18 })
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
								className: "ptodo-attachment-thumb",
								src: item.previewUrl,
								alt: ""
							});
							const meta = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "ptodo-attachment-meta",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "ptodo-attachment-name",
									title: item.name,
									children: item.name
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "ptodo-attachment-size",
									children: formatBytes(item.size)
								})]
							});
							const content = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [preview, meta] });
							return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "ptodo-attachment-item",
								children: [item.isImage && item.onPreview !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ptodo-attachment-link ptodo-attachment-open",
									title: item.name,
									onClick: item.onPreview,
									children: content
								}) : item.href === void 0 ? content : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
									className: "ptodo-attachment-link",
									href: item.href,
									download: item.name,
									title: item.name,
									children: content
								}), item.onRemove === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ptodo-attachment-remove",
									title: t("删除"),
									disabled: props.disabled || item.removing === true,
									onClick: item.onRemove,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CloseIcon, { size: 12 })
								})]
							}, item.key);
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "ptodo-attachment-actions",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "ptodo-btn",
							disabled: props.disabled,
							onClick: pick,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PaperclipIcon, { size: 14 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("选择文件…") })]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							ref: inputRef,
							type: "file",
							multiple: true,
							hidden: true,
							onChange: (event) => {
								const files = Array.from(event.target.files ?? []);
								event.currentTarget.value = "";
								if (files.length > 0) props.onFiles(files);
							}
						})]
					})
				]
			});
		}
		/** 顶层模态框：用原生 dialog.showModal，保证在右侧栏的层叠上下文里也不被裁切。 */
		function Modal(props) {
			const dialogRef = (0, react.useRef)(null);
			(0, react.useEffect)(() => {
				const dialog = dialogRef.current;
				if (dialog === null) return void 0;
				if (typeof dialog.showModal === "function") {
					if (!dialog.open) dialog.showModal();
				} else dialog.setAttribute("open", "");
				return () => {
					if (dialog.open && typeof dialog.close === "function") dialog.close();
				};
			}, []);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("dialog", {
				ref: dialogRef,
				className: "ptodo-dialog",
				"aria-label": props.title,
				onCancel: (event) => {
					event.preventDefault();
					props.onClose();
				},
				onClick: (event) => {
					if (event.target === event.currentTarget) props.onClose();
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "ptodo-dialog-head",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "ptodo-dialog-title",
						children: props.title
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "ptodo-dialog-close",
						"aria-label": t("关闭"),
						title: t("关闭"),
						onClick: props.onClose,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CloseIcon, { size: 16 })
					})]
				}), props.children]
			});
		}
		/** 应用内大图预览：不打开新标签页，关闭后回到当前页面。 */
		function ImagePreviewDialog(props) {
			const [failed, setFailed] = (0, react.useState)(false);
			(0, react.useEffect)(() => {
				setFailed(false);
			}, [props.src]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Modal, {
				title: props.name,
				onClose: props.onClose,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "ptodo-image-preview",
					children: failed ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "ptodo-image-preview-error",
						children: t("图片加载失败")
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
						src: props.src,
						alt: props.name,
						onError: () => setFailed(true)
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "ptodo-dialog-actions",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "ptodo-btn",
						onClick: props.onClose,
						children: t("关闭")
					})
				})]
			});
		}
		function AddTodoDialog(props) {
			const [title, setTitle] = (0, react.useState)("");
			const [note, setNote] = (0, react.useState)("");
			const [tag, setTag] = (0, react.useState)("");
			const [remindMinutes, setRemindMinutes] = (0, react.useState)("");
			const [pendingFiles, setPendingFiles] = (0, react.useState)([]);
			const [createdTodo, setCreatedTodo] = (0, react.useState)(null);
			const [busy, setBusy] = (0, react.useState)(false);
			const [error, setError] = (0, react.useState)("");
			const pendingRef = (0, react.useRef)([]);
			(0, react.useEffect)(() => {
				pendingRef.current = pendingFiles;
			}, [pendingFiles]);
			(0, react.useEffect)(() => () => {
				for (const item of pendingRef.current) if (item.previewUrl !== void 0) URL.revokeObjectURL(item.previewUrl);
			}, []);
			const close = () => {
				if (!busy) props.onClose();
			};
			const addFiles = (files) => {
				if (busy || files.length === 0) return;
				const { accepted, error: nextError } = validateAttachmentFiles(files, pendingFiles.length);
				if (accepted.length > 0) {
					const added = accepted.map((file) => ({
						key: `pending-${Date.now()}-${pendingSequence++}`,
						file,
						previewUrl: isInlineImageMime(file.type) ? URL.createObjectURL(file) : void 0
					}));
					setPendingFiles((prev) => [...prev, ...added]);
				}
				setError(nextError);
			};
			const removePending = (key) => {
				setPendingFiles((prev) => {
					const target = prev.find((item) => item.key === key);
					if (target?.previewUrl !== void 0) URL.revokeObjectURL(target.previewUrl);
					return prev.filter((item) => item.key !== key);
				});
			};
			const handlePaste = (event) => {
				const files = Array.from(event.clipboardData?.files ?? []);
				if (files.length === 0) return;
				event.preventDefault();
				addFiles(files);
			};
			const submit = async (event) => {
				event?.preventDefault();
				if (busy) return;
				if (createdTodo === null) {
					if (title.trim() === "") return;
					const delay = remindMinutes === "" ? void 0 : Number(remindMinutes);
					if (delay !== void 0 && (!Number.isFinite(delay) || delay <= 0)) return;
					if (!props.hostNotifications && delay !== void 0 && typeof Notification !== "undefined" && Notification.permission === "default") Notification.requestPermission().catch(() => {});
				}
				setBusy(true);
				setError("");
				let todo = createdTodo;
				try {
					if (todo === null) {
						const delay = remindMinutes === "" ? void 0 : Number(remindMinutes);
						todo = await todoStore.addTodo({
							title: title.trim(),
							note: note.trim(),
							...tag === "" ? {} : { tag },
							...delay === void 0 ? {} : { dueAt: Date.now() + delay * 6e4 },
							reminderStyle: "info",
							confirmOnComplete: false
						});
						setCreatedTodo(todo);
					}
					for (const pending of pendingFiles) {
						await todoStore.uploadAttachment(todo.id, pending.file, pending.file.name);
						setPendingFiles((prev) => prev.filter((item) => item.key !== pending.key));
						if (pending.previewUrl !== void 0) URL.revokeObjectURL(pending.previewUrl);
					}
					props.onClose();
				} catch (caught) {
					const message = caught instanceof Error ? caught.message : String(caught);
					setError(todo === null ? tp("保存失败：{error}", { error: message }) : tp("待办已创建，但附件上传失败：{error}", { error: message }));
				} finally {
					setBusy(false);
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Modal, {
				title: t("添加代办"),
				onClose: close,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
					className: "ptodo-dialog-form",
					onPaste: handlePaste,
					onSubmit: (event) => {
						submit(event);
					},
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
							className: "ptodo-field",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "ptodo-field-label",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ClipboardIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("代办标题") })]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								className: "ptodo-input",
								autoFocus: true,
								value: title,
								onChange: (event) => setTitle(event.target.value),
								placeholder: t("要做什么？")
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "ptodo-field",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "ptodo-field-label",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(TagIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("标签") })]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "ptodo-tag-options",
								children: props.tags.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: `ptodo-tag-option ${tagToneClass(item, props.tags)}`,
									"data-active": tag === item ? "true" : void 0,
									onClick: () => setTag(tag === item ? "" : item),
									children: item
								}, item))
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
							className: "ptodo-field",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "ptodo-field-label",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ClockIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("提醒时间") })]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
								className: "ptodo-select ptodo-reminder-select",
								value: remindMinutes,
								onChange: (event) => setRemindMinutes(event.target.value),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
									value: "",
									children: t("不提醒")
								}), props.reminderOptions.map((minutes) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
									value: String(minutes),
									children: reminderOptionLabel(minutes)
								}, minutes))]
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
							className: "ptodo-field",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "ptodo-field-label",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(FileIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("备注") })]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
								className: "ptodo-input ptodo-textarea",
								value: note,
								rows: 3,
								onChange: (event) => setNote(event.target.value)
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(AttachmentSection, {
							items: pendingFiles.map((pending) => ({
								key: pending.key,
								name: pending.file.name,
								size: pending.file.size,
								isImage: isInlineImageMime(pending.file.type),
								previewUrl: pending.previewUrl,
								removing: busy,
								onRemove: () => removePending(pending.key)
							})),
							hint: tp("可直接粘贴图片，或选择文件；文件会复制到存储位置，完成待办时一并删除。单个 ≤ {size}MB，最多 {count} 个。", {
								size: MAX_ATTACHMENT_MB,
								count: 20
							}),
							disabled: busy,
							onFiles: addFiles
						}),
						error === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "ptodo-dialog-error",
							children: error
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "ptodo-dialog-actions",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ptodo-btn",
								onClick: close,
								disabled: busy,
								children: t("取消")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "submit",
								className: "ptodo-btn primary",
								disabled: busy || title.trim() === "",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PlusIcon, { size: 14 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("添加") })]
							})]
						})
					]
				})
			});
		}
		function AddTagDialog(props) {
			const [name, setName] = (0, react.useState)("");
			const [busy, setBusy] = (0, react.useState)(false);
			const [error, setError] = (0, react.useState)("");
			const submit = async (event) => {
				event?.preventDefault();
				const clean = name.trim();
				if (clean === "" || busy) return;
				if (clean.length > 40) {
					setError(t("标签过长（最多 40 个字）"));
					return;
				}
				if (props.tags.includes(clean)) {
					setError(t("标签已存在"));
					return;
				}
				setBusy(true);
				setError("");
				try {
					await todoStore.setTags([...props.tags, clean]);
					props.onClose();
				} catch (caught) {
					setError(tp("保存失败：{error}", { error: caught instanceof Error ? caught.message : String(caught) }));
				} finally {
					setBusy(false);
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Modal, {
				title: t("添加标签"),
				onClose: props.onClose,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
					className: "ptodo-dialog-form",
					onSubmit: (event) => {
						submit(event);
					},
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
							className: "ptodo-field",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "ptodo-field-label",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(TagIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("标签名称") })]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								className: "ptodo-input",
								autoFocus: true,
								value: name,
								onChange: (event) => setName(event.target.value),
								placeholder: t("标签名称")
							})]
						}),
						error === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "ptodo-dialog-error",
							children: error
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "ptodo-dialog-actions",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ptodo-btn",
								onClick: props.onClose,
								children: t("取消")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "submit",
								className: "ptodo-btn primary",
								disabled: busy || name.trim() === "",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PlusIcon, { size: 14 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("添加") })]
							})]
						})
					]
				})
			});
		}
		function AddReminderDialog(props) {
			const [amount, setAmount] = (0, react.useState)("");
			const [unit, setUnit] = (0, react.useState)("hour");
			const [busy, setBusy] = (0, react.useState)(false);
			const [error, setError] = (0, react.useState)("");
			const submit = async (event) => {
				event?.preventDefault();
				const text = amount.trim();
				if (text === "" || busy) return;
				const value = Number(text);
				if (!Number.isInteger(value) || value <= 0) {
					setError(t("请输入大于 0 的整数"));
					return;
				}
				const minutes = value * (unit === "day" ? 1440 : unit === "hour" ? 60 : 1);
				if (minutes > 525600) {
					setError(t("提醒时间太长（最多 365 天）"));
					return;
				}
				if (props.options.includes(minutes)) {
					setError(t("该提醒时间已存在"));
					return;
				}
				if (props.options.length >= 30) {
					setError(tp("最多添加 {count} 个提醒时间", { count: 30 }));
					return;
				}
				setBusy(true);
				setError("");
				try {
					await todoStore.setReminderOptions([...props.options, minutes]);
					props.onClose();
				} catch (caught) {
					setError(tp("保存失败：{error}", { error: caught instanceof Error ? caught.message : String(caught) }));
				} finally {
					setBusy(false);
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Modal, {
				title: t("添加提醒时间"),
				onClose: props.onClose,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
					className: "ptodo-dialog-form",
					onSubmit: (event) => {
						submit(event);
					},
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "ptodo-field",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: "ptodo-field-label",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ClockIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("提醒时间") })]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "ptodo-reminder-input-row",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										className: "ptodo-input",
										type: "number",
										min: 1,
										step: 1,
										inputMode: "numeric",
										autoFocus: true,
										value: amount,
										onChange: (event) => setAmount(event.target.value),
										placeholder: t("数量")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
										className: "ptodo-select",
										value: unit,
										onChange: (event) => setUnit(event.target.value),
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: "minute",
												children: t("分钟")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: "hour",
												children: t("小时")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: "day",
												children: t("天")
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "ptodo-storage-hint",
									children: t("到点后会先弹提醒，之后每小时重复一次，直到完成。")
								})
							]
						}),
						error === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "ptodo-dialog-error",
							children: error
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "ptodo-dialog-actions",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ptodo-btn",
								onClick: props.onClose,
								children: t("取消")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "submit",
								className: "ptodo-btn primary",
								disabled: busy || amount.trim() === "",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PlusIcon, { size: 14 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("添加") })]
							})]
						})
					]
				})
			});
		}
		/** 待办详情弹窗：查看并修改标题 / 标签 / 备注；展示提醒状态，正在提醒时可稍后。 */
		function TodoDetailDialog(props) {
			const [title, setTitle] = (0, react.useState)(props.todo.title);
			const [note, setNote] = (0, react.useState)(props.todo.note);
			const [tag, setTag] = (0, react.useState)(props.todo.tag ?? "");
			const [busy, setBusy] = (0, react.useState)(false);
			const [error, setError] = (0, react.useState)("");
			const tagChoices = tag !== "" && !props.tags.includes(tag) ? [...props.tags, tag] : props.tags;
			const attachments = props.todo.attachments ?? [];
			const [imagePreview, setImagePreview] = (0, react.useState)(null);
			const attachmentItems = attachments.map((attachment) => {
				const image = isInlineImageMime(attachment.mime);
				const url = todoApi.attachmentUrl(props.todo.id, attachment.id);
				return {
					key: attachment.id,
					name: attachment.name,
					size: attachment.size,
					isImage: image,
					previewUrl: image ? url : void 0,
					href: url,
					removing: busy,
					onRemove: () => {
						removeAttachment(attachment.id);
					},
					onPreview: image ? () => setImagePreview({
						src: url,
						name: attachment.name
					}) : void 0
				};
			});
			const close = () => {
				if (!busy) props.onClose();
			};
			const addFiles = async (files) => {
				if (busy || files.length === 0) return;
				const { accepted, error: nextError } = validateAttachmentFiles(files, attachments.length);
				setError(nextError);
				if (accepted.length === 0) return;
				setBusy(true);
				try {
					for (const file of accepted) await todoStore.uploadAttachment(props.todo.id, file, file.name);
				} catch (caught) {
					setError(tp("附件上传失败：{error}", { error: caught instanceof Error ? caught.message : String(caught) }));
				} finally {
					setBusy(false);
				}
			};
			const removeAttachment = async (attachmentId) => {
				if (busy) return;
				setBusy(true);
				setError("");
				try {
					await todoStore.removeAttachment(props.todo.id, attachmentId);
				} catch (caught) {
					setError(tp("附件移除失败：{error}", { error: caught instanceof Error ? caught.message : String(caught) }));
				} finally {
					setBusy(false);
				}
			};
			const handlePaste = (event) => {
				const files = Array.from(event.clipboardData?.files ?? []);
				if (files.length === 0) return;
				event.preventDefault();
				addFiles(files);
			};
			const save = async (event) => {
				event.preventDefault();
				const trimmed = title.trim();
				if (trimmed === "" || busy) return;
				setBusy(true);
				setError("");
				try {
					await todoStore.updateTodo(props.todo.id, {
						title: trimmed,
						note: note.trim(),
						tag: tag === "" ? null : tag
					});
					props.onClose();
				} catch (caught) {
					setError(tp("保存失败：{error}", { error: caught instanceof Error ? caught.message : String(caught) }));
					setBusy(false);
				}
			};
			const remove = async () => {
				if (busy) return;
				setBusy(true);
				setError("");
				try {
					await todoStore.removeTodo(props.todo.id);
					props.onClose();
				} catch (caught) {
					setError(tp("保存失败：{error}", { error: caught instanceof Error ? caught.message : String(caught) }));
					setBusy(false);
				}
			};
			const complete = () => {
				if (busy) return;
				props.onClose();
				todoStore.completeTodo(props.todo);
			};
			const snooze = async (minutes) => {
				if (busy || props.activeReminder === void 0) return;
				setBusy(true);
				setError("");
				try {
					await todoStore.snooze(props.activeReminder, minutes);
					props.onClose();
				} catch (caught) {
					setError(tp("保存失败：{error}", { error: caught instanceof Error ? caught.message : String(caught) }));
					setBusy(false);
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Modal, {
				title: t("待办详情"),
				onClose: close,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
					className: "ptodo-dialog-form",
					onPaste: handlePaste,
					onSubmit: (event) => {
						save(event);
					},
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
							className: "ptodo-field",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "ptodo-field-label",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ClipboardIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("代办标题") })]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								className: "ptodo-input",
								autoFocus: true,
								value: title,
								onChange: (event) => setTitle(event.target.value),
								placeholder: t("要做什么？")
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "ptodo-field",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "ptodo-field-label",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(TagIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("标签") })]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "ptodo-tag-options",
								children: tagChoices.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: `ptodo-tag-option ${tagToneClass(item, props.tags)}`,
									"data-active": tag === item ? "true" : void 0,
									onClick: () => setTag(tag === item ? "" : item),
									children: item
								}, item))
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "ptodo-field",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: "ptodo-field-label",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ClockIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("提醒时间") })]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "ptodo-detail-value",
									children: props.todo.dueAt === void 0 ? t("不提醒") : formatDateTime(props.todo.dueAt)
								}),
								props.todo.dueAt === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "ptodo-detail-hint",
									children: t("到点后用系统通知提醒，之后每小时重复，直到完成。")
								}),
								props.todo.repeatAt === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "ptodo-detail-hint",
									children: tp("下次重复：{time}", { time: formatDateTime(props.todo.repeatAt) })
								})
							]
						}),
						props.activeReminder !== void 0 && props.snoozeMinutes.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "ptodo-field",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "ptodo-field-label",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ClockIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("稍后提醒") })]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "ptodo-detail-snooze",
								children: props.snoozeMinutes.map((minutes) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ptodo-btn",
									disabled: busy,
									onClick: () => {
										snooze(minutes);
									},
									children: tp("稍后 {minutes} 分钟", { minutes })
								}, minutes))
							})]
						}) : null,
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
							className: "ptodo-field",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "ptodo-field-label",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(FileIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("备注") })]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
								className: "ptodo-input ptodo-textarea",
								rows: 4,
								value: note,
								onChange: (event) => setNote(event.target.value),
								placeholder: t("备注（可选）")
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(AttachmentSection, {
							items: attachmentItems,
							hint: tp("可直接粘贴图片，或选择文件；文件会复制到存储位置，完成待办时一并删除。单个 ≤ {size}MB，最多 {count} 个。添加和移除会立即保存。", {
								size: MAX_ATTACHMENT_MB,
								count: 20
							}),
							disabled: busy,
							onFiles: (files) => {
								addFiles(files);
							}
						}),
						error === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "ptodo-dialog-error",
							children: error
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "ptodo-dialog-actions ptodo-detail-actions",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ptodo-btn danger",
									disabled: busy,
									onClick: () => {
										remove();
									},
									children: t("删除")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ptodo-btn",
									disabled: busy,
									onClick: complete,
									children: t("完成")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ptodo-btn",
									disabled: busy,
									onClick: close,
									children: t("关闭")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "submit",
									className: "ptodo-btn primary",
									disabled: busy || title.trim() === "",
									children: t("保存")
								})
							]
						})
					]
				})
			}), imagePreview === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ImagePreviewDialog, {
				src: imagePreview.src,
				name: imagePreview.name,
				onClose: () => setImagePreview(null)
			})] });
		}
		function storageErrorText(caught) {
			const code = caught instanceof Error ? caught.message : String(caught);
			switch (code) {
				case "path-empty":
				case "path-relative": return t("请输入完整的绝对路径");
				case "same-directory": return t("新位置和当前位置相同");
				case "nested-directory": return t("新旧位置不能互相包含");
				case "target-not-directory": return t("目标路径不是文件夹");
				case "target-conflict": return t("目标文件夹里已经存在待办数据");
				case "current-unavailable": return t("当前存储位置不可用");
				case "copy-failed":
				case "verify-failed": return t("复制或校验数据失败");
				case "config-unavailable": return t("当前 DSH 版本不支持保存存储位置");
				case "config-save-failed": return t("保存存储位置失败，已切回原位置");
				case "migration-busy": return t("已有迁移正在进行");
				case "active-runs":
				case "storage-migrating": return t("请等待正在执行的待办结束");
				case "storage-unsupported": return t("当前 DSH 版本不支持存储位置迁移");
				case "dir-picker-unavailable":
				case "dir-picker-failed": return t("无法打开目录选择器，请手动输入路径");
				default: return tp("切换存储位置失败：{error}", { error: code });
			}
		}
		function StorageDialog(props) {
			const [target, setTarget] = (0, react.useState)("");
			const [busy, setBusy] = (0, react.useState)(false);
			const [picking, setPicking] = (0, react.useState)(false);
			const [error, setError] = (0, react.useState)("");
			const close = () => {
				if (!busy && !picking) props.onClose();
			};
			const choose = async () => {
				if (busy || picking) return;
				setPicking(true);
				setError("");
				try {
					const picked = await todoStore.pickDataDir();
					if (picked !== null) setTarget(picked);
				} catch (caught) {
					setError(storageErrorText(caught));
				} finally {
					setPicking(false);
				}
			};
			const submit = async (event) => {
				event.preventDefault();
				if (busy || picking) return;
				const next = target.trim();
				if (next === "") {
					setError(t("请输入目标文件夹"));
					return;
				}
				let succeeded = false;
				setBusy(true);
				setError("");
				try {
					await todoStore.migrateStorage(next);
					succeeded = true;
				} catch (caught) {
					setError(storageErrorText(caught));
				} finally {
					setBusy(false);
				}
				if (succeeded) props.onClose();
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Modal, {
				title: t("更改存储位置"),
				onClose: close,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
					className: "ptodo-dialog-form",
					onSubmit: (event) => {
						submit(event);
					},
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "ptodo-field",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "ptodo-field-label",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(FolderIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("当前存储位置") })]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "ptodo-storage-path",
								title: props.currentDir,
								children: props.currentDir === "" ? "—" : props.currentDir
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "ptodo-field",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "ptodo-field-label",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(FolderIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("目标文件夹") })]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "ptodo-storage-picker",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									className: "ptodo-input",
									value: target,
									onChange: (event) => setTarget(event.target.value),
									placeholder: t("输入文件夹路径"),
									disabled: busy
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ptodo-btn",
									onClick: () => {
										choose();
									},
									disabled: busy || picking,
									children: t("选择文件夹…")
								})]
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "ptodo-storage-hint",
							children: t("将把整个数据文件夹复制到新位置，包含 todos.json、备份和其他文件；旧文件夹会保留。迁移前请等待正在执行的待办结束，迁移过程中会暂停写入。")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "ptodo-storage-hint",
							children: t("选择盘符根目录时会自动使用该盘下的 personal-todo 文件夹。")
						}),
						error === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "ptodo-dialog-error",
							children: error
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "ptodo-dialog-actions",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ptodo-btn",
								onClick: close,
								disabled: busy || picking,
								children: t("取消")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "ptodo-btn primary",
								disabled: busy || picking || target.trim() === "",
								children: busy ? t("正在迁移…") : t("迁移")
							})]
						})
					]
				})
			});
		}
		function TodoPanel(props) {
			useT();
			const { data, error, activeReminders } = (0, react.useSyncExternalStore)(todoStore.subscribe, todoStore.getSnapshot);
			const [addOpen, setAddOpen] = (0, react.useState)(false);
			const [tagOpen, setTagOpen] = (0, react.useState)(false);
			const [reminderOpen, setReminderOpen] = (0, react.useState)(false);
			const [storageOpen, setStorageOpen] = (0, react.useState)(false);
			const [detailTodoId, setDetailTodoId] = (0, react.useState)(null);
			const [settingsOpen, setSettingsOpen] = (0, react.useState)(true);
			const [tagError, setTagError] = (0, react.useState)("");
			const [reminderError, setReminderError] = (0, react.useState)("");
			const [notifyBusy, setNotifyBusy] = (0, react.useState)(false);
			const [notifyMessage, setNotifyMessage] = (0, react.useState)("");
			const [, setNotificationTick] = (0, react.useState)(0);
			(0, react.useEffect)(() => {
				todoStore.refresh();
			}, []);
			const pending = (data?.todos ?? []).filter((todo) => !todo.done);
			const tags = data?.settings.tags ?? DEFAULT_TODO_SETTINGS.tags;
			const reminderOptions = data?.settings.reminderOptions ?? DEFAULT_REMINDER_OPTIONS;
			const currentDir = data?.dataDir ?? "";
			const detailTodo = detailTodoId === null ? void 0 : data?.todos.find((todo) => todo.id === detailTodoId && !todo.done);
			const detailReminder = detailTodo === void 0 ? void 0 : activeReminders.find((reminder) => reminder.todoId === detailTodo.id);
			const snoozeMinutes = data?.settings.snoozeMinutes ?? DEFAULT_TODO_SETTINGS.snoozeMinutes;
			const notificationPermission = typeof Notification === "undefined" ? "unsupported" : Notification.permission;
			const hostNotifications = data?.hostNotifications === true;
			const notifyOn = hostNotifications || notificationPermission === "granted";
			const deleteTag = async (item) => {
				setTagError("");
				const current = todoStore.getSnapshot().data?.settings.tags ?? tags;
				try {
					await todoStore.setTags(current.filter((tag) => tag !== item));
				} catch (caught) {
					const code = caught instanceof Error ? caught.message : String(caught);
					setTagError(code === "tag-in-use" ? t("该标签仍被未完成的待办使用，不能删除") : tp("保存失败：{error}", { error: code }));
				}
			};
			const deleteReminderOption = async (minutes) => {
				setReminderError("");
				const current = todoStore.getSnapshot().data?.settings.reminderOptions ?? reminderOptions;
				try {
					await todoStore.setReminderOptions(current.filter((item) => item !== minutes));
				} catch (caught) {
					setReminderError(tp("保存失败：{error}", { error: caught instanceof Error ? caught.message : String(caught) }));
				}
			};
			const requestNotifications = async () => {
				if (typeof Notification === "undefined") return;
				try {
					await Notification.requestPermission();
				} catch {}
				setNotificationTick((tick) => tick + 1);
			};
			const testNotification = async () => {
				if (notifyBusy) return;
				setNotifyMessage("");
				setNotifyBusy(true);
				const tryWeb = async () => {
					if (typeof Notification === "undefined") {
						setNotifyMessage(t("当前环境不支持系统通知"));
						return;
					}
					if (Notification.permission === "default") {
						await Notification.requestPermission().catch(() => {});
						setNotificationTick((tick) => tick + 1);
					}
					if (Notification.permission !== "granted") {
						setNotifyMessage(Notification.permission === "denied" ? t("系统通知已阻止") : t("未开启"));
						return;
					}
					try {
						const notice = new Notification(t("待办提醒"), {
							body: t("这是 ToDoList 的系统通知测试。"),
							silent: true
						});
						notice.onclick = () => {
							window.focus();
							notice.close();
						};
						setNotifyMessage(t("已发送测试通知"));
					} catch {
						setNotifyMessage(t("系统通知发送失败"));
					}
				};
				try {
					const result = await todoStore.notifyTest();
					if (result.backend === "host") {
						setNotifyMessage(result.sent ? t("已发送测试通知") : t("系统通知发送失败"));
						return;
					}
					await tryWeb();
				} catch (caught) {
					if (hostNotifications) {
						setNotifyMessage(tp("系统通知发送失败：{error}", { error: caught instanceof Error ? caught.message : String(caught) }));
						return;
					}
					await tryWeb();
				} finally {
					setNotifyBusy(false);
				}
			};
			const renderItem = (todo) => {
				const openDetail = () => setDetailTodoId(todo.id);
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "ptodo-item",
					role: "button",
					tabIndex: 0,
					onClick: openDetail,
					onKeyDown: (event) => {
						if (event.target !== event.currentTarget) return;
						if (event.key !== "Enter" && event.key !== " ") return;
						event.preventDefault();
						openDetail();
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "ptodo-item-main",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "ptodo-item-title",
								children: todo.title
							}),
							todo.note === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "ptodo-item-note",
								children: todo.note
							}),
							todo.tag === void 0 || todo.tag === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: `ptodo-tag-chip ${tagToneClass(todo.tag, tags)}`,
								children: todo.tag
							})
						]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "ptodo-actions",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ptodo-btn primary",
							onClick: (event) => {
								event.stopPropagation();
								todoStore.completeTodo(todo);
							},
							children: t("完成")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ptodo-btn danger",
							onClick: (event) => {
								event.stopPropagation();
								todoStore.removeTodo(todo.id);
							},
							children: t("删除")
						})]
					})]
				}, todo.id);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "ptodo-panel ptodo-panel-simple",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "ptodo-header ptodo-header-simple",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
							className: "ptodo-title ptodo-title-simple",
							children: "ToDoList"
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "ptodo-body",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
							className: "ptodo-todos-section",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "ptodo-section-label",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ClipboardIcon, { size: 16 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("个人待办") })]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "ptodo-add-btn",
									onClick: () => setAddOpen(true),
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PlusIcon, { size: 15 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("添加代办") })]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "ptodo-list ptodo-list-scroll",
									children: pending.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "ptodo-empty",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ClipboardIcon, { size: 28 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("暂无待办") })]
									}) : pending.map(renderItem)
								}),
								data?.warning === void 0 && error === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "ptodo-alert",
									children: error ?? data?.warning
								})
							]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
							className: "ptodo-settings-section",
							"data-collapsed": settingsOpen ? void 0 : "true",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "ptodo-settings-toggle",
								"aria-expanded": settingsOpen,
								onClick: () => setSettingsOpen((open) => !open),
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "ptodo-settings-icon",
										"aria-hidden": "true",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsIcon, { size: 15 })
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "ptodo-settings-title",
										children: t("设置")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "ptodo-settings-chevron",
										"aria-hidden": "true",
										children: settingsOpen ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ChevronDownIcon, { size: 14 }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ChevronRightIcon, { size: 14 })
									})
								]
							}), settingsOpen ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "ptodo-settings-content",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "ptodo-setting-row",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "ptodo-setting-head",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
													className: "ptodo-setting-name",
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(TagIcon, { size: 14 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("标签") })]
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
													type: "button",
													className: "ptodo-link-btn",
													onClick: () => setTagOpen(true),
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PlusIcon, { size: 12 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("添加") })]
												})]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												className: "ptodo-tag-list",
												children: tags.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
													className: `ptodo-tag-chip ${tagToneClass(item, tags)}`,
													children: [item, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
														type: "button",
														className: "ptodo-tag-remove",
														title: t("删除"),
														onClick: () => {
															deleteTag(item);
														},
														children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CloseIcon, { size: 10 })
													})]
												}, item))
											}),
											tagError === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												className: "ptodo-settings-error",
												children: tagError
											})
										]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "ptodo-setting-row",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "ptodo-setting-head",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
													className: "ptodo-setting-name",
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ClockIcon, { size: 14 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("提醒时间") })]
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
													type: "button",
													className: "ptodo-link-btn",
													onClick: () => setReminderOpen(true),
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PlusIcon, { size: 12 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("添加") })]
												})]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												className: "ptodo-tag-list",
												children: reminderOptions.map((minutes) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
													className: "ptodo-reminder-chip",
													children: [reminderOptionLabel(minutes), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
														type: "button",
														className: "ptodo-tag-remove",
														title: t("删除"),
														onClick: () => {
															deleteReminderOption(minutes);
														},
														children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CloseIcon, { size: 10 })
													})]
												}, minutes))
											}),
											reminderError === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												className: "ptodo-settings-error",
												children: reminderError
											})
										]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "ptodo-setting-row",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "ptodo-setting-head",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
													className: "ptodo-setting-name",
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(BellIcon, { size: 14 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("系统通知") })]
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
													className: "ptodo-setting-actions",
													children: [!hostNotifications && notificationPermission === "default" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
														type: "button",
														className: "ptodo-link-btn",
														onClick: () => {
															requestNotifications();
														},
														children: t("开启系统通知")
													}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
														type: "button",
														className: "ptodo-link-btn",
														disabled: notifyBusy,
														onClick: () => {
															testNotification();
														},
														children: t("测试通知")
													})]
												})]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "ptodo-setting-value",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "ptodo-status-dot",
													"data-on": notifyOn ? "true" : void 0
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: hostNotifications ? t("已开启") : notificationPermission === "granted" ? t("已开启") : notificationPermission === "denied" ? t("系统通知已阻止") : notificationPermission === "unsupported" ? t("当前环境不支持系统通知") : t("未开启") })]
											}),
											notifyMessage === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												className: "ptodo-settings-note",
												children: notifyMessage
											})
										]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "ptodo-setting-row",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "ptodo-setting-head",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: "ptodo-setting-name",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(FolderIcon, { size: 14 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("存储位置") })]
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "ptodo-setting-actions",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: "ptodo-link-btn",
													onClick: () => {
														todoStore.openDataDir();
													},
													children: t("打开")
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: "ptodo-link-btn",
													onClick: () => setStorageOpen(true),
													children: t("更改…")
												})]
											})]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: "ptodo-storage-path",
											title: currentDir,
											children: currentDir === "" ? "—" : currentDir
										})]
									})
								]
							}) : null]
						})]
					}),
					addOpen ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AddTodoDialog, {
						tags,
						reminderOptions,
						hostNotifications,
						onClose: () => setAddOpen(false)
					}) : null,
					tagOpen ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AddTagDialog, {
						tags,
						onClose: () => setTagOpen(false)
					}) : null,
					reminderOpen ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AddReminderDialog, {
						options: reminderOptions,
						onClose: () => setReminderOpen(false)
					}) : null,
					storageOpen ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StorageDialog, {
						currentDir,
						onClose: () => setStorageOpen(false)
					}) : null,
					detailTodo === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TodoDetailDialog, {
						todo: detailTodo,
						tags,
						activeReminder: detailReminder,
						snoozeMinutes,
						onClose: () => setDetailTodoId(null)
					}, detailTodo.id)
				]
			});
		}
		//#endregion
		//#region src/client/panel-seat.tsx
		/** 右侧栏 tab 实现 id（也是正文席位 key）；kind 是打开 tab 时用的类型名。 */
		const TAB_ID = "dsh-personal-todo";
		const TAB_KIND = "personal-todo";
		/** 右侧栏里的正文：占满可用高度，内部滚动交还给 TodoPanel。 */
		function TodoSidebar() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "ptodo-sidebar",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TodoPanel, {})
			});
		}
		/**
		* ToDoList 引导卡片的图标：36×36 蓝色线稿清单，两个圆角复选框 + 对勾 + 两条横线，
		* 风格对齐右侧栏其余入口（工作区文件 / 新建终端 / 浏览器 / 更多工具）。
		*/
		function TodoListArtwork({ size = 36, className }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				className,
				width: size,
				height: size,
				viewBox: "0 0 36 36",
				fill: "none",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: "6",
						y: "7",
						width: "10",
						height: "10",
						rx: "2.6",
						stroke: "#539CFA",
						strokeWidth: "2.4"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M8.6 12.2 10.6 14.2 13.4 10.9",
						stroke: "#539CFA",
						strokeWidth: "2.4",
						strokeLinecap: "round",
						strokeLinejoin: "round"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M21 12h9",
						stroke: "#539CFA",
						strokeWidth: "2.4",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: "6",
						y: "19",
						width: "10",
						height: "10",
						rx: "2.6",
						stroke: "#539CFA",
						strokeWidth: "2.4"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M8.6 24.2 10.6 26.2 13.4 22.9",
						stroke: "#539CFA",
						strokeWidth: "2.4",
						strokeLinecap: "round",
						strokeLinejoin: "round"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M21 24h9",
						stroke: "#539CFA",
						strokeWidth: "2.4",
						strokeLinecap: "round"
					})
				]
			});
		}
		/**
		* 注册右侧栏待办 tab（类型 + 正文）与引导页入口。
		* 默认不自动展开；右侧栏类型注册表缺失（例如老版本 DSH）时什么都不做，不拖垮启动。
		* @returns 清理函数（tab 类型注册走 ctx.effect，其余走这里的返回值）。
		*/
		function registerSidebar(ctx) {
			const disposers = [];
			const tabs = ctx.sidebarRightTabs;
			if (tabs === void 0) return () => {};
			try {
				const registerType = () => tabs.register({
					id: TAB_ID,
					kind: TAB_KIND,
					title: () => t("待办"),
					guide: [{
						id: "todo",
						order: 30,
						title: () => "ToDoList",
						description: () => t("管理个人待办"),
						icon: TodoListArtwork
					}]
				});
				if (typeof ctx.effect === "function") ctx.effect(() => registerType(), "personal-todo: sidebar tab type");
				else disposers.push(registerType());
			} catch (error) {
				console.error("[dsh-personal-todo] 右侧待办 tab 类型注册失败:", error);
			}
			try {
				disposers.push(ctx.slots.inject("sidebar.right.pane.tab", () => ctx.slots.register({
					name: "sidebar.right.pane.tab",
					key: TAB_ID
				}, TodoSidebar)));
			} catch (error) {
				console.error("[dsh-personal-todo] 右侧待办正文注册失败:", error);
			}
			return () => {
				for (const dispose of disposers.splice(0)) try {
					dispose();
				} catch {}
			};
		}
		/**
		* 悬浮层（到期 toast + 完成确认框）注册进外壳的 shell.overlay 座位：
		* 顺序 60：先于会话提醒的浮层（61）注册。
		*/
		function registerOverlay(ctx) {
			return ctx.slots.inject("shell.overlay", () => ctx.slots.register({
				name: "shell.overlay",
				id: "personal-todo-layer",
				order: 60
			}, ReminderLayer));
		}
		//#endregion
		//#region src/client/index.tsx
		/**
		* dsh-personal-todo 浏览器半：注入样式，注册 DSH 官方座位 ——
		* 右侧栏「待办」tab（默认不自动打开，从引导页 ToDoList 卡片手动打开）+ 全局浮层（到期 toast + 完成确认）。
		*
		* 右侧栏是会话级停靠面：需要时从右侧栏引导页打开；无会话页面不显示；窄窗口由 DSH 自动全屏显示右栏。
		* 失败策略：座位注册异常只记录、不抛出（外部插件不得拖垮 GUI 启动）。
		* @module dsh-personal-todo/client
		*/
		/** 依赖的外壳服务：官方座位 + 右侧栏 tab 注册表。 */
		const inject = ["slots", "sidebarRightTabs"];
		function apply(ctx) {
			injectStyles();
			const disposers = [];
			try {
				disposers.push(attachLocale(ctx.get?.("locale")));
			} catch (error) {
				console.error("[dsh-personal-todo] locale 接线失败:", error);
			}
			try {
				todoStore.attachShell({ uiWorkspace: ctx.get?.("uiWorkspace") });
			} catch {}
			try {
				disposers.push(registerSidebar(ctx));
			} catch (error) {
				console.error("[dsh-personal-todo] 右侧待办注册失败:", error);
			}
			try {
				disposers.push(registerOverlay(ctx));
			} catch (error) {
				console.error("[dsh-personal-todo] 悬浮层注册失败:", error);
			}
			/** 统一清理：幂等（splice 后为空即无事），dispose 事件与返回值共用。 */
			const cleanup = () => {
				for (const dispose of disposers.splice(0)) try {
					dispose();
				} catch {}
			};
			try {
				const onDispose = ctx.on;
				if (typeof onDispose === "function") onDispose.call(ctx, "dispose", cleanup);
			} catch {}
			return cleanup;
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map