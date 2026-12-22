/** 规则文档输出目标。 @en Supported rule document output targets. */
export type RuleDocumentTarget = 'AGENTS.md' | 'CLAUDE.md';

/** 规则 Skill 分组配置。 @en Rule skill group configuration. */
export interface RuleSkillGroup {
  /** 分组名。 @en Group name. */
  name: string;
  /** 仓库根相对正向 glob；命中目录时读取该目录根 SKILL.md。 @en Root-relative positive glob; directory matches read the directory's root SKILL.md. */
  glob: string;
  /** 仓库根相对排除 glob。 @en Root-relative exclusion globs. */
  exclude?: string | string[];
}

/** Skill 配置项：分组对象或 glob 字符串简写。 @en Skill config item: group object or glob shorthand. */
export type RuleSkillSource = RuleSkillGroup | string;

/** 规则域配置：始终加载、常驻规则项、输出目标与可选 Skill 分组。 */
export interface RulesConfig {
  /** 始终加载的规则项。 */
  always: string[];
  /** 常驻规则项。 */
  resident: string[];
  /** 由规则构建器生成的规则文档；省略时默认 `['AGENTS.md']`。 */
  outputs?: RuleDocumentTarget[];
  /** 可选的 Skill glob 分组；仅生成 Skill 索引，不内联或分发 Skill。 */
  skills?: RuleSkillSource[];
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
