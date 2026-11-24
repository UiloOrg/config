import { describe, expect, it } from 'vitest';

import {
  defineComponentConfig,
  defineLibraryConfig,
  defineTokensConfig,
  defineVitestConfig,
} from '../src/index';

const findPlugin = (config: ReturnType<typeof defineComponentConfig>, name: string) =>
  (config.plugins as { name?: string }[]).find((plugin) => plugin.name === name);

const hasExternal = (
  config: ReturnType<typeof defineComponentConfig>,
  dependency: string,
): boolean =>
  ((config.build?.rollupOptions?.external ?? []) as (string | RegExp)[]).some((entry) =>
    typeof entry === 'string' ? entry === dependency : entry.test(dependency),
  );

describe('defineComponentConfig', () => {
  it('默认外部化 vue、运行时依赖与初始化样式，并注入 style 导入', () => {
    const config = defineComponentConfig();
    expect(config.build?.lib).toMatchObject({ formats: ['es'], fileName: 'index' });
    expect(hasExternal(config, 'vue')).toBe(true);
    expect(hasExternal(config, '@uilo/kit-style/style.css')).toBe(true);
    expect(hasExternal(config, '@uilo/kit-config/anything')).toBe(true);
    expect(config.optimizeDeps?.include).toEqual(['vue', '@vue/test-utils']);
    expect((config as { test?: { testTimeout?: number } }).test?.testTimeout).toBe(10_000);
    expect(findPlugin(config, 'uilo:inject-entry-imports')).toBeDefined();
  });

  it('允许追加外部依赖并合并自定义 Vite / Vitest 配置', () => {
    const config = defineComponentConfig({
      entry: '/tmp/demo/src/index.ts',
      external: ['vue-router'],
      vite: { define: { __DEMO__: true } },
      test: { testTimeout: 5_000, browser: { headless: false } },
    });
    expect(hasExternal(config, 'vue-router')).toBe(true);
    expect((config as { define?: Record<string, unknown> }).define).toMatchObject({
      __DEMO__: true,
    });
    expect((config as { test?: { testTimeout?: number } }).test?.testTimeout).toBe(5_000);
    expect(
      (config as { test?: { browser?: { enabled?: boolean; headless?: boolean } } }).test?.browser,
    ).toMatchObject({ enabled: true, headless: false });
  });

  it('入口已有 style 导入时不重复注入', async () => {
    const config = defineComponentConfig({ entry: '/tmp/demo/src/index.ts' });
    const plugin = findPlugin(config, 'uilo:inject-entry-imports') as {
      transform?: (code: string, id: string) => unknown;
    };
    const result = await plugin.transform?.(
      "import '@uilo/kit-style/style.css';\nexport const demo = 1;",
      '/tmp/demo/src/index.ts',
    );
    expect(result).toBeNull();
  });

  it('未注入 style 时在入口前补副作用导入', async () => {
    const config = defineComponentConfig({ entry: '/tmp/demo/src/index.ts' });
    const plugin = findPlugin(config, 'uilo:inject-entry-imports') as {
      transform?: (code: string, id: string) => unknown;
    };
    const result = (await plugin.transform?.(
      'export const demo = 1;',
      '/tmp/demo/src/index.ts',
    )) as { code: string };
    expect(result.code.startsWith("import '@uilo/kit-style/style.css';")).toBe(true);
    expect(result.code).toContain('export const demo = 1;');
  });

  it('传入空注入列表时不注入 style，但 @uilo 仍按外部依赖处理', () => {
    const config = defineComponentConfig({ injectImports: [] });
    expect(hasExternal(config, 'vue')).toBe(true);
    expect(hasExternal(config, '@uilo/kit-style/style.css')).toBe(true);
    expect(findPlugin(config, 'uilo:inject-entry-imports')).toBeUndefined();
  });
});

describe('defineLibraryConfig / defineTokensConfig', () => {
  it('函数库外部化 @uilo 依赖但不注入 style', () => {
    const config = defineLibraryConfig();
    expect(hasExternal(config, 'vue')).toBe(true);
    expect(hasExternal(config, '@uilo/kit-tokens')).toBe(true);
    expect(findPlugin(config, 'uilo:inject-entry-imports')).toBeUndefined();
  });

  it('tokens 库不注入 style，也不带 Vue 插件', () => {
    const config = defineTokensConfig();
    expect(hasExternal(config, 'vue')).toBe(false);
    expect(hasExternal(config, '@uilo/kit-tokens')).toBe(true);
    expect(findPlugin(config, 'uilo:inject-entry-imports')).toBeUndefined();
    expect(
      (config.plugins ?? []).some((plugin) => {
        const item = plugin as { name?: string };
        return item.name === 'vite:vue';
      }),
    ).toBe(false);
  });
});

describe('defineVitestConfig', () => {
  it('合并额外预构建依赖与自定义测试配置', () => {
    const config = defineVitestConfig({
      optimizeDeps: { include: ['vue-router'] },
      test: { server: { deps: { inline: [/@uilo\/kit-/] } } },
    });
    expect(config.optimizeDeps?.include).toContain('vue-router');
    expect((config as { test?: { testTimeout?: number } }).test?.testTimeout).toBe(10_000);
    expect((config as { test?: { server?: unknown } }).test?.server).toEqual({
      deps: { inline: [/@uilo\/kit-/] },
    });
  });
});
