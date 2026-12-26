/**
 * Todo 面板：固定标题 ToDoList + 可滚动的待办内容；标签管理（可删除）；
 * 添加代办弹窗（标题 / 标签 / 提醒时间 / 备注）；设置里管理标签、提醒时间、
 * 系统通知与存储位置。
 * @module dsh-personal-todo/client/TodoPanel
 */

import { t, tp, useT } from './i18n.ts'
import { useEffect, useRef, useState, useSyncExternalStore, type ClipboardEvent, type FormEvent, type ReactElement, type ReactNode } from 'react'
import { todoStore } from './todo-store.ts'
import { todoApi } from './api.ts'
import {
  BellIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ClipboardIcon,
  ClockIcon,
  CloseIcon,
  FileIcon,
  FolderIcon,
  PaperclipIcon,
  PlusIcon,
  SettingsIcon,
  TagIcon,
} from './icons.tsx'
import {
  DEFAULT_REMINDER_OPTIONS,
  DEFAULT_TODO_SETTINGS,
  MAX_ATTACHMENT_BYTES,
  MAX_ATTACHMENTS_PER_TODO,
  MAX_REMINDER_OPTION_MINUTES,
  MAX_REMINDER_OPTIONS,
  isInlineImageMime,
  type ReminderEvent,
  type TodoItem,
} from '../types.ts'

const TAG_TONE_COUNT = 8

/** 标签按在设置列表里的顺序固定分色；不在列表里的旧标签按名称散列。 */
function tagTone(tag: string, tags: readonly string[]): number {
  const index = tags.indexOf(tag)
  if (index >= 0) return index % TAG_TONE_COUNT
  let hash = 0
  for (let i = 0; i < tag.length; i += 1) {
    hash = (hash * 31 + tag.charCodeAt(i)) >>> 0
  }
  return hash % TAG_TONE_COUNT
}

function tagToneClass(tag: string, tags: readonly string[]): string {
  return `ptodo-tag-tone-${tagTone(tag, tags)}`
}

/** 把分钟数渲染成「1 小时后 / 30 分钟后 / 2 天后」。 */
function reminderOptionLabel(minutes: number): string {
  if (minutes >= 1440 && minutes % 1440 === 0) return tp('{n} 天后', { n: minutes / 1440 })
  if (minutes >= 60 && minutes % 60 === 0) return tp('{n} 小时后', { n: minutes / 60 })
  return tp('{n} 分钟后', { n: minutes })
}

/** 把时间显示成「今天 HH:mm」或「M月D日 HH:mm」。 */
function formatDateTime(ms: number): string {
  const date = new Date(ms)
  const pad = (value: number): string => String(value).padStart(2, '0')
  const clock = `${pad(date.getHours())}:${pad(date.getMinutes())}`
  const now = new Date()
  if (
    date.getFullYear() === now.getFullYear()
    && date.getMonth() === now.getMonth()
    && date.getDate() === now.getDate()
  ) {
    return tp('今天 {clock}', { clock })
  }
  return tp('{month}月{day}日 {clock}', {
    month: date.getMonth() + 1,
    day: date.getDate(),
    clock,
  })
}

const MAX_ATTACHMENT_MB = Math.round(MAX_ATTACHMENT_BYTES / 1024 / 1024)

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

let pendingSequence = 0

interface PendingAttachment {
  key: string
  file: File
  previewUrl?: string
}

function pastedFileName(file: File, index: number): string {
  if (file.name !== '') return file.name
  const subtype = file.type.startsWith('image/')
    ? file.type.split('/')[1]?.replace('jpeg', 'jpg') || 'png'
    : 'bin'
  return `粘贴文件-${Date.now()}-${index}.${subtype}`
}

/** 校验待添加文件：空文件、单文件 20MB、每条待办最多 20 个。返回被接受的 File 与最后一条错误。 */
function validateAttachmentFiles(files: readonly File[], currentCount: number): { accepted: File[], error: string } {
  const accepted: File[] = []
  let error = ''
  for (let index = 0; index < files.length; index += 1) {
    const raw = files[index]!
    const file = raw.name === ''
      ? new File([raw], pastedFileName(raw, index), { type: raw.type === '' ? 'application/octet-stream' : raw.type, lastModified: Date.now() })
      : raw
    if (file.size <= 0) {
      error = tp('「{name}」是空文件', { name: file.name })
      continue
    }
    if (file.size > MAX_ATTACHMENT_BYTES) {
      error = tp('「{name}」超过 {size}MB，不能添加', { name: file.name, size: MAX_ATTACHMENT_MB })
      continue
    }
    if (currentCount + accepted.length >= MAX_ATTACHMENTS_PER_TODO) {
      error = tp('最多附加 {count} 个文件', { count: MAX_ATTACHMENTS_PER_TODO })
      break
    }
    accepted.push(file)
  }
  return { accepted, error }
}

interface AttachmentItem {
  key: string
  name: string
  size: number
  isImage: boolean
  previewUrl?: string
  href?: string
  removing?: boolean
  onRemove?: () => void
  onPreview?: () => void
}

