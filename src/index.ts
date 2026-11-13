import { resolve } from 'node:path';

import vue from '@vitejs/plugin-vue';
import { defineConfig, type UserConfig } from 'vite';
import { libInjectCss } from 'vite-plugin-lib-inject-css';

export interface ComponentConfigOptions {
  /** 库入口，默认当前工作目录下的 src/index.ts。 */
  entry?: string;
  /** 外部化依赖，默认只外部化 vue。 */
  external?: string[];
  /** 测试匹配，默认 tests/**\/*.test.ts。 */
  testInclude?: string[];
}

type ComponentConfig = UserConfig & { test?: Record<string, unknown> };

/** 基础组件统一的 Vite 库构建与 Vitest 配置。 */
export const defineComponentConfig = (options: ComponentConfigOptions = {}): UserConfig =>
  defineConfig({
    plugins: [vue(), libInjectCss()],
    build: {
      lib: {
        entry: options.entry ?? resolve(process.cwd(), 'src/index.ts'),
        formats: ['es'],
        fileName: 'index',
      },
      rollupOptions: { external: options.external ?? ['vue'] },
    },
    test: {
      environment: 'jsdom',
      include: options.testInclude ?? ['tests/**/*.test.ts'],
    },
  } as ComponentConfig);
