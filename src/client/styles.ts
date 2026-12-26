/**
 * 客户端样式：一段 CSS 字符串（apply 时注入 <style>），配色走 dsh 的
 * --dsw-alias-* token，自动适配明暗主题与皮肤。类名统一 ptodo- 前缀、只挂在外壳座位内，不污染 shell。
 * @module dsh-personal-todo/client/styles
 */

import type { ReminderStyle } from '../types.ts'

export const STYLE_META: Record<ReminderStyle, { label: string; icon: string }> = {
  info: { label: '提醒', icon: 'ℹ️' },
  success: { label: '纪念', icon: '✅' },
  warning: { label: '注意', icon: '⚠️' },
  danger: { label: '紧急', icon: '🚨' },
}

export const TODO_CSS = `/* --- 右侧栏 tab 正文：占满右栏可用高度，内部滚动交给列表 ------------------ */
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
`

/** 注入样式（幂等）。 */
export function injectStyles(): void {
  // 旧节点必须换掉：早期写成「已存在就 return」，升级后新 CSS 永远注入不进去，
  // 入口便退回浏览器默认 button 样式（侧边栏灰底方块就是这个原因）。
  document.querySelectorAll('style[data-dsh-personal-todo-css]').forEach((el) => el.remove())
  const style = document.createElement('style')
  style.dataset.dshPersonalTodoCss = ''
  style.textContent = TODO_CSS
  document.head.appendChild(style)
}
