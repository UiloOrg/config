import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import vue from '@vitejs/plugin-vue';
import { mergeConfig, type Plugin, type PluginOption, type UserConfig } from 'vite';
import { libInjectCss } from 'vite-plugin-lib-inject-css';

const DEFAULT_INJECT_IMPORTS = ['@uilo/kit-style/style.css'];
const UILO_SCOPE_EXTERNAL = /^@uilo\//;
const DEFAULT_TEST_INCLUDE = ['tests/**/*.test.ts'];
const DEFAULT_OPTIMIZE_DEPS = ['vue', '@vue/test-utils'];
const BROWSER_TEST = {
  enabled: true,
  provider: 'playwright',
  name: 'chromium',
  headless: true,
  screenshotFailures: false,
} as const;

/** Vitest 配置片段。 */
export type TestConfig = Record<string, unknown>;

/** 构建配置的公共选项。 */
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

/** 组件构建配置。 */
export type ComponentConfigOptions = BaseConfigOptions;

/** 函数与 hooks 库配置。 */
export type LibraryConfigOptions = BaseConfigOptions;

/** tokens 样式库配置。 */
export type TokensConfigOptions = BaseConfigOptions;

/** 独立 Vitest 配置。 */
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
export const componentSelfAlias = (): Record<string, string> => {
  const name = readManifest().name;
  return name ? { [name]: resolve(process.cwd(), 'src/index.ts') } : {};
};

/** 基础组件统一的 Vite 库构建与 Vitest 配置。 */
export const defineComponentConfig = (options: ComponentConfigOptions = {}): UserConfig =>
  createBaseConfig(
    {
      ...options,
      injectImports: options.injectImports ?? DEFAULT_INJECT_IMPORTS,
    },
    { plugins: [vue(), libInjectCss()], externalBase: ['vue'] },
  );

/** 函数与 hooks 的统一测试配置；构建由子仓 tsc 或 Vite 自行选择。 */
export const defineLibraryConfig = (options: LibraryConfigOptions = {}): UserConfig =>
  createBaseConfig(
    {
      ...options,
      injectImports: options.injectImports ?? [],
    },
    { plugins: [], externalBase: ['vue'] },
  );

/** tokens 样式库的统一 Vite 构建与测试配置。 */
export const defineTokensConfig = (options: TokensConfigOptions = {}): UserConfig =>
  createBaseConfig(
    {
      ...options,
      injectImports: options.injectImports ?? [],
    },
    { plugins: [], externalBase: [] },
  );

/** 独立 Vitest 配置，供保留 vitest.config.ts 的子仓使用。 */
export const defineVitestConfig = (options: VitestConfigOptions = {}): UserConfig => {
  const base: UserConfig & { test: TestConfig } = {
    plugins: [vue(), ...(options.plugins ?? [])],
    optimizeDeps: mergeOptimizeDeps({ include: DEFAULT_OPTIMIZE_DEPS }, options.optimizeDeps),
    test: createTestConfig(options.testInclude),
  };
  return applyViteOptions(applyTestOptions(base, options.test), options.vite);
};

interface BasePlugins {
  plugins: PluginOption[];
  externalBase: string[];
}

const createBaseConfig = (
  options: BaseConfigOptions,
  { plugins, externalBase }: BasePlugins,
): UserConfig => {
  const entry = options.entry ?? resolve(process.cwd(), 'src/index.ts');
  const manifest = readManifest();
  const injectImports = options.injectImports ?? [];
  const external = [
    ...unique([
      ...externalBase,
      ...readRuntimeExternals(manifest),
      ...(options.external ?? []),
      ...injectImports,
    ]).map(createExternalMatcher),
    UILO_SCOPE_EXTERNAL,
  ];
  const base: UserConfig & { test: TestConfig } = {
    resolve: { alias: componentSelfAlias() },
    plugins: [
      ...plugins,
      ...(injectImports.length > 0
        ? [createEntryImportPlugin(entry, injectImports, manifest.name)]
        : []),
    ],
    optimizeDeps: { include: DEFAULT_OPTIMIZE_DEPS },
    build: {
      lib: { entry, formats: ['es'], fileName: 'index' },
      rollupOptions: { external },
    },
    test: createTestConfig(options.testInclude),
  };
  return applyViteOptions(applyTestOptions(base, options.test), options.vite);
};

const applyTestOptions = (
  config: UserConfig & { test: TestConfig },
  custom?: BaseConfigOptions['test'],
): UserConfig & { test: TestConfig } => {
  if (!custom) return config;
  const test =
    typeof custom === 'function' ? custom(config.test) : mergeTestConfig(config.test, custom);
  return { ...config, test };
};

const applyViteOptions = (config: UserConfig, custom?: BaseConfigOptions['vite']): UserConfig => {
  if (!custom) return config;
  return typeof custom === 'function' ? custom(config) : mergeConfig(config, custom);
};

const mergeTestConfig = (base: TestConfig, custom: TestConfig): TestConfig => ({
  ...base,
  ...custom,
  browser: {
    ...(base.browser as TestConfig | undefined),
    ...(custom.browser as TestConfig | undefined),
  },
});

const mergeOptimizeDeps = (
  base: UserConfig['optimizeDeps'],
  custom?: UserConfig['optimizeDeps'],
): UserConfig['optimizeDeps'] => {
  if (!custom) return base;
  return {
    ...base,
    ...custom,
    include: unique([...(base?.include ?? []), ...(custom.include ?? [])]),
  };
};

const createTestConfig = (include: string[] = DEFAULT_TEST_INCLUDE): TestConfig => ({
  include,
  fileParallelism: false,
  testTimeout: 10_000,
  browser: { ...BROWSER_TEST },
});

const createEntryImportPlugin = (
  entry: string,
  imports: string[],
  packageName?: string,
): Plugin => {
  const entryPath = resolve(entry);
  return {
    name: 'uilo:inject-entry-imports',
    enforce: 'pre',
    transform(code, id) {
      const file = id.split('?')[0] ?? id;
      if (resolve(file) !== entryPath) return null;
      const missing = imports.filter(
        (spec) => !isSelfImport(spec, packageName) && !hasStaticImport(code, spec),
      );
      if (missing.length === 0) return null;
      return {
        code: `${missing.map((spec) => `import '${spec}';`).join('\n')}\n${code}`,
        map: null,
      };
    },
  };
};

const hasStaticImport = (code: string, spec: string): boolean =>
  new RegExp(`(?:from\\s*|import\\s*)['"]${escapeRegExp(spec)}['"]`).test(code);

const isSelfImport = (spec: string, packageName?: string): boolean =>
  Boolean(packageName && (spec === packageName || spec.startsWith(`${packageName}/`)));

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const createExternalMatcher = (dependency: string): RegExp =>
  new RegExp(`^${escapeRegExp(dependency)}(?:/|$)`);

const unique = <T>(values: T[]): T[] => [...new Set(values)];

interface PackageManifest {
  name?: string;
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
}

const readRuntimeExternals = (manifest: PackageManifest): string[] =>
  unique([
    ...Object.keys(manifest.dependencies ?? {}),
    ...Object.keys(manifest.peerDependencies ?? {}),
  ]);

const readManifest = (): PackageManifest =>
  JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8')) as PackageManifest;

export * from './compose/index.mjs';
export * as rules from './rules/config.mjs';
