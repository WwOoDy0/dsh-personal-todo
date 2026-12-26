/**
 * dsh-personal-todo host 半 —— 挂载 TodoService、HTTP 路由（含 SSE 推送）、定时调度、
 * agent 工具与 systemPrompt 公告。
 *
 * 本插件是**全局个人待办**：一份清单、与 DSH 会话无关，不监听任何 session 事件。
 * host 半只依赖 node: 内置模块与 @deepseek-ai/schemastery（配置 schema）。
 * @module dsh-personal-todo
 */
import z from '@deepseek-ai/schemastery';
/** host 上下文最小接口（webServer / timer / tools / systemPrompt 由 cordis 注入）。 */
export interface TodoHostContext {
    webServer: {
        register(route: {
            kind: 'exact' | 'prefix';
            path: string;
            handler: unknown;
        }): () => void;
    };
    interval(callback: () => void, ms: number): () => void;
    effect(fn: () => (() => void) | void, label?: string): () => void;
    tools: {
        register(definition: unknown): () => void;
    };
    systemPrompt?: {
        section(opts: {
            name: string;
            order: number;
            text: string;
        }): () => void;
    };
    /** 惰性取服务（sessionController 只在 0.2.2+ 存在，取不到就走降级）。 */
    get?<T>(name: string): T | undefined;
    /** 当前插件 fiber；entry 用于 configEditor 写回本插件的 profile 配置。 */
    fiber?: {
        entry?: unknown;
    };
}
/** 稳定的 cordis 插件名（与 cordis.patch.yml insert id 一致）。 */
export declare const name = "personal-todo";
/** host 半需要的注入服务。 */
export declare const inject: string[];
/** 插件配置：tickMs 普通字段；dataDir 用 volatile，切换存储位置时无需重启插件。 */
export interface TodoHostConfig {
    tickMs?: number;
    dataDir?: string | {
        get(): string | undefined;
    };
}
/** Cordis 用来校验并渲染插件配置的 schema。 */
export declare const Config: z<Schemastery.ObjectS<NoInfer<{
    tickMs: z<number, number, "defined">;
    dataDir: z<string, string, "volatile">;
}>>, Schemastery.ObjectT<NoInfer<{
    tickMs: z<number, number, "defined">;
    dataDir: z<string, string, "volatile">;
}>>, "plain">;
/**
 * 面向模型的公告（每轮都会占用上下文，所以只留必要事实：入口、工具、限制、数据位置）。
 */
