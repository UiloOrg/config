/** 规则文档输出目标。 @en Supported rule document output targets. */
export type RuleDocumentTarget = 'AGENTS.md' | 'CLAUDE.md';

/** 文档源配置。 @en Document source configuration. */
export interface RuleSource {
  /** 分组名，全局唯一。 @en Unique group name. */
  name: string;
  /** 可选使用说明。 @en Optional usage guidance. */
  desc?: string;
  /** 仓库内相对或绝对 glob。 @en Repository-relative or absolute glob. */
  glob: string | string[];
  /** 排除 glob。 @en Exclusion globs. */
  exclude?: string | string[];
  /** 是否内联命中文件：`true` 全部内联，`string[]` 为 glob / 路径 / 文档 ID 选择器。 @en Inline matched files: `true` inlines all; `string[]` selects by glob, path or document ID. */
  inline?: boolean | string[];
  /** 是否允许缺失。 @en Whether the source may match nothing. */
  optional?: boolean;
}

/** 规则域配置：必读选择器、输出目标与文档源。 @en Rules config: required-reading selectors, output targets and document sources. */
export interface RulesConfig {
  /** 必读选择器：文档 ID 或仓库内路径。 @en Required-reading selectors: document ID or repository path. */
  always: string[];
  /** 规则文档正文预算（UTF-8 字节），省略默认 16384；只统计生成说明、必读门禁与 inline 正文；按需索引不计入但仍随入口占上下文。 @en Rule document body budget in UTF-8 bytes; defaults to 16384; covers the build note, required-reading gate, and inline bodies only; the on-demand index is excluded but still consumes context with the entry. */
  limit?: number;
  /** 最小引导保护，默认 true。 @en Minimal bootstrap protection, defaults to true. */
  minimalBootstrap?: boolean;
  /** 由规则构建器生成的规则文档；省略时默认 `['AGENTS.md']`。 @en Rule documents to build; defaults to `['AGENTS.md']`. */
  outputs?: RuleDocumentTarget[];
  /** 文档源；省略时使用内置默认源。 @en Document sources; built-in defaults when omitted. */
  sources?: RuleSource[];
}

/** 单个数组操作指令。 */
export interface ArrayOp<T = unknown> {
  /** 操作标记。 */
  readonly $op: true;
  /** 操作所携带的值（如 append/prepend/replace 的目标值）。 */
  readonly values?: T[];
}

/** 按顺序执行的数组操作序列。 */
export interface ArrayPatch<T = unknown> {
  /** 数组 patch 标记。 */
  readonly $arrayPatch: true;
  /** 待按顺序执行的数组操作。 */
  operations: ArrayOp<T>[];
}

/** 用新值原子替换目标值。 */
export interface ValuePatch<T = unknown> {
  /** 值 patch 标记。 */
  readonly $valuePatch: true;
  /** 替换后的完整值。 */
  value: T;
}

/** 删除对象上的指定 key。 */
export interface ObjectPatch<T = unknown> {
  /** 对象 patch 标记。 */
  readonly $objectPatch: true;
  /** 待删除的 key 列表。 */
  keys: (keyof T | string)[];
}

/** 基于当前值执行自定义改写。 */
export interface Customize<T = unknown> {
  /** 自定义改写标记。 */
  readonly $customize: true;
  /** 接收当前值并返回新值的函数。 */
  recipe: (current: T) => T;
}

/** 可传给 `composeConfig` 的 patch 类型。 */
export type Patch<T> =
  | T
  | Partial<T>
  | ArrayOp<T>
  | ArrayPatch<T>
  | ValuePatch<T>
  | ObjectPatch<T>
  | Customize<T>
  | ((current: T) => T);

/**
 * 定义配置的类型辅助函数，原样返回配置。
 * @en Define a config with type inference.
 * @param config 配置对象。 @paramEn config Config object.
 */
export declare function defineConfig<T>(config: T): T;
/**
 * 以 base 为底，按顺序应用所有 patch，返回合并后的新配置。
 * @en Merge base with patches in order.
 * @param base 基础配置。 @paramEn base Base config.
 * @param patches 按顺序应用的 patch。 @paramEn patches Patches applied in order.
 */
export declare function composeConfig<T>(base: T, ...patches: Patch<T>[]): T;

/** 在数组末尾追加值。 @en Append values to an array. */
export declare function append<T>(...values: T[]): ArrayOp<T>;
/** 在数组开头追加值。 @en Prepend values to an array. */
export declare function prepend<T>(...values: T[]): ArrayOp<T>;
/** 用给定值完整替换数组。 @en Replace the array with values. */
export declare function replace<T>(...values: T[]): ArrayOp<T>;
/** 移除与给定值相等的数组项。 @en Remove matching array items. */
export declare function remove<T>(...values: T[]): ArrayOp<T>;
/**
 * 按对象字段值移除数组项。
 * @en Remove array items by field value.
 * @param key 用于匹配的字段名。 @paramEn key Field name to match.
 * @param value 要移除的字段值。 @paramEn value Field value to remove.
 */
export declare function removeBy<T>(key: keyof T, value: unknown): ArrayOp<T>;
/**
 * 按谓词过滤数组项。
 * @en Filter array items by predicate.
 * @param predicate 过滤谓词。 @paramEn predicate Filter predicate.
 */
export declare function filter<T>(predicate: (value: T) => boolean): ArrayOp<T>;
/**
 * 映射数组项。
 * @en Map array items.
 * @param transform 映射函数。 @paramEn transform Map function.
 */
export declare function map<T>(transform: (value: T) => T): ArrayOp<T>;
/** 移除数组重复项。 @en Deduplicate array items. */
export declare function unique<T>(): ArrayOp<T>;
/**
 * 将多个数组操作组合成一个按顺序执行的 patch。
 * @en Combine array operations in order.
 * @param operations 按顺序执行的数组操作。 @paramEn operations Array operations in order.
 */
export declare function ops<T>(...operations: ArrayOp<T>[]): ArrayPatch<T>;
/**
 * 将目标值替换为指定值，不进行深合并。
 * @en Replace a value without deep merging.
 * @param value 替换值。 @paramEn value Replacement value.
 */
export declare function replaceValue<T>(value: T): ValuePatch<T>;
/**
 * 删除对象上的一个或多个 key。
 * @en Remove one or more keys from an object.
 * @param keys 待删除的 key。 @paramEn keys Keys to remove.
 */
export declare function removeKey<T>(...keys: (keyof T | string)[]): ObjectPatch<T>;
/**
 * 基于当前配置值执行自定义改写函数。
 * @en Rewrite the current value with a recipe.
 * @param recipe 接收当前值并返回新值的函数。 @paramEn recipe Function from current value to next value.
 */
export declare function customize<T>(recipe: (current: T) => T): Customize<T>;
