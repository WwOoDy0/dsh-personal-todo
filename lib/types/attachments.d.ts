/**
 * 附件文件存储：文件统一放在 `<数据目录>/attachments/<待办ID>/` 下，随存储位置迁移一起复制。
 * 手动移除/删除待办时移动到这个目录的 `trash/attachments/`（不物理删除）；
 * 完成待办则按用户要求永久删除该待办的附件。
 * @module dsh-personal-todo/attachments
 */
/** 清理展示文件名：去掉路径和不可见字符，保留中文等正常字符。 */
export declare function sanitizeAttachmentDisplayName(raw: unknown): string;
/** 清洗 MIME；只用于 content-type 头，不能含换行。 */
export declare function normalizeAttachmentMime(raw: unknown): string;
/** 生成安全的存储文件名：`<附件id>-<清理后的原文件名>`。 */
export declare function makeStoredAttachmentName(id: string, displayName: string): string;
/** 防止从数据文件里读入的 storedName 跳出附件目录。 */
export declare function isSafeStoredName(name: string): boolean;
export declare function attachmentRoot(dataDir: string): string;
export declare function attachmentTodoDir(dataDir: string, todoId: string): string;
export declare function attachmentTrashDir(dataDir: string): string;
export declare function attachmentFilePath(dataDir: string, todoId: string, storedName: string): string;
/** 写入附件（先写临时文件再重命名，避免写一半的附件被读走）。 */
export declare function writeAttachmentFile(dataDir: string, todoId: string, storedName: string, data: Buffer): void;
export declare function readAttachmentFile(dataDir: string, todoId: string, storedName: string): Buffer;
/** 移除一个附件：移到 trash/attachments/ 而不是物理删除。 */
export declare function moveAttachmentToTrash(dataDir: string, todoId: string, storedName: string): void;
/** 删除待办时把整个附件目录移到回收区（保留原始文件，不物理删除）。 */
export declare function moveTodoAttachmentsToTrash(dataDir: string, todoId: string): void;
/**
 * 完成待办时永久删除该待办复制的附件（用户明确要求）。
 * 只删本插件附件目录下这个待办的文件夹，不碰原文件。
 */
export declare function deleteTodoAttachmentFiles(dataDir: string, todoId: string): void;
