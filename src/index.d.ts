export interface ComponentConfigOptions {
  /** 库入口，默认当前工作目录下的 src/index.ts。 */
  entry?: string;
  /** 外部化依赖，默认只外部化 vue。 */
  external?: string[];
  /** 测试匹配，默认 tests/**\/*.test.ts。 */
  testInclude?: string[];
}

/** 基础组件统一的 Vite 库构建与 Vitest 配置。 */
export declare const defineComponentConfig: (options?: ComponentConfigOptions) => unknown;
