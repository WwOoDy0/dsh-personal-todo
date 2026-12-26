/**
 * 宿主侧系统通知：Windows 上用 PowerShell 调 WinRT Toast，不依赖网页 Notification 权限。
 *
 * 之前用浏览器 `new Notification()` 在 DSH 的 Electron 窗口里到点不显示；宿主直接发
 * Windows Toast 更可靠，静音（用户明确要求提醒不要声音）。其他平台仍交给网页通知，
 * 所以这里只在 Windows 且能找到 Windows PowerShell 时声明 available。
 * @module dsh-personal-todo/notifier
 */
/** 一条系统通知。 */
export interface SystemNotification {
    title: string;
    body?: string;
}
/** 宿主侧系统通知能力。 */
export interface SystemNotifier {
    readonly available: boolean;
    notify(notification: SystemNotification): Promise<boolean>;
}
/** 生成 Windows Toast XML（暂不提供点击跳转，只负责把提醒显示出来）。 */
export declare function buildToastXml(notification: SystemNotification): string;
/** 把 Toast XML 放进只读的 PowerShell 命令里（内容 base64 传入，避免引号注入）。 */
export declare function buildToastScript(xml: string): string;
/** 创建宿主侧系统通知器；非 Windows 或缺少 Windows PowerShell 时 available=false。 */
export declare function createSystemNotifier(): SystemNotifier;
