import { describe, expect, it } from 'vitest';

import { validateUiloConfig } from '../src/docs/index.mjs';

const validConfig = {
  cli: {
    i18n: {
      source: 'zh-CN',
      default: 'en-US',
      locales: ['zh-CN', 'en-US'],
      dir: 'locales',
    },
  },
};

describe('cli.i18n config', () => {
  it('接受 source/default/locales 组合', () => {
    expect(validateUiloConfig(validConfig)).toEqual([]);
  });

  it('locales 省略时不要求显式包含 source/default', () => {
    expect(validateUiloConfig({ cli: { i18n: { source: 'zh-CN', default: 'en-US' } } })).toEqual(
      [],
    );
  });

  it('default 必须在 locales 中', () => {
    const issues = validateUiloConfig({
      cli: { i18n: { source: 'zh-CN', default: 'en-US', locales: ['zh-CN'] } },
    });
    expect(issues).toContain('cli.i18n.locales 必须包含 default');
  });

  it('source 必须在 locales 中', () => {
    const issues = validateUiloConfig({
      cli: { i18n: { source: 'zh-CN', default: 'en-US', locales: ['en-US'] } },
    });
    expect(issues).toContain('cli.i18n.locales 必须包含 source');
  });

  it('无 docs 时仍然校验 cli', () => {
    const issues = validateUiloConfig({ cli: { i18n: { locales: [] } } });
    expect(issues.length).toBeGreaterThan(0);
  });

  it('拒绝非对象 cli', () => {
    expect(validateUiloConfig({ cli: true })).toContain('cli 必须是对象');
  });
});
