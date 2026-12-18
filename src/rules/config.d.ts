/** 规则域配置：按路径域复用的 ESLint 规则集合。 */
export interface RulesConfig {
  /** 始终加载的规则项。 */
  always: string[];
  /** 常驻规则项。 */
  resident: string[];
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
