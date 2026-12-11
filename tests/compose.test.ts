import { describe, expect, it } from 'vitest';

import {
  append,
  composeConfig,
  customize,
  ops,
  prepend,
  remove,
  replace,
  replaceValue,
} from '../src/compose/index.mjs';

describe('composeConfig', () => {
  it('深合并对象并覆盖标量', () => {
    const base = { build: { minify: true, target: 'es2022' }, name: 'base' };
    const next = composeConfig(base, { build: { minify: false }, name: 'next' });
    expect(next).toEqual({ build: { minify: false, target: 'es2022' }, name: 'next' });
  });

  it('数组默认追加', () => {
    expect(composeConfig({ list: ['a'] }, { list: ['b'] })).toEqual({ list: ['a', 'b'] });
  });

  it('ops 按顺序执行 append/prepend/replace/remove', () => {
    const next = composeConfig(
      { list: ['a', 'b', 'c'] },
      { list: ops(remove('b'), append('d'), prepend('z')) },
    );
    expect(next.list).toEqual(['z', 'a', 'c', 'd']);

    const replaced = composeConfig({ list: ['a'] }, { list: ops(replace('x'), append('y')) });
    expect(replaced.list).toEqual(['x', 'y']);
  });

  it('嵌套函数按值替换，customize 用于改写', () => {
    const fn = () => 'plugin';
    const next = composeConfig({ hooks: { build: () => 'old' } }, { hooks: { build: fn } });
    expect(next.hooks.build).toBe(fn);

    const customized = composeConfig({ count: 1 }, { count: customize((value) => value + 1) });
    expect(customized.count).toBe(2);
  });

  it('undefined 跳过，null 覆盖', () => {
    const next = composeConfig({ a: 1, b: 2 }, { a: undefined, b: null });
    expect(next).toEqual({ a: 1, b: null });
  });

  it('replaceValue 原子替换复杂值', () => {
    const plugin = { name: 'demo' };
    const next = composeConfig({ plugins: [] }, { plugins: replaceValue([plugin]) });
    expect(next.plugins).toEqual([plugin]);
  });

  it('不修改输入配置', () => {
    const base = { build: { target: 'es2022' }, list: ['a'] };
    composeConfig(base, { build: { target: 'es2020' }, list: append('b') });
    expect(base).toEqual({ build: { target: 'es2022' }, list: ['a'] });
  });
});