export declare const TODO_GUIDANCE = "\u672C\u673A\u5DF2\u5B89\u88C5 dsh-personal-todo\uFF08\u4E2A\u4EBA\u5F85\u529E\uFF1A\u4E00\u4EFD\u5168\u5C40\u6E05\u5355\uFF0C\u4E0E\u5177\u4F53\u4F1A\u8BDD\u65E0\u5173\uFF09\u3002\u5165\u53E3\uFF1A\u5BF9\u8BDD\u9875\u53F3\u4FA7\u680F\u5F15\u5BFC\u9875\u7684 ToDoList \u5361\u7247\uFF08\u70B9\u51FB\u6253\u5F00\u300C\u5F85\u529E\u300Dtab\uFF1B\u9ED8\u8BA4\u4E0D\u81EA\u52A8\u5C55\u5F00\uFF1B\u5173\u6389\u540E\u53EF\u4ECE\u540C\u4E00\u5F15\u5BFC\u9875\u91CD\u5F00\uFF1B\u6B22\u8FCE\u9875\u7B49\u65E0\u4F1A\u8BDD\u9875\u4E0D\u663E\u793A\uFF09\uFF1B\u9875\u9762\u4E3A\u6781\u7B80\u5F85\u529E\uFF1A\u6807\u9898 / \u5907\u6CE8 / \u6807\u7B7E\uFF08\u9ED8\u8BA4\u300C\u90AE\u4EF6\u300D\u300C\u65E5\u5E38\u4E8B\u52A1\u300D\uFF0C\u53EF +\u6DFB\u52A0 \u81EA\u5B9A\u4E49\uFF1B\u8BBE\u7F6E\u91CC\u53EF\u5220\u9664\u6807\u7B7E\uFF0C\u88AB\u672A\u5B8C\u6210\u5F85\u529E\u5360\u7528\u7684\u4E0D\u80FD\u5220\uFF09\uFF0C\u5DF2\u5B8C\u6210\u9879\u5148\u9690\u85CF\uFF1B\u70B9\u51FB\u5F85\u529E\u5361\u7247\u53EF\u6253\u5F00\u8BE6\u60C5\u5F39\u7A97\u67E5\u770B\u5E76\u7F16\u8F91\u6807\u9898\u3001\u6807\u7B7E\u3001\u5907\u6CE8\u548C\u9644\u4EF6\uFF0C\u6B63\u5728\u63D0\u9192\u65F6\u53EF\u7A0D\u540E\u63D0\u9192\uFF1B\u6DFB\u52A0\u5F39\u7A97\u548C\u8BE6\u60C5\u5F39\u7A97\u90FD\u652F\u6301\u9644\u4EF6\uFF1A\u7C98\u8D34\u56FE\u7247\u6216\u9009\u62E9\u7535\u8111\u6587\u4EF6\uFF0C\u6587\u4EF6\u4F1A\u590D\u5236\u5230\u5F53\u524D\u6570\u636E\u76EE\u5F55\u7684 attachments/<\u5F85\u529EID>/\uFF0C\u539F\u6587\u4EF6\u7559\u5728\u539F\u5904\uFF1B\u5355\u6587\u4EF6 20MB\u3001\u6BCF\u6761\u6700\u591A 20 \u4E2A\uFF1B\u624B\u52A8\u79FB\u9664/\u5220\u9664\u5F85\u529E\u65F6\u79FB\u5165 trash/attachments\uFF0C\u5B8C\u6210\u5F85\u529E\u65F6\u6C38\u4E45\u5220\u9664\u8FD9\u4E9B\u590D\u5236\u7684\u9644\u4EF6\uFF1B\u65B0\u5F85\u529E\u53EF\u5728\u5F39\u7A97\u9009\u63D0\u9192\u65F6\u95F4\uFF08\u9ED8\u8BA4\u300C\u4E0D\u63D0\u9192\u300D\uFF0C\u9009\u9879\u53EF\u5728\u8BBE\u7F6E\u91CC\u589E\u5220\uFF0C\u9ED8\u8BA4 1/2/3 \u5C0F\u65F6\u540E\uFF09\uFF0C\u5230\u671F\u540E\u7531\u5BBF\u4E3B\u76F4\u63A5\u53D1\u7535\u8111\u7CFB\u7EDF\u901A\u77E5\uFF08Windows Toast\uFF0C\u65E0\u58F0\u97F3\uFF0C\u63D0\u9192\u5168\u7A0B\u9759\u97F3\uFF1BWindows \u4E0D\u4F9D\u8D56\u9875\u9762\u901A\u77E5\u6743\u9650\uFF0C\u975E Windows \u7531\u9875\u9762\u901A\u77E5\uFF1B\u9875\u9762\u5185\u4E0D\u518D\u663E\u793A\u63D0\u9192 toast\uFF1B\u8BBE\u7F6E\u91CC\u53EF\u300C\u6D4B\u8BD5\u901A\u77E5\u300D\uFF09\uFF0C\u672A\u5B8C\u6210\u6BCF\u5C0F\u65F6\u91CD\u590D\u63D0\u9192\uFF1B\u6267\u884C\u7B49\u9AD8\u7EA7\u8BBE\u7F6E\u754C\u9762\u4ECD\u6536\u8D77\uFF0C\u65E7\u6570\u636E\u4E0E\u5DE5\u5177\u4ECD\u53EF\u7528\uFF1B\u5DE5\u5177\uFF1Aptodo_add / ptodo_list / ptodo_complete / ptodo_snooze / ptodo_delete / ptodo_run / ptodo_exec_status / ptodo_cancel_exec\u3002\u7ED1\u5B9A\u4E86\u6267\u884C\u7684\u5F85\u529E\u53EF\u7528 ptodo_run \u4EA4\u7ED9 agent \u771F\u8DD1\uFF08host \u4E0A\u8D77\u4F1A\u8BDD\uFF0C\u6D4F\u89C8\u5668\u5173\u7740\u4E5F\u8DD1\u5B8C\u5E76\u56DE\u5199\u5B8C\u6210 + \u6458\u8981\uFF09\u3002\u7528\u6237\u8BF4\u300C\u5F85\u529E / \u63D0\u9192\u6211 / \u4EFB\u52A1\u6E05\u5355\u300D\u5373\u6307\u672C\u63D2\u4EF6\u3002\u9650\u5236\uFF1A\u63D0\u9192\u8981 DSH \u8FDB\u7A0B\u5728\u8FD0\u884C\uFF08Windows \u4E0A\u5BBF\u4E3B\u76F4\u63A5\u53D1\u7CFB\u7EDF\u901A\u77E5\uFF0C\u754C\u9762\u6700\u5C0F\u5316/\u5173\u95ED\u4E5F\u65E0\u5F71\u54CD\uFF1BDSH \u5B8C\u5168\u9000\u51FA\u671F\u95F4\u5230\u671F\u7684\u63D0\u9192\u4E0D\u5F39\uFF0C\u4E0B\u6B21\u542F\u52A8\u6309 30 \u5206\u949F\u7A97\u53E3\u8865\u5F39\uFF0C\u8D85\u8FC7 30 \u5206\u949F\u7684\u53EA\u8BA1\u6570\u4E0D\u5F39\uFF1B\u975E Windows \u4ECD\u9700\u81F3\u5C11\u4E00\u4E2A\u754C\u9762\u8FDE\u7740\uFF09\uFF1B\u6267\u884C\u9700 DSH 0.2.2+\uFF0C\u5355\u65E5\u4E0A\u9650 20 \u6B21\u5E76\u6D88\u8017 API \u989D\u5EA6\u3002\u6570\u636E\u9ED8\u8BA4\u5728 ~/.dsh/personal-todo/todos.json\uFF0C\u53EF\u5728\u5F85\u529E\u300C\u8BBE\u7F6E\u300D\u91CC\u9009\u62E9\u5B58\u50A8\u4F4D\u7F6E\uFF1B\u5207\u6362\u65F6\u4F1A\u628A\u6574\u4E2A\u6570\u636E\u76EE\u5F55\u590D\u5236\u5230\u65B0\u4F4D\u7F6E\u5E76\u4FDD\u7559\u65E7\u76EE\u5F55\u3002";
/**
 * host 装配：创建服务、注册路由、注册工具、启动调度、注入公告。
 * @param ctx - host 上下文（webServer + timer + tools + systemPrompt 已注入）。
 * @param config - 插件配置（缺省用默认值）。
 */
export declare function apply(ctx: TodoHostContext, config?: TodoHostConfig): void;
export { TodoStorageManager } from './storage.js';
export { TodoService } from './service.js';
export type { TodoServiceConfig } from './service.js';
export type { ReminderEvent, ReminderStyle, TodoAddInput, TodoItem, TodoPatch, TodoSettings, TodoState } from './types.js';