function AttachmentSection(props: {
  items: readonly AttachmentItem[]
  hint: string
  disabled: boolean
  onFiles: (files: File[]) => void
}): ReactElement {
  const inputRef = useRef<HTMLInputElement>(null)
  const pick = (): void => {
    if (!props.disabled) inputRef.current?.click()
  }
  return (
    <div className="ptodo-field ptodo-attachment-field">
      <span className="ptodo-field-label">
        <PaperclipIcon size={14} />
        <span>{t('文件')}</span>
      </span>
      <div className="ptodo-attachment-hint">{props.hint}</div>
      {props.items.length === 0
        ? null
        : (
            <div className="ptodo-attachment-list">
              {props.items.map((item) => {
                const preview = item.previewUrl === undefined
                  ? <span className="ptodo-attachment-file-icon" aria-hidden="true"><FileIcon size={18} /></span>
                  : <img className="ptodo-attachment-thumb" src={item.previewUrl} alt="" />
                const meta = (
                  <span className="ptodo-attachment-meta">
                    <span className="ptodo-attachment-name" title={item.name}>{item.name}</span>
                    <span className="ptodo-attachment-size">{formatBytes(item.size)}</span>
                  </span>
                )
                const content = <>{preview}{meta}</>
                return (
                  <div className="ptodo-attachment-item" key={item.key}>
                    {item.isImage && item.onPreview !== undefined
                      ? (
                          <button
                            type="button"
                            className="ptodo-attachment-link ptodo-attachment-open"
                            title={item.name}
                            onClick={item.onPreview}
                          >
                            {content}
                          </button>
                        )
                      : item.href === undefined
                        ? content
                        : (
                            <a
                              className="ptodo-attachment-link"
                              href={item.href}
                              download={item.name}
                              title={item.name}
                            >
                              {content}
                            </a>
                          )}
                    {item.onRemove === undefined
                      ? null
                      : (
                          <button
                            type="button"
                            className="ptodo-attachment-remove"
                            title={t('删除')}
                            disabled={props.disabled || item.removing === true}
                            onClick={item.onRemove}
                          >
                            <CloseIcon size={12} />
                          </button>
                        )}
                  </div>
                )
              })}
            </div>
          )}
      <div className="ptodo-attachment-actions">
        <button type="button" className="ptodo-btn" disabled={props.disabled} onClick={pick}>
          <PaperclipIcon size={14} />
          <span>{t('选择文件…')}</span>
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          onChange={(event) => {
            const files = Array.from(event.target.files ?? [])
            event.currentTarget.value = ''
            if (files.length > 0) props.onFiles(files)
          }}
        />
      </div>
    </div>
  )
}

/** 顶层模态框：用原生 dialog.showModal，保证在右侧栏的层叠上下文里也不被裁切。 */
function Modal(props: { title: string; onClose: () => void; children: ReactNode }): ReactElement {
  const dialogRef = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog === null) return undefined
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal()
    } else {
      dialog.setAttribute('open', '')
    }
    return () => {
      if (dialog.open && typeof dialog.close === 'function') dialog.close()
    }
  }, [])
  return (
    <dialog
      ref={dialogRef}
      className="ptodo-dialog"
      aria-label={props.title}
      onCancel={(event) => {
        event.preventDefault()
        props.onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) props.onClose()
      }}
    >
      <div className="ptodo-dialog-head">
        <div className="ptodo-dialog-title">{props.title}</div>
        <button
          type="button"
          className="ptodo-dialog-close"
          aria-label={t('关闭')}
          title={t('关闭')}
          onClick={props.onClose}
        >
          <CloseIcon size={16} />
        </button>
      </div>
      {props.children}
    </dialog>
  )
}

/** 应用内大图预览：不打开新标签页，关闭后回到当前页面。 */
function ImagePreviewDialog(props: { src: string; name: string; onClose: () => void }): ReactElement {
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    setFailed(false)
  }, [props.src])
  return (
    <Modal title={props.name} onClose={props.onClose}>
      <div className="ptodo-image-preview">
        {failed
          ? <div className="ptodo-image-preview-error">{t('图片加载失败')}</div>
          : <img src={props.src} alt={props.name} onError={() => setFailed(true)} />}
      </div>
      <div className="ptodo-dialog-actions">
        <button type="button" className="ptodo-btn" onClick={props.onClose}>{t('关闭')}</button>
      </div>
    </Modal>
  )
}

