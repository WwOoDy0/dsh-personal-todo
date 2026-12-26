# dsh-personal-todo

> TodoReminderCustom: a source-level fork of [Meltllsy/dsh-todo-reminder](https://github.com/Meltllsy/dsh-todo-reminder) v0.5.3 (Apache-2.0, upstream LICENSE and attribution retained). This fork uses an independent identity: package `dsh-personal-todo`, cordis plugin id `personal-todo`, API prefix `/api/personal-todo` (alias `/api/ptodo`), `ptodo_*` agent tools, and default data directory `$DSH_HOME/personal-todo` (movable to another drive/folder from settings).

**A global personal to-do list for DSH.** A **Todo** tab in the right sidebar, **not opened automatically**; open it from the peer **ToDoList** entry on the right-sidebar guide when needed, after which the conversation column stays centred and yields the right column; the lean ToDoList page supports title, note and tag (Mail / Daily / custom), with completed items hidden — one list, shared by every session and every project. Data lives under the default `$DSH_HOME/personal-todo` and can be moved as a whole to another drive/folder from settings. **Due reminders, execution and other host features remain in the background; their UI can be reopened when needed; attachments are copied into the current data directory and deleted with the todo when it is completed.**

![license](https://img.shields.io/badge/license-Apache--2.0-blue)
![dsh](https://img.shields.io/badge/dsh-%3E%3D0.2.2-blue)

## Screenshots

| ToDoList entry on the right-sidebar guide | Empty list and settings |
| --- | --- |
| ![ToDoList entry on the right-sidebar guide](docs/images/guide-entry.png) | ![Empty list and settings](docs/images/todo-empty.png) |

| Add todo dialog | Todo list |
| --- | --- |
| ![Add todo dialog](docs/images/todo-add-dialog.png) | ![Todo list and settings](docs/images/todo-list.png) |

## Install

This repository is a source-level fork with package name `dsh-personal-todo`; **it is not published to npm**. Download `dsh-personal-todo-<version>.tgz` from [Releases](https://github.com/WwOoDy0/dsh-personal-todo/releases) and run `dsh plugin --profile desktop add <downloaded .tgz path>`. Build from the project root with `pnpm install && pnpm run build && pnpm run build:client` (or `pnpm pack` to produce an installable archive); from source, run `dsh plugin --profile desktop add link:<clone dir>`.

## What it does

- **Right-sidebar Todo tab**: **not opened automatically**. Open and expand the Todo tab from the peer **ToDoList** entry on the DSH right-sidebar guide page (the conversation header's **Open sidebar** button) when needed; the conversation column stays centred and yields the right column. Resize, collapse and fullscreen use DSH's native right-sidebar controls. After closing the Todo tab, reopen it from the same guide. Pages without a session (welcome, settings) do not show the sidebar.
- **Lean ToDoList page**: fixed title; the todo list fills the remaining height and scrolls internally; the whole page uses local line-SVG icons; the bottom settings section (gear icon + **Settings**) can be collapsed or expanded by clicking its header and is capped at one third of the panel; **Add todo** opens a dialog for title / tag / reminder / note; tags default to Mail and Daily, with **Add** for custom tags, each tag shown in its own colour, and a remove icon deletes a tag (blocked while an unfinished todo uses it); completed items are hidden for now; clicking a todo card opens the **Details** dialog to view/edit its title, tag and note, and snooze an active reminder. Todo cards size to their content and do not show attachments; attachments appear only in Details, where images open in an in-app large preview. Both the Add dialog and the Details dialog support attachments: paste images or choose files from your computer; files are copied to the current data directory's attachments/<todoId>/ and originals stay put; 20MB per file and at most 20 per todo; attachments can be removed from Details (files move to the data directory's trash/attachments/), and completing the todo permanently deletes these copies. Settings lets you configure reminder times (default: 1/2/3 hours later; add or remove values in minutes/hours/days), view notification status and use **Test notification** (on Windows the host sends system notifications directly; no page permission is needed).
- **Due reminders (repeat hourly)**: the host scans every 5 seconds; on Windows the host raises a silent **Windows Toast** directly (minimized or closed window makes no difference), while other platforms still use a silent page notification; the in-window reminder toast has been removed. After the first reminder, an unfinished todo is reminded every hour until it is completed.
- **Eight agent tools**: `ptodo_add`, `ptodo_list`, `ptodo_complete`, `ptodo_snooze`, `ptodo_delete`, `ptodo_run`, `ptodo_exec_status`, `ptodo_cancel_exec` — say "remind me to send the weekly report in 20 minutes" and it is recorded.
- **The data is yours**: export JSON / export Markdown / de-duplicated import / 7 daily snapshots / `calendar.ics` subscription.
- **Movable storage**: the settings section shows the current data directory; **Change…** opens the DSH directory picker or accepts a typed path. Migration copies the entire data directory and verifies it, keeps the old directory, saves the location through plugin config, and rolls back on failure.

> **Lean UI since 0.5.0 (adjusted in 0.7.0 / 0.8.0 / 0.8.1 / 0.8.4 / 0.8.5 / 0.8.6 / 0.8.7 / 0.8.8)**: the todo page keeps the list, tags, add dialog, reminder-time settings, notification status and test. 0.8.0 adds attachments and a Details dialog and has the host send system notifications directly (Windows Toast, silent); 0.8.1 restores content-sized todo cards and adds in-app image preview; 0.8.4 unifies line-SVG icons, settings rows and dialog layout; 0.8.5 opens Details by clicking a todo card (the Details button is removed), makes Delete red with a red hover border, and aligns the settings header with its rows; 0.8.6 adds plugin display metadata (locale / icon) and release configuration, with no UI changes; 0.8.7 switches the release metadata to WwOoDy0 and drops the upstream companion-plugin links, with no UI changes; 0.8.8 switches publishing to GitHub Release tarballs without requiring npm; reminder sound is still removed; the advanced execution / import-export / ICS UI remains hidden; host capabilities, old data and agent tools remain.

## Hand it to an agent

Bind an execution config (workspace / preset / permission / extra instructions) to a todo, then hand it over when it fires:

- **Execution stays on the host**: the lean page no longer shows a *Hand to agent* button; use the `ptodo_run` agent tool to run a todo with an execution binding. The session is created in the **host process**, so it keeps running with the page closed.
- **It writes back**: on finish the todo is completed and a one-line summary is stored; on failure the todo stays open with the reason recorded — **click again to rerun**, no extra switch needed.
- **Visible state**: the row shows running / done / failed / cancelled, offers cancel while running and open-session after it finishes.
- **No surprise spend**: firing never auto-runs — you click. Daily cap 20. Todos pinned to **danger-full-access must be confirmed first**; the token is issued by the host, single-use and expires in 2 minutes, and a boolean in the request body is ignored.
- **Idempotent**: the same todo at the same due time never starts twice; success completes it; failure can be retried.
- Needs DSH **0.2.2+** (`sessionController`). On older hosts todos and reminders still work; execution reports "not supported" explicitly.

## Limits (up front)

1. **Reminders need the DSH process running.** Due-ness is decided in the host (every 5 s). On Windows system notifications are also sent by the host directly (Windows Toast), so minimizing or closing the window makes no difference; reminders due while DSH is fully exited are not shown, and on the next start only those due within the last 30 minutes are replayed (older ones only count). Non-Windows platforms still use page notifications, so at least one UI must be connected. Hourly repeats follow the same window.
2. **Each reminder is shown once.** On Windows the host sends the system notification directly; on other platforms a page claims it, and if that window is closed without acting the lease expires after **10 minutes** and another window can claim it.
3. **All reminders are silent.** Nothing plays in the window and system notifications are silent too; legacy custom mp3 files are no longer played.
4. **~5 second precision.** A 09:00 reminder may arrive between 09:00:00 and 09:00:05.
5. **Notification permission.** On Windows the host raises Windows Toast directly, independent of browser notification permission; settings has a **Test notification** button. Other platforms still use page Notification, which must be enabled in settings if it was denied.
6. **All times use the host's local timezone.** Due times come from reminder options in the Add dialog (relative to now) or from agent/API times and are evaluated on the host; reminders inside a DST jump can shift or be skipped (avoid 02:00–03:00). The daily cap resets at host-local midnight.
7. **Local only.** No network, no sync. The data directory can be moved to a chosen drive/folder from settings; move machines by copying the whole data directory, or use export/import.
8. **"Closed page" is not "quit the app".** Execution runs in the host, so closing windows/tabs is fine; **quitting DSH** ends the host and marks a running job failed (todo stays open). A **network outage on the host machine** fails it too — the model call needs the network.
9. **`permission` is a record, not a lever.** The session is created with the host's own default permission; only `danger-full-access` forces an explicit confirmation.
10. **The right sidebar only appears on conversation pages.** It is a per-session docking surface, so welcome/settings and other session-less pages do not show it; when the window is narrower than 768px, opening the sidebar makes DSH show it fullscreen.
11. **Attachments are copies, not links.** A pasted or chosen file is copied to the current data directory's `attachments/<todoId>/`; the original stays where it is. 20MB per file and at most 20 per todo. Removing an attachment or deleting a todo moves files to `<data dir>/trash/attachments/`; completing the todo permanently deletes these copies. Data-directory migration copies `attachments/` along with the rest.

## Data and endpoints

Paths below are relative to the current data directory; the default is `$DSH_HOME/personal-todo` and can be moved from settings.

| Item | Where |
|---|---|
| Current data directory | `dataDir` in `GET /api/personal-todo/state` (default `$DSH_HOME/personal-todo`) |
| Data file | `<data dir>/todos.json` (todos + reminder events + runs + settings, atomic writes) |
| Previous version | `<data dir>/todos.json.bak` (written before each save) |
| Daily snapshot | `<data dir>/backups/todos-YYYY-MM-DD.json` (keeps the last 7) |
| Corrupt / dropped | unparsable file → `todos.json.corrupt-<stamp>`; entries that fail validation → the whole original is kept as `todos.json.dropped-<stamp>.json` |
| Legacy custom sound | `<data dir>/sound.{mp3,wav,ogg,m4a}` (kept, not played since 0.7.0) |
| Attachments | `<data dir>/attachments/<todoId>/<stored name>` (copied from the original; the original stays where it is; the todo's attachment directory is permanently deleted on completion) |
| Attachment trash | `<data dir>/trash/attachments/` (manual removal or todo deletion moves files here; no physical delete) |
| Attachment API | `POST /api/personal-todo/attachment/upload?todoId=&name=` (raw binary, ≤20MB); `GET/HEAD /api/personal-todo/attachment/file?todoId=&attachmentId=`; `POST /api/personal-todo/attachment/delete` |
| Notification test | `POST /api/personal-todo/notify/test` |
| Read state | `GET /api/personal-todo/state` |
| Live stream | `GET /api/personal-todo/events` (SSE) |
| Mutations | `POST /api/personal-todo/{add,update,delete,complete,snooze,dismiss-reminder,set-settings}` |
| Storage migration | `POST /api/personal-todo/storage/migrate` (body `{"targetDir":"..."}`; old directory kept) |
| Execution | `POST /api/personal-todo/exec/{start,cancel}`, `GET /api/personal-todo/exec/runs?id=` |
| Export / import | `GET /api/personal-todo/export?format=json\|md`, `POST /api/personal-todo/import` (dedupe on `id + createdAt`) |
| Calendar | `GET /api/personal-todo/calendar.ics` (open todos with a due time → VEVENT + VALARM) |

`/api/ptodo/*` is a runtime alias of `/api/personal-todo/*`, completed at registration time; both are equivalent.
Every mutating route sits behind a same-origin fence: loopback Host (or one listed in `connection.trustedHosts`) and `sec-fetch-site` other than `cross-site`.

`set-settings` now accepts `reminderOptions` (array of minutes; an empty array may be saved); `tags` may be emptied; deleting a tag still used by an unfinished todo is rejected with 400 `tag-in-use`.

### Schema and migration

`todos.json` carries `schemaVersion` (currently **6**). An older file (no field = v1) is migrated step by step and written back atomically, with the original kept as `todos.json.pre-v<old>.bak`.
Reading a file from a **newer** plugin puts the store in **read-only mode**: it renders, but refuses every write with a reason instead of dropping unknown fields.

### Storage location

The default data directory is `$DSH_HOME/personal-todo`. The todo settings show the current path; **Change…** uses the DSH directory picker, or you can type a path in the dialog.

- Migration **copies the whole data directory** to the new location (`todos.json`, `.bak`, `backups/`, `attachments/`, custom sound, execution workspace) and verifies every file with SHA-256; the old directory stays as a backup.
- A target directory that already has `todos.json` is refused; writes pause during migration; migration is refused while an execution run is active.
- The location is stored as DSH plugin config `dataDir` (volatile, empty = default) through configEditor; a failed config save switches back to the old directory.

### Calendar subscription

Add a subscribed calendar pointing at `http://127.0.0.1:<port>/api/personal-todo/calendar.ics`.
The system calendar refreshes it, so **reminders fire without any page open** — as long as the host runs and the machine is awake.

## Compatibility

DSH moves fast and a plugin leans on internal points (service names, event names, class names, route prefixes). The repo ships a checker:

```bash
npm run check:compat                         # check the locally installed DSH
node scripts/check-compat.mjs --from <dir>   # check a given directory (CI)
```

| Area | 0.2.0-rc.2 | 0.2.1-alpha.2 | 0.2.2+ |
|---|---|---|---|
| Todos / reminders / persistent right-sidebar tab | ✅ | ✅ | ✅ |
| Hand to agent | ❌ no `sessionController` | ❌ same | ✅ |
| 15 internal dependency checks | 15/15 | 15/15 | 15/15 |

`check:compat` only verifies **string contracts** and prints `n/15 passed, k skipped, m failed`; a skip means the package was outside the scanned range and is **not** a pass. Execution, storage migration, backups, export/import, ICS, reminder scheduling, tag deletion, attachments and security are covered by the 10 suites under `test/`.

## Development

```bash
npm install
npm run build        # host half: tsc → lib/
npm run build:client # client half: tsdown → lib/client.js
npm run typecheck
npm test             # 10 suites, 283 assertions, zero dependencies
npm run test:i18n    # dictionary coverage for source keys
```

The host half depends on `node:` builtins and `@deepseek-ai/schemastery` (peer dependency, config schema); the client half is bundled into a ModuleLoader package and borrows React from the host.
Install from source: `git clone`, then `dsh plugin --profile desktop add link:<clone-dir>` (the repo ships `lib/`).

Covered by tests: schema migration and read-only mode, backup rotation, ICS generation, export/import routes, tag deletion and reminder options, hourly reminder scheduling, attachments (copy / removal to trash / permanent deletion on complete and update done / HTTP upload, read and delete / host notification XML), the execution loop (idempotency / daily cap / confirm token / cancel / summary extraction), storage-location migration (whole-directory copy verification / switching / config-failure rollback / routes), and security (same-origin fence / tokens / rerun semantics).

If `todos.json` still holds `settings.attention` / `settings.ball` from the old combined plugin, this one ignores them.

## License

Apache-2.0
