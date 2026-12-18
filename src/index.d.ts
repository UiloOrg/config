import type { PluginOption, UserConfig } from 'vite';

/** 自定义 Vitest 配置对象（透传 Vite / Vitest 字段）。 */
export type TestConfig = Record<string, unknown>;

/** 构建与测试配置通用选项。 */
export interface BaseConfigOptions {
  /** 库入口，默认当前工作目录下的 src/index.ts。 */
  entry?: string;
  /** 额外外部化依赖；基础依赖、运行时依赖与自动注入的依赖会自动合并。 */
  external?: string[];
  /** 测试匹配，默认 tests/**\/*.test.ts。 */
  testInclude?: string[];
  /** 入口自动注入的副作用导入；默认由具体配置决定。 */
  injectImports?: string[];
  /** 自定义 Vite 配置；对象会与基础配置合并，函数接收基础配置。 */
  vite?: UserConfig | ((config: UserConfig) => UserConfig);
  /** 自定义 Vitest 配置；对象会与基础配置合并，函数接收基础配置。 */
  test?: TestConfig | ((config: TestConfig) => TestConfig);
}

/** 组件库构建与测试选项。 */
export type ComponentConfigOptions = BaseConfigOptions;
/** 函数库构建与测试选项。 */
export type LibraryConfigOptions = BaseConfigOptions;
/** tokens 样式库构建与测试选项。 */
export type TokensConfigOptions = BaseConfigOptions;

/** 独立 Vitest 配置选项。 */
export interface VitestConfigOptions {
  /** 测试匹配，默认 tests/**\/*.test.ts。 */
  testInclude?: string[];
  /** 自定义 Vitest 配置；对象会与基础配置合并，函数接收基础配置。 */
  test?: TestConfig | ((config: TestConfig) => TestConfig);
  /** 额外预构建依赖，会与默认值合并。 */
  optimizeDeps?: UserConfig['optimizeDeps'];
  /** 额外插件，追加在默认 Vue 插件之后。 */
  plugins?: PluginOption[];
  /** 自定义 Vite 配置；对象会与基础配置合并，函数接收基础配置。 */
  vite?: UserConfig | ((config: UserConfig) => UserConfig);
}

/** 把组件自身包名指向源码，示例可直接按包名导入而无需先构建。 */
export declare const componentSelfAlias: () => Record<string, string>;

/**
 * 基础组件统一的 Vite 库构建与 Vitest 配置。
 * @en Shared Vite library build and Vitest config for components.
 * @param options 构建与测试选项。 @paramEn options Build and test options.
 */
export declare const defineComponentConfig: (options?: ComponentConfigOptions) => UserConfig;

/**
 * 函数与 hooks 的统一测试配置；构建由子仓 tsc 或 Vite 自行选择。
 * @en Shared test config for libraries and hooks.
 * @param options 构建与测试选项。 @paramEn options Build and test options.
 */
export declare const defineLibraryConfig: (options?: LibraryConfigOptions) => UserConfig;

/**
 * tokens 样式库的统一 Vite 构建与测试配置。
 * @en Shared Vite build and test config for tokens packages.
 * @param options 构建与测试选项。 @paramEn options Build and test options.
 */
export declare const defineTokensConfig: (options?: TokensConfigOptions) => UserConfig;

/**
 * 独立 Vitest 配置，供保留 vitest.config.ts 的子仓使用。
 * @en Standalone Vitest config for packages keeping vitest.config.ts.
 * @param options Vitest 选项。 @paramEn options Vitest options.
 */
export declare const defineVitestConfig: (options?: VitestConfigOptions) => UserConfig;

export * from './compose/index';
export * as rules from './rules/config';
