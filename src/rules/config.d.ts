/** 规则文档输出目标。 @en Supported rule document output targets. */
export type RuleDocumentTarget = 'AGENTS.md' | 'CLAUDE.md';

/** 文档源配置。 @en Document source configuration. */
export interface RuleSource {
  /** 分组名，全局唯一。 @en Unique group name. */
  name: string;
  /** 可选使用说明；省略时继承统一默认说明。 @en Optional usage guidance; inherits the shared default when omitted. */
  desc?: string;
  /** 仓库内相对或绝对 glob；多个 glob 需共享同一基准目录。 @en Repository-relative or absolute glob; multiple globs must share one base directory. */
  glob: string | string[];
  /** 排除 glob。 @en Exclusion globs. */
  exclude?: string | string[];
  /** 是否内联命中文件：`true` 全部内联，`string[]` 为 glob / 路径 / 文档 ID 选择器。 @en Inline matched files: `true` inlines all; `string[]` selects by glob, path or document ID. */
  inline?: boolean | string[];
  /** 项目定制层：`true` 默认对应 `公共规则`，对象可指定非 custom、非 inline 的 source `name`（`target`）；与 `inline` 互斥。 @en Project customization layer: `true` targets the built-in public-rules source; an object may target another non-custom, non-inline source `name`; mutually exclusive with `inline`. */
  custom?: boolean | { target?: string };
  /** 是否允许缺失（默认源内置使用 true；显式源默认 false 且未匹配报错）。 @en Whether the source may match nothing (built-in defaults use true; explicit sources default false and fail when unmatched). */
  optional?: boolean;
}

/** 规则域配置：必读选择器、输出目标与文档源。 @en Rules config: required-reading selectors, output targets and document sources. */
export interface RulesConfig {
  /** 必读选择器：文档 ID 或仓库内路径。 @en Required-reading selectors: document ID or repository path. */
  always: string[];
  /** 规则文档正文预算（UTF-8 字节），省略默认 16384；只统计生成说明、必读门禁与 inline 正文；按需索引不计入但仍随入口占上下文。 @en Rule document body budget in UTF-8 bytes; defaults to 16384; covers the build note, required-reading gate, and inline bodies only; the on-demand index is excluded but still consumes context with the entry. */
  limit?: number;
  /** 由规则构建器生成的规则文档；省略时默认 `['AGENTS.md']`。 @en Rule documents to build; defaults to `['AGENTS.md']`. */
  outputs?: RuleDocumentTarget[];
  /** 文档源；省略时使用内置默认源。 @en Document sources; built-in defaults when omitted. */
  sources?: RuleSource[];
}

/** 根域规则集。 */
export declare const root: RulesConfig;
/** 组件域规则集。 */
export declare const component: RulesConfig;
/** 函数与 hooks 域规则集。 */
export declare const functions: RulesConfig;
/** CLI 域规则集。 */
export declare const cli: RulesConfig;
/** Hub 域规则集。 */
export declare const hub: RulesConfig;
/** 桌面壳域规则集。 */
export declare const shell: RulesConfig;
/** 平台能力域规则集。 */
export declare const platform: RulesConfig;
/** 聚合仓域规则集。 */
export declare const aggregator: RulesConfig;
/** 所有域规则集的映射。 */
export declare const domains: Record<string, RulesConfig>;

/** 普通项目内置默认规则配置（可用于 composeConfig 基线）。 */
export declare const defaultRules: RulesConfig;
/** 规则源仓库内置默认规则配置（可用于 composeConfig 基线）。 */
export declare const defaultRulesRepo: RulesConfig;
/**
 * 定义规则配置的类型辅助函数。
 * @en Define a rules config with type inference.
 * @param config 规则配置。 @paramEn config Rules config.
 */
export declare function defineRulesConfig<T extends RulesConfig>(config: T): T;
/**
 * 根据相对路径解析所属规则域。
 * @en Resolve the rule domain for a relative path.
 * @param rel 相对路径。 @paramEn rel Relative path.
 */
export declare function resolveDomain(rel: string): string | null;
