import { describe, expect, it } from 'vitest';

import {
  component,
  defineRulesConfig,
  domains,
  functions,
  resolveDomain,
  root,
} from '../src/rules/config.mjs';

describe('规则域配置', () => {
  it('域配置都是 always 数组', () => {
    for (const [name, config] of Object.entries(domains)) {
      expect(Array.isArray(config.always), `${name}.always`).toBe(true);
      expect(new Set(config.always).size, `${name}.always 重复`).toBe(config.always.length);
      expect('resident' in config, `${name} 不应包含 resident`).toBe(false);
    }
  });

  it('defineRulesConfig 原样返回配置', () => {
    expect(defineRulesConfig(root)).toBe(root);
    expect(defineRulesConfig(component)).toBe(component);
    expect(defineRulesConfig(functions)).toBe(functions);
  });

  it('组件与函数子库按目录映射到对应域', () => {
    for (const group of ['basic', 'form', 'feedback', 'layout', 'navigation', 'overlay', 'data']) {
      expect(resolveDomain(`packages/kit/packages/${group}/demo`)).toBe('component');
    }
    for (const group of ['functions', 'hooks', 'commons']) {
      expect(resolveDomain(`packages/kit/packages/${group}/demo`)).toBe('functions');
    }
    expect(resolveDomain('packages/kit/packages/unknown/demo')).toBeNull();
    expect(resolveDomain('.')).toBe('root');
    expect(resolveDomain('packages/kit')).toBe('aggregator');
    expect(resolveDomain('packages/cli/packages/config')).toBe('cli');
    expect(resolveDomain('packages/runtime/launcher')).toBe('shell');
    expect(resolveDomain('packages/platform/bridge')).toBe('platform');
    expect(resolveDomain('packages/hub/server')).toBe('hub');
    expect(resolveDomain('packages/unknown/pkg')).toBeNull();
  });
});
