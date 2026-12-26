/**
 * 宿主侧系统通知：Windows 上用 PowerShell 调 WinRT Toast，不依赖网页 Notification 权限。
 *
 * 之前用浏览器 `new Notification()` 在 DSH 的 Electron 窗口里到点不显示；宿主直接发
 * Windows Toast 更可靠，静音（用户明确要求提醒不要声音）。其他平台仍交给网页通知，
 * 所以这里只在 Windows 且能找到 Windows PowerShell 时声明 available。
 * @module dsh-personal-todo/notifier
 */
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
/** DSH 桌面端在开始菜单里的 AUMID（实测快捷方式与 Get-StartApps 都是它）。 */
const DSH_AUMID = 'electron.app.DeepSeek Harness';
function xmlText(value, maxLength) {
    const clean = value
        .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
        .replace(/[\r\n]+/g, ' ')
        .trim()
        .slice(0, maxLength);
    return clean
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}
/** 生成 Windows Toast XML（暂不提供点击跳转，只负责把提醒显示出来）。 */
export function buildToastXml(notification) {
    const title = xmlText(notification.title, 160);
    const body = notification.body === undefined ? '' : xmlText(notification.body, 280);
    return [
        '<toast>',
        '<visual><binding template="ToastGeneric">',
        `<text>${title}</text>`,
        body === '' ? '' : `<text>${body}</text>`,
        '</binding></visual>',
        '<audio silent="true"/>',
        '</toast>',
    ].join('');
}
/** 把 Toast XML 放进只读的 PowerShell 命令里（内容 base64 传入，避免引号注入）。 */
export function buildToastScript(xml) {
    const xmlBase64 = Buffer.from(xml, 'utf8').toString('base64');
    return [
        "$ErrorActionPreference = 'Stop'",
        'try {',
        '  [Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime] | Out-Null',
        '  [Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType = WindowsRuntime] | Out-Null',
        '  $doc = [Windows.Data.Xml.Dom.XmlDocument]::new()',
        "  $doc.LoadXml([Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('" + xmlBase64 + "')))",
        '  $toast = [Windows.UI.Notifications.ToastNotification]::new($doc)',
        "  $notifier = [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier('" + DSH_AUMID + "')",
        '  $notifier.Show($toast)',
        '  exit 0',
        '} catch {',
        '  [Console]::Error.WriteLine($_.Exception.Message)',
        '  exit 1',
        '}',
    ].join('\n');
}
/** 创建宿主侧系统通知器；非 Windows 或缺少 Windows PowerShell 时 available=false。 */
export function createSystemNotifier() {
    if (process.platform !== 'win32') {
        return { available: false, notify: () => Promise.resolve(false) };
    }
    const systemRoot = process.env.SystemRoot ?? process.env.windir ?? 'C:\\Windows';
    const powershell = join(systemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
    if (!existsSync(powershell)) {
        console.warn('[dsh-personal-todo] 找不到 Windows PowerShell，系统提醒改用网页通知:', powershell);
        return { available: false, notify: () => Promise.resolve(false) };
    }
    return {
        available: true,
        notify: (notification) => new Promise((resolve) => {
            let xml;
            let script;
            try {
                xml = buildToastXml(notification);
                script = buildToastScript(xml);
            }
            catch (error) {
                console.warn('[dsh-personal-todo] 构造 Windows Toast 失败:', error);
                resolve(false);
                return;
            }
            const encoded = Buffer.from(script, 'utf16le').toString('base64');
            execFile(powershell, ['-NoLogo', '-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', encoded], { windowsHide: true, timeout: 15_000, encoding: 'utf8' }, (error, _stdout, stderr) => {
                if (error) {
                    console.warn('[dsh-personal-todo] Windows Toast 发送失败:', error.message, String(stderr).trim());
                    resolve(false);
                    return;
                }
                resolve(true);
            });
        }),
    };
}
//# sourceMappingURL=notifier.js.map