import { describe, expect, it } from 'vitest';

import { defineComponentConfig } from '../src/index';

describe('defineComponentConfig', () => {
  it('默认输出单一 ESM 入口并外部化 vue', () => {
    const config = defineComponentConfig();
    expect(config.build?.lib).toMatchObject({ formats: ['es'], fileName: 'index' });
    expect(config.build?.rollupOptions?.external).toEqual(['vue']);
  });

  it('允许覆盖入口、外部依赖与测试匹配', () => {
    const config = defineComponentConfig({
      entry: '/tmp/demo/index.ts',
      external: ['vue', 'vue-router'],
      testInclude: ['tests/demo.test.ts'],
    });
    expect(config.build?.lib).toMatchObject({ entry: '/tmp/demo/index.ts' });
    expect(config.build?.rollupOptions?.external).toEqual(['vue', 'vue-router']);
    expect((config as { test?: { include?: string[] } }).test?.include).toEqual([
      'tests/demo.test.ts',
    ]);
  });
});