function AddTodoDialog(props: {
  tags: readonly string[]
  reminderOptions: readonly number[]
  hostNotifications: boolean
  onClose: () => void
}): ReactElement {
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const [tag, setTag] = useState('')
  const [remindMinutes, setRemindMinutes] = useState('')
  const [pendingFiles, setPendingFiles] = useState<PendingAttachment[]>([])
  const [createdTodo, setCreatedTodo] = useState<TodoItem | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const pendingRef = useRef<PendingAttachment[]>([])

  useEffect(() => {
    pendingRef.current = pendingFiles
  }, [pendingFiles])

  useEffect(() => () => {
    for (const item of pendingRef.current) {
      if (item.previewUrl !== undefined) URL.revokeObjectURL(item.previewUrl)
    }
  }, [])

  const close = (): void => {
    if (!busy) props.onClose()
  }

  const addFiles = (files: File[]): void => {
    if (busy || files.length === 0) return
    const { accepted, error: nextError } = validateAttachmentFiles(files, pendingFiles.length)
    if (accepted.length > 0) {
      const added = accepted.map((file) => ({
        key: `pending-${Date.now()}-${pendingSequence++}`,
        file,
        previewUrl: isInlineImageMime(file.type) ? URL.createObjectURL(file) : undefined,
      }))
      setPendingFiles((prev) => [...prev, ...added])
    }
    setError(nextError)
  }

  const removePending = (key: string): void => {
    setPendingFiles((prev) => {
      const target = prev.find((item) => item.key === key)
      if (target?.previewUrl !== undefined) URL.revokeObjectURL(target.previewUrl)
      return prev.filter((item) => item.key !== key)
    })
  }

  const handlePaste = (event: ClipboardEvent<HTMLFormElement>): void => {
    const files = Array.from(event.clipboardData?.files ?? [])
    if (files.length === 0) return
    event.preventDefault()
    addFiles(files)
  }

  const submit = async (event?: FormEvent<HTMLFormElement>): Promise<void> => {
    event?.preventDefault()
    if (busy) return
    if (createdTodo === null) {
      if (title.trim() === '') return
      const delay = remindMinutes === '' ? undefined : Number(remindMinutes)
      if (delay !== undefined && (!Number.isFinite(delay) || delay <= 0)) return
      if (
        !props.hostNotifications
        && delay !== undefined
        && typeof Notification !== 'undefined'
        && Notification.permission === 'default'
      ) {
        void Notification.requestPermission().catch(() => { /* 拒绝静默 */ })
      }
    }
    setBusy(true)
    setError('')
    let todo: TodoItem | null = createdTodo
    try {
      if (todo === null) {
        const delay = remindMinutes === '' ? undefined : Number(remindMinutes)
        todo = await todoStore.addTodo({
          title: title.trim(),
          note: note.trim(),
          ...(tag === '' ? {} : { tag }),
          ...(delay === undefined ? {} : { dueAt: Date.now() + delay * 60_000 }),
          reminderStyle: 'info',
          confirmOnComplete: false,
        })
        setCreatedTodo(todo)
      }
      for (const pending of pendingFiles) {
        await todoStore.uploadAttachment(todo.id, pending.file, pending.file.name)
        setPendingFiles((prev) => prev.filter((item) => item.key !== pending.key))
        if (pending.previewUrl !== undefined) URL.revokeObjectURL(pending.previewUrl)
      }
      props.onClose()
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : String(caught)
      setError(todo === null
        ? tp('保存失败：{error}', { error: message })
        : tp('待办已创建，但附件上传失败：{error}', { error: message }))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={t('添加代办')} onClose={close}>
      <form
        className="ptodo-dialog-form"
        onPaste={handlePaste}
        onSubmit={(event) => { void submit(event) }}
      >
        <label className="ptodo-field">
          <span className="ptodo-field-label">
            <ClipboardIcon size={13} />
            <span>{t('代办标题')}</span>
          </span>
          <input
            className="ptodo-input"
            autoFocus
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={t('要做什么？')}
          />
        </label>
        <div className="ptodo-field">
          <span className="ptodo-field-label">
            <TagIcon size={13} />
            <span>{t('标签')}</span>
          </span>
          <div className="ptodo-tag-options">
            {props.tags.map((item) => (
              <button
                key={item}
                type="button"
                className={`ptodo-tag-option ${tagToneClass(item, props.tags)}`}
                data-active={tag === item ? 'true' : undefined}
                onClick={() => setTag(tag === item ? '' : item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <label className="ptodo-field">
          <span className="ptodo-field-label">
            <ClockIcon size={13} />
            <span>{t('提醒时间')}</span>
          </span>
          <select
            className="ptodo-select ptodo-reminder-select"
            value={remindMinutes}
            onChange={(event) => setRemindMinutes(event.target.value)}
          >
            <option value="">{t('不提醒')}</option>
            {props.reminderOptions.map((minutes) => (
              <option key={minutes} value={String(minutes)}>
                {reminderOptionLabel(minutes)}
              </option>
            ))}
          </select>
        </label>
        <label className="ptodo-field">
          <span className="ptodo-field-label">
            <FileIcon size={13} />
            <span>{t('备注')}</span>
          </span>
          <textarea
            className="ptodo-input ptodo-textarea"
            value={note}
            rows={3}
            onChange={(event) => setNote(event.target.value)}
          />
        </label>
        <AttachmentSection
          items={pendingFiles.map((pending) => ({
            key: pending.key,
            name: pending.file.name,
            size: pending.file.size,
            isImage: isInlineImageMime(pending.file.type),
            previewUrl: pending.previewUrl,
            removing: busy,
            onRemove: () => removePending(pending.key),
          }))}
          hint={tp('可直接粘贴图片，或选择文件；文件会复制到存储位置，完成待办时一并删除。单个 ≤ {size}MB，最多 {count} 个。', { size: MAX_ATTACHMENT_MB, count: MAX_ATTACHMENTS_PER_TODO })}
          disabled={busy}
          onFiles={addFiles}
        />
        {error === '' ? null : <div className="ptodo-dialog-error">{error}</div>}
        <div className="ptodo-dialog-actions">
          <button type="button" className="ptodo-btn" onClick={close} disabled={busy}>{t('取消')}</button>
          <button type="submit" className="ptodo-btn primary" disabled={busy || title.trim() === ''}>
            <PlusIcon size={14} />
            <span>{t('添加')}</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}

function AddTagDialog(props: { tags: readonly string[]; onClose: () => void }): ReactElement {
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event?: FormEvent<HTMLFormElement>): Promise<void> => {
    event?.preventDefault()
    const clean = name.trim()
    if (clean === '' || busy) return
    if (clean.length > 40) {
      setError(t('标签过长（最多 40 个字）'))
      return
    }
    if (props.tags.includes(clean)) {
      setError(t('标签已存在'))
      return
    }
    setBusy(true)
    setError('')
    try {
      await todoStore.setTags([...props.tags, clean])
      props.onClose()
    } catch (caught) {
      setError(tp('保存失败：{error}', { error: caught instanceof Error ? caught.message : String(caught) }))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={t('添加标签')} onClose={props.onClose}>
      <form className="ptodo-dialog-form" onSubmit={(event) => { void submit(event) }}>
        <label className="ptodo-field">
          <span className="ptodo-field-label">
            <TagIcon size={13} />
            <span>{t('标签名称')}</span>
          </span>
          <input
            className="ptodo-input"
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={t('标签名称')}
          />
        </label>
        {error === '' ? null : <div className="ptodo-dialog-error">{error}</div>}
        <div className="ptodo-dialog-actions">
          <button type="button" className="ptodo-btn" onClick={props.onClose}>{t('取消')}</button>
          <button type="submit" className="ptodo-btn primary" disabled={busy || name.trim() === ''}>
            <PlusIcon size={14} />
            <span>{t('添加')}</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}

function AddReminderDialog(props: { options: readonly number[]; onClose: () => void }): ReactElement {
  const [amount, setAmount] = useState('')
  const [unit, setUnit] = useState<'minute' | 'hour' | 'day'>('hour')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event?: FormEvent<HTMLFormElement>): Promise<void> => {
    event?.preventDefault()
    const text = amount.trim()
    if (text === '' || busy) return
    const value = Number(text)
    if (!Number.isInteger(value) || value <= 0) {
      setError(t('请输入大于 0 的整数'))
      return
    }
    const multiplier = unit === 'day' ? 1440 : unit === 'hour' ? 60 : 1
    const minutes = value * multiplier
    if (minutes > MAX_REMINDER_OPTION_MINUTES) {
      setError(t('提醒时间太长（最多 365 天）'))
      return
    }
    if (props.options.includes(minutes)) {
      setError(t('该提醒时间已存在'))
      return
    }
    if (props.options.length >= MAX_REMINDER_OPTIONS) {
      setError(tp('最多添加 {count} 个提醒时间', { count: MAX_REMINDER_OPTIONS }))
      return
    }
    setBusy(true)
    setError('')
    try {
      await todoStore.setReminderOptions([...props.options, minutes])
      props.onClose()
    } catch (caught) {
      setError(tp('保存失败：{error}', { error: caught instanceof Error ? caught.message : String(caught) }))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={t('添加提醒时间')} onClose={props.onClose}>
      <form className="ptodo-dialog-form" onSubmit={(event) => { void submit(event) }}>
        <div className="ptodo-field">
          <span className="ptodo-field-label">
            <ClockIcon size={13} />
            <span>{t('提醒时间')}</span>
          </span>
          <div className="ptodo-reminder-input-row">
            <input
              className="ptodo-input"
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              autoFocus
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder={t('数量')}
            />
            <select
              className="ptodo-select"
              value={unit}
              onChange={(event) => setUnit(event.target.value as 'minute' | 'hour' | 'day')}
            >
              <option value="minute">{t('分钟')}</option>
              <option value="hour">{t('小时')}</option>
              <option value="day">{t('天')}</option>
            </select>
          </div>
          <span className="ptodo-storage-hint">{t('到点后会先弹提醒，之后每小时重复一次，直到完成。')}</span>
        </div>
        {error === '' ? null : <div className="ptodo-dialog-error">{error}</div>}
        <div className="ptodo-dialog-actions">
          <button type="button" className="ptodo-btn" onClick={props.onClose}>{t('取消')}</button>
          <button type="submit" className="ptodo-btn primary" disabled={busy || amount.trim() === ''}>
            <PlusIcon size={14} />
            <span>{t('添加')}</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}

/** 待办详情弹窗：查看并修改标题 / 标签 / 备注；展示提醒状态，正在提醒时可稍后。 */
function TodoDetailDialog(props: {
  todo: TodoItem
  tags: readonly string[]
  activeReminder?: ReminderEvent
  snoozeMinutes: readonly number[]
  onClose: () => void
}): ReactElement {
  const [title, setTitle] = useState(props.todo.title)
  const [note, setNote] = useState(props.todo.note)
  const [tag, setTag] = useState(props.todo.tag ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const tagChoices = tag !== '' && !props.tags.includes(tag) ? [...props.tags, tag] : props.tags
  const attachments = props.todo.attachments ?? []
  const [imagePreview, setImagePreview] = useState<{ src: string; name: string } | null>(null)

  const attachmentItems: AttachmentItem[] = attachments.map((attachment) => {
    const image = isInlineImageMime(attachment.mime)
    const url = todoApi.attachmentUrl(props.todo.id, attachment.id)
    return {
      key: attachment.id,
      name: attachment.name,
      size: attachment.size,
      isImage: image,
      previewUrl: image ? url : undefined,
      href: url,
      removing: busy,
      onRemove: () => { void removeAttachment(attachment.id) },
      onPreview: image ? () => setImagePreview({ src: url, name: attachment.name }) : undefined,
    }
  })

  const close = (): void => {
    if (!busy) props.onClose()
  }

  const addFiles = async (files: File[]): Promise<void> => {
    if (busy || files.length === 0) return
    const { accepted, error: nextError } = validateAttachmentFiles(files, attachments.length)
    setError(nextError)
    if (accepted.length === 0) return
    setBusy(true)
    try {
      for (const file of accepted) {
        await todoStore.uploadAttachment(props.todo.id, file, file.name)
      }
    } catch (caught) {
      setError(tp('附件上传失败：{error}', { error: caught instanceof Error ? caught.message : String(caught) }))
    } finally {
      setBusy(false)
    }
  }

  const removeAttachment = async (attachmentId: string): Promise<void> => {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await todoStore.removeAttachment(props.todo.id, attachmentId)
    } catch (caught) {
      setError(tp('附件移除失败：{error}', { error: caught instanceof Error ? caught.message : String(caught) }))
    } finally {
      setBusy(false)
    }
  }

  const handlePaste = (event: ClipboardEvent<HTMLFormElement>): void => {
    const files = Array.from(event.clipboardData?.files ?? [])
    if (files.length === 0) return
    event.preventDefault()
    void addFiles(files)
  }

  const save = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    const trimmed = title.trim()
    if (trimmed === '' || busy) return
    setBusy(true)
    setError('')
    try {
      await todoStore.updateTodo(props.todo.id, {
        title: trimmed,
        note: note.trim(),
        tag: tag === '' ? null : tag,
      })
      props.onClose()
    } catch (caught) {
      setError(tp('保存失败：{error}', { error: caught instanceof Error ? caught.message : String(caught) }))
      setBusy(false)
    }
  }

  const remove = async (): Promise<void> => {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await todoStore.removeTodo(props.todo.id)
      props.onClose()
    } catch (caught) {
      setError(tp('保存失败：{error}', { error: caught instanceof Error ? caught.message : String(caught) }))
      setBusy(false)
    }
  }

  const complete = (): void => {
    if (busy) return
    props.onClose()
    void todoStore.completeTodo(props.todo)
  }

  const snooze = async (minutes: number): Promise<void> => {
    if (busy || props.activeReminder === undefined) return
    setBusy(true)
    setError('')
    try {
      await todoStore.snooze(props.activeReminder, minutes)
      props.onClose()
    } catch (caught) {
      setError(tp('保存失败：{error}', { error: caught instanceof Error ? caught.message : String(caught) }))
      setBusy(false)
    }
  }

  return (
    <>
      <Modal title={t('待办详情')} onClose={close}>
      <form
        className="ptodo-dialog-form"
        onPaste={handlePaste}
        onSubmit={(event) => { void save(event) }}
      >
        <label className="ptodo-field">
          <span className="ptodo-field-label">
            <ClipboardIcon size={13} />
            <span>{t('代办标题')}</span>
          </span>
          <input
            className="ptodo-input"
            autoFocus
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={t('要做什么？')}
          />
        </label>
        <div className="ptodo-field">
          <span className="ptodo-field-label">
            <TagIcon size={13} />
            <span>{t('标签')}</span>
          </span>
          <div className="ptodo-tag-options">
            {tagChoices.map((item) => (
              <button
                key={item}
                type="button"
                className={`ptodo-tag-option ${tagToneClass(item, props.tags)}`}
                data-active={tag === item ? 'true' : undefined}
                onClick={() => setTag(tag === item ? '' : item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="ptodo-field">
          <span className="ptodo-field-label">
            <ClockIcon size={13} />
            <span>{t('提醒时间')}</span>
          </span>
          <div className="ptodo-detail-value">
            {props.todo.dueAt === undefined ? t('不提醒') : formatDateTime(props.todo.dueAt)}
          </div>
          {props.todo.dueAt === undefined
            ? null
            : <span className="ptodo-detail-hint">{t('到点后用系统通知提醒，之后每小时重复，直到完成。')}</span>}
          {props.todo.repeatAt === undefined
            ? null
            : <span className="ptodo-detail-hint">{tp('下次重复：{time}', { time: formatDateTime(props.todo.repeatAt) })}</span>}
        </div>
        {props.activeReminder !== undefined && props.snoozeMinutes.length > 0
          ? (
              <div className="ptodo-field">
                <span className="ptodo-field-label">
              <ClockIcon size={13} />
              <span>{t('稍后提醒')}</span>
            </span>
                <div className="ptodo-detail-snooze">
                  {props.snoozeMinutes.map((minutes) => (
                    <button
                      key={minutes}
                      type="button"
                      className="ptodo-btn"
                      disabled={busy}
                      onClick={() => { void snooze(minutes) }}
                    >
                      {tp('稍后 {minutes} 分钟', { minutes })}
                    </button>
                  ))}
                </div>
              </div>
            )
          : null}
        <label className="ptodo-field">
          <span className="ptodo-field-label">
            <FileIcon size={13} />
            <span>{t('备注')}</span>
          </span>
          <textarea
            className="ptodo-input ptodo-textarea"
            rows={4}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={t('备注（可选）')}
          />
        </label>
        <AttachmentSection
          items={attachmentItems}
          hint={tp('可直接粘贴图片，或选择文件；文件会复制到存储位置，完成待办时一并删除。单个 ≤ {size}MB，最多 {count} 个。添加和移除会立即保存。', { size: MAX_ATTACHMENT_MB, count: MAX_ATTACHMENTS_PER_TODO })}
          disabled={busy}
          onFiles={(files) => { void addFiles(files) }}
        />
        {error === '' ? null : <div className="ptodo-dialog-error">{error}</div>}
        <div className="ptodo-dialog-actions ptodo-detail-actions">
          <button type="button" className="ptodo-btn danger" disabled={busy} onClick={() => { void remove() }}>
            {t('删除')}
          </button>
          <button type="button" className="ptodo-btn" disabled={busy} onClick={complete}>
            {t('完成')}
          </button>
          <button type="button" className="ptodo-btn" disabled={busy} onClick={close}>
            {t('关闭')}
          </button>
          <button type="submit" className="ptodo-btn primary" disabled={busy || title.trim() === ''}>
            {t('保存')}
          </button>
        </div>
      </form>
      </Modal>
      {imagePreview === null
        ? null
        : (
            <ImagePreviewDialog
              src={imagePreview.src}
              name={imagePreview.name}
              onClose={() => setImagePreview(null)}
            />
          )}
    </>
  )
}

function storageErrorText(caught: unknown): string {
  const code = caught instanceof Error ? caught.message : String(caught)
  switch (code) {
    case 'path-empty':
    case 'path-relative':
      return t('请输入完整的绝对路径')
    case 'same-directory':
      return t('新位置和当前位置相同')
    case 'nested-directory':
      return t('新旧位置不能互相包含')
    case 'target-not-directory':
      return t('目标路径不是文件夹')
    case 'target-conflict':
      return t('目标文件夹里已经存在待办数据')
    case 'current-unavailable':
      return t('当前存储位置不可用')
    case 'copy-failed':
    case 'verify-failed':
      return t('复制或校验数据失败')
    case 'config-unavailable':
      return t('当前 DSH 版本不支持保存存储位置')
    case 'config-save-failed':
      return t('保存存储位置失败，已切回原位置')
    case 'migration-busy':
      return t('已有迁移正在进行')
    case 'active-runs':
    case 'storage-migrating':
      return t('请等待正在执行的待办结束')
    case 'storage-unsupported':
      return t('当前 DSH 版本不支持存储位置迁移')
    case 'dir-picker-unavailable':
    case 'dir-picker-failed':
      return t('无法打开目录选择器，请手动输入路径')
    default:
      return tp('切换存储位置失败：{error}', { error: code })
  }
}

function StorageDialog(props: { currentDir: string; onClose: () => void }): ReactElement {
  const [target, setTarget] = useState('')
  const [busy, setBusy] = useState(false)
  const [picking, setPicking] = useState(false)
  const [error, setError] = useState('')

  const close = (): void => {
    if (!busy && !picking) props.onClose()
  }

  const choose = async (): Promise<void> => {
    if (busy || picking) return
    setPicking(true)
    setError('')
    try {
      const picked = await todoStore.pickDataDir()
      if (picked !== null) setTarget(picked)
    } catch (caught) {
      setError(storageErrorText(caught))
    } finally {
      setPicking(false)
    }
  }

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    if (busy || picking) return
    const next = target.trim()
    if (next === '') {
      setError(t('请输入目标文件夹'))
      return
    }
    let succeeded = false
    setBusy(true)
    setError('')
    try {
      await todoStore.migrateStorage(next)
      succeeded = true
    } catch (caught) {
      setError(storageErrorText(caught))
    } finally {
      setBusy(false)
    }
    if (succeeded) props.onClose()
  }

  return (
    <Modal title={t('更改存储位置')} onClose={close}>
      <form className="ptodo-dialog-form" onSubmit={(event) => { void submit(event) }}>
        <div className="ptodo-field">
          <span className="ptodo-field-label">
              <FolderIcon size={13} />
              <span>{t('当前存储位置')}</span>
            </span>
          <div className="ptodo-storage-path" title={props.currentDir}>
            {props.currentDir === '' ? '—' : props.currentDir}
          </div>
        </div>
        <div className="ptodo-field">
          <span className="ptodo-field-label">
              <FolderIcon size={13} />
              <span>{t('目标文件夹')}</span>
            </span>
          <div className="ptodo-storage-picker">
            <input
              className="ptodo-input"
              value={target}
              onChange={(event) => setTarget(event.target.value)}
              placeholder={t('输入文件夹路径')}
              disabled={busy}
            />
            <button
              type="button"
              className="ptodo-btn"
              onClick={() => { void choose() }}
              disabled={busy || picking}
            >
              {t('选择文件夹…')}
            </button>
          </div>
        </div>
        <div className="ptodo-storage-hint">
          {t('将把整个数据文件夹复制到新位置，包含 todos.json、备份和其他文件；旧文件夹会保留。迁移前请等待正在执行的待办结束，迁移过程中会暂停写入。')}
        </div>
        <div className="ptodo-storage-hint">
          {t('选择盘符根目录时会自动使用该盘下的 personal-todo 文件夹。')}
        </div>
        {error === '' ? null : <div className="ptodo-dialog-error">{error}</div>}
        <div className="ptodo-dialog-actions">
          <button type="button" className="ptodo-btn" onClick={close} disabled={busy || picking}>{t('取消')}</button>
          <button type="submit" className="ptodo-btn primary" disabled={busy || picking || target.trim() === ''}>
            {busy ? t('正在迁移…') : t('迁移')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export function TodoPanel(props: { onClose?: () => void }): ReactElement {
  useT() // 订阅主界面语言切换
  const { data, error, activeReminders } = useSyncExternalStore(todoStore.subscribe, todoStore.getSnapshot)
  const [addOpen, setAddOpen] = useState(false)
  const [tagOpen, setTagOpen] = useState(false)
  const [reminderOpen, setReminderOpen] = useState(false)
  const [storageOpen, setStorageOpen] = useState(false)
  const [detailTodoId, setDetailTodoId] = useState<string | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(true)
  const [tagError, setTagError] = useState('')
  const [reminderError, setReminderError] = useState('')
  const [notifyBusy, setNotifyBusy] = useState(false)
  const [notifyMessage, setNotifyMessage] = useState('')
  const [, setNotificationTick] = useState(0)

  useEffect(() => {
    void todoStore.refresh()
  }, [])

  const pending = (data?.todos ?? []).filter((todo) => !todo.done)
  const tags = data?.settings.tags ?? DEFAULT_TODO_SETTINGS.tags
  const reminderOptions = data?.settings.reminderOptions ?? DEFAULT_REMINDER_OPTIONS
  const currentDir = data?.dataDir ?? ''
  const detailTodo = detailTodoId === null
    ? undefined
    : data?.todos.find((todo) => todo.id === detailTodoId && !todo.done)
  const detailReminder = detailTodo === undefined
    ? undefined
    : activeReminders.find((reminder) => reminder.todoId === detailTodo.id)
  const snoozeMinutes = data?.settings.snoozeMinutes ?? DEFAULT_TODO_SETTINGS.snoozeMinutes
  const notificationPermission: NotificationPermission | 'unsupported' =
    typeof Notification === 'undefined' ? 'unsupported' : Notification.permission
  const hostNotifications = data?.hostNotifications === true
  const notifyOn = hostNotifications || notificationPermission === 'granted'

  const deleteTag = async (item: string): Promise<void> => {
    setTagError('')
    const current = todoStore.getSnapshot().data?.settings.tags ?? tags
    try {
      await todoStore.setTags(current.filter((tag) => tag !== item))
    } catch (caught) {
      const code = caught instanceof Error ? caught.message : String(caught)
      setTagError(code === 'tag-in-use' ? t('该标签仍被未完成的待办使用，不能删除') : tp('保存失败：{error}', { error: code }))
    }
  }

  const deleteReminderOption = async (minutes: number): Promise<void> => {
    setReminderError('')
    const current = todoStore.getSnapshot().data?.settings.reminderOptions ?? reminderOptions
    try {
      await todoStore.setReminderOptions(current.filter((item) => item !== minutes))
    } catch (caught) {
      setReminderError(tp('保存失败：{error}', { error: caught instanceof Error ? caught.message : String(caught) }))
    }
  }

  const requestNotifications = async (): Promise<void> => {
    if (typeof Notification === 'undefined') return
    try {
      await Notification.requestPermission()
    } catch {
      // 请求失败时状态不变，用户可在浏览器/系统设置里手动允许。
    }
    setNotificationTick((tick) => tick + 1)
  }

  const testNotification = async (): Promise<void> => {
    if (notifyBusy) return
    setNotifyMessage('')
    setNotifyBusy(true)
    const tryWeb = async (): Promise<void> => {
      if (typeof Notification === 'undefined') {
        setNotifyMessage(t('当前环境不支持系统通知'))
        return
      }
      if (Notification.permission === 'default') {
        await Notification.requestPermission().catch(() => { /* 拒绝静默 */ })
        setNotificationTick((tick) => tick + 1)
      }
      if (Notification.permission !== 'granted') {
        setNotifyMessage(Notification.permission === 'denied' ? t('系统通知已阻止') : t('未开启'))
        return
      }
      try {
        const notice = new Notification(t('待办提醒'), {
          body: t('这是 ToDoList 的系统通知测试。'),
          silent: true,
        })
        notice.onclick = () => {
          window.focus()
          notice.close()
        }
        setNotifyMessage(t('已发送测试通知'))
      } catch {
        setNotifyMessage(t('系统通知发送失败'))
      }
    }
    try {
      const result = await todoStore.notifyTest()
      if (result.backend === 'host') {
        setNotifyMessage(result.sent ? t('已发送测试通知') : t('系统通知发送失败'))
        return
      }
      await tryWeb()
    } catch (caught) {
      if (hostNotifications) {
        setNotifyMessage(tp('系统通知发送失败：{error}', { error: caught instanceof Error ? caught.message : String(caught) }))
        return
      }
      await tryWeb()
    } finally {
      setNotifyBusy(false)
    }
  }

  const renderItem = (todo: TodoItem): ReactElement => {
    const openDetail = (): void => setDetailTodoId(todo.id)
    return (
      <div
        key={todo.id}
        className="ptodo-item"
        role="button"
        tabIndex={0}
        onClick={openDetail}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return
          if (event.key !== 'Enter' && event.key !== ' ') return
          event.preventDefault()
          openDetail()
        }}
      >
        <div className="ptodo-item-main">
          <div className="ptodo-item-title">{todo.title}</div>
          {todo.note === '' ? null : <div className="ptodo-item-note">{todo.note}</div>}
          {todo.tag === undefined || todo.tag === ''
            ? null
            : <span className={`ptodo-tag-chip ${tagToneClass(todo.tag, tags)}`}>{todo.tag}</span>}
        </div>
        <div className="ptodo-actions">
          <button type="button" className="ptodo-btn primary" onClick={(event) => { event.stopPropagation(); void todoStore.completeTodo(todo) }}>
            {t('完成')}
          </button>
          <button type="button" className="ptodo-btn danger" onClick={(event) => { event.stopPropagation(); void todoStore.removeTodo(todo.id) }}>
            {t('删除')}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="ptodo-panel ptodo-panel-simple">
      <div className="ptodo-header ptodo-header-simple">
        <h2 className="ptodo-title ptodo-title-simple">ToDoList</h2>
      </div>
      <div className="ptodo-body">
        <section className="ptodo-todos-section">
          <div className="ptodo-section-label">
            <ClipboardIcon size={16} />
            <span>{t('个人待办')}</span>
          </div>
          <button type="button" className="ptodo-add-btn" onClick={() => setAddOpen(true)}>
            <PlusIcon size={15} />
            <span>{t('添加代办')}</span>
          </button>
          <div className="ptodo-list ptodo-list-scroll">
            {pending.length === 0
              ? (
                  <div className="ptodo-empty">
                    <ClipboardIcon size={28} />
                    <span>{t('暂无待办')}</span>
                  </div>
                )
              : pending.map(renderItem)}
          </div>
          {data?.warning === undefined && error === null
            ? null
            : <div className="ptodo-alert">{error ?? data?.warning}</div>}
        </section>
        <section
          className="ptodo-settings-section"
          data-collapsed={settingsOpen ? undefined : 'true'}
        >
          <button
            type="button"
            className="ptodo-settings-toggle"
            aria-expanded={settingsOpen}
            onClick={() => setSettingsOpen((open) => !open)}
          >
            <span className="ptodo-settings-icon" aria-hidden="true">
              <SettingsIcon size={15} />
            </span>
            <span className="ptodo-settings-title">{t('设置')}</span>
            <span className="ptodo-settings-chevron" aria-hidden="true">
              {settingsOpen ? <ChevronDownIcon size={14} /> : <ChevronRightIcon size={14} />}
            </span>
          </button>
          {settingsOpen
            ? (
                <div className="ptodo-settings-content">
                  <div className="ptodo-setting-row">
                    <div className="ptodo-setting-head">
                      <span className="ptodo-setting-name">
                        <TagIcon size={14} />
                        <span>{t('标签')}</span>
                      </span>
                      <button type="button" className="ptodo-link-btn" onClick={() => setTagOpen(true)}>
                        <PlusIcon size={12} />
                        <span>{t('添加')}</span>
                      </button>
                    </div>
                    <div className="ptodo-tag-list">
                      {tags.map((item) => (
                        <span
                          key={item}
                          className={`ptodo-tag-chip ${tagToneClass(item, tags)}`}
                        >
                          {item}
                          <button
                            type="button"
                            className="ptodo-tag-remove"
                            title={t('删除')}
                            onClick={() => { void deleteTag(item) }}
                          >
                            <CloseIcon size={10} />
                          </button>
                        </span>
                      ))}
                    </div>
                    {tagError === '' ? null : <div className="ptodo-settings-error">{tagError}</div>}
                  </div>
                  <div className="ptodo-setting-row">
                    <div className="ptodo-setting-head">
                      <span className="ptodo-setting-name">
                        <ClockIcon size={14} />
                        <span>{t('提醒时间')}</span>
                      </span>
                      <button type="button" className="ptodo-link-btn" onClick={() => setReminderOpen(true)}>
                        <PlusIcon size={12} />
                        <span>{t('添加')}</span>
                      </button>
                    </div>
                    <div className="ptodo-tag-list">
                      {reminderOptions.map((minutes) => (
                        <span key={minutes} className="ptodo-reminder-chip">
                          {reminderOptionLabel(minutes)}
                          <button
                            type="button"
                            className="ptodo-tag-remove"
                            title={t('删除')}
                            onClick={() => { void deleteReminderOption(minutes) }}
                          >
                            <CloseIcon size={10} />
                          </button>
                        </span>
                      ))}
                    </div>
                    {reminderError === '' ? null : <div className="ptodo-settings-error">{reminderError}</div>}
                  </div>
                  <div className="ptodo-setting-row">
                    <div className="ptodo-setting-head">
                      <span className="ptodo-setting-name">
                        <BellIcon size={14} />
                        <span>{t('系统通知')}</span>
                      </span>
                      <div className="ptodo-setting-actions">
                        {!hostNotifications && notificationPermission === 'default'
                          ? (
                              <button type="button" className="ptodo-link-btn" onClick={() => { void requestNotifications() }}>
                                {t('开启系统通知')}
                              </button>
                            )
                          : null}
                        <button
                          type="button"
                          className="ptodo-link-btn"
                          disabled={notifyBusy}
                          onClick={() => { void testNotification() }}
                        >
                          {t('测试通知')}
                        </button>
                      </div>
                    </div>
                    <div className="ptodo-setting-value">
                      <span className="ptodo-status-dot" data-on={notifyOn ? 'true' : undefined} />
                      <span>
                        {hostNotifications
                          ? t('已开启')
                          : notificationPermission === 'granted'
                            ? t('已开启')
                            : notificationPermission === 'denied'
                              ? t('系统通知已阻止')
                              : notificationPermission === 'unsupported'
                                ? t('当前环境不支持系统通知')
                                : t('未开启')}
                      </span>
                    </div>
                    {notifyMessage === '' ? null : <div className="ptodo-settings-note">{notifyMessage}</div>}
                  </div>
                  <div className="ptodo-setting-row">
                    <div className="ptodo-setting-head">
                      <span className="ptodo-setting-name">
                        <FolderIcon size={14} />
                        <span>{t('存储位置')}</span>
                      </span>
                      <div className="ptodo-setting-actions">
                        <button
                          type="button"
                          className="ptodo-link-btn"
                          onClick={() => { void todoStore.openDataDir() }}
                        >
                          {t('打开')}
                        </button>
                        <button type="button" className="ptodo-link-btn" onClick={() => setStorageOpen(true)}>
                          {t('更改…')}
                        </button>
                      </div>
                    </div>
                    <div className="ptodo-storage-path" title={currentDir}>
                      {currentDir === '' ? '—' : currentDir}
                    </div>
                  </div>
                </div>
              )
            : null}
        </section>
      </div>
      {addOpen
        ? (
            <AddTodoDialog
              tags={tags}
              reminderOptions={reminderOptions}
              hostNotifications={hostNotifications}
              onClose={() => setAddOpen(false)}
            />
          )
        : null}
      {tagOpen ? <AddTagDialog tags={tags} onClose={() => setTagOpen(false)} /> : null}
      {reminderOpen ? <AddReminderDialog options={reminderOptions} onClose={() => setReminderOpen(false)} /> : null}
      {storageOpen ? <StorageDialog currentDir={currentDir} onClose={() => setStorageOpen(false)} /> : null}
      {detailTodo === undefined
        ? null
        : (
            <TodoDetailDialog
              key={detailTodo.id}
              todo={detailTodo}
              tags={tags}
              activeReminder={detailReminder}
              snoozeMinutes={snoozeMinutes}
              onClose={() => setDetailTodoId(null)}
            />
          )}
    </div>
  )
}
