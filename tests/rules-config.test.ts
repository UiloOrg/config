import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { clearUiloConfigCache, loadUiloConfig } from '../src/docs/index.mjs';
import { defaultRules, defaultRulesRepo } from '../src/rules/config.mjs';

const roots: string[] = [];

const makeRoot = () => {
  const root = mkdtempSync(join(tmpdir(), 'uilo-config-rules-'));
  roots.push(root);
  return root;
};

const write = (root: string, name: string, content: string) =>
  writeFileSync(join(root, name), content);

afterEach(() => {
  for (const root of roots.splice(0)) {
    clearUiloConfigCache(root);
    rmSync(root, { recursive: true, force: true });
  }
});

describe('规则配置读取', () => {
  it('读取 uilo.config 的 rules 段并忽略旧 rules.config', () => {
    const root = makeRoot();
    write(root, 'uilo.config.mjs', "export default { rules: { always: ['core/uilo'] } };\n");
    write(root, 'rules.config.mjs', "export default { always: ['core/legacy'] };\n");

    const loaded = loadUiloConfig(root, { fresh: true });

    expect(loaded.error).toBeNull();
    expect(loaded.config.rules?.always).toEqual(['core/uilo']);
  });

  it('仅存在旧 rules.config 时不再兼容读取', () => {
    const root = makeRoot();
    write(root, 'rules.config.mjs', "export default { always: ['core/legacy'] };\n");

    const loaded = loadUiloConfig(root, { fresh: true });

    expect(loaded.error).toBeNull();
    expect(loaded.file).toBeNull();
    expect(loaded.config.rules).toBeUndefined();
  });

  it('读取 uilo.config.ts', () => {
    const root = makeRoot();
    write(
      root,
      'uilo.config.ts',
      "export default { rules: { always: ['core/a'], sources: [{ name: '公共规则', glob: 'docs/agents/*/*.md' }] } };\n",
    );

    const loaded = loadUiloConfig(root, { fresh: true });

    expect(loaded.error).toBeNull();
    expect(loaded.config.rules?.always).toEqual(['core/a']);
    expect(loaded.config.rules?.sources?.[0]?.name).toBe('公共规则');
    expect(loaded.config.rules?.sources?.[0]?.glob).toBe('docs/agents/*/*.md');
  });

  it('读取 uilo.config.mjs', () => {
    const root = makeRoot();
    write(root, 'uilo.config.mjs', "export default { rules: { always: ['core/a'] } };\n");

    const loaded = loadUiloConfig(root, { fresh: true });

    expect(loaded.error).toBeNull();
    expect(loaded.config.rules?.always).toEqual(['core/a']);
  });

  it('读取根风格 ESM uilo.config.js', () => {
    const root = makeRoot();
    write(root, 'package.json', '{"type":"module"}\n');
    write(root, 'uilo.config.js', "export default { rules: { always: ['core/a'] } };\n");

    const loaded = loadUiloConfig(root, { fresh: true });

    expect(loaded.error).toBeNull();
    expect(loaded.config.rules?.always).toEqual(['core/a']);
  });

  it('读取 uilo.config.json', () => {
    const root = makeRoot();
    write(root, 'uilo.config.json', '{"rules":{"always":["core/a"]}}\n');

    const loaded = loadUiloConfig(root, { fresh: true });

    expect(loaded.error).toBeNull();
    expect(loaded.config.rules?.always).toEqual(['core/a']);
  });

  it('多文件按 uilo.config ts > mjs > js > json 读取第一个', () => {
    const root = makeRoot();
    write(root, 'uilo.config.ts', "export default { rules: { always: ['core/ts'] } };\n");
    write(root, 'uilo.config.mjs', "export default { rules: { always: ['core/mjs'] } };\n");
    write(root, 'uilo.config.json', '{"rules":{"always":["core/json"]}}\n');

    const loaded = loadUiloConfig(root, { fresh: true });

    expect(loaded.error).toBeNull();
    expect(loaded.config.rules?.always).toEqual(['core/ts']);
  });

  it('配置加载失败时返回错误', () => {
    const root = makeRoot();
    write(root, 'uilo.config.mjs', 'export default {\n');

    const loaded = loadUiloConfig(root, { fresh: true });

    expect(loaded.error).toMatch(/无法加载/);
  });
});

describe('内置规则默认配置', () => {
  it('defaultRules 提供默认源、预算与输出', () => {
    expect(defaultRules.always).toEqual([]);
    expect(defaultRules.outputs).toEqual(['AGENTS.md']);
    expect(defaultRules.limit).toBe(16384);
    expect(defaultRules.totalLimit).toBe(32768);
    expect(defaultRules.indexLimit).toBe(120);
    expect(defaultRules.sources[0]).toMatchObject({
      name: '项目说明',
      glob: 'AGENTS.project.md',
      inline: true,
      optional: true,
    });
    expect(defaultRules.sources.map((source) => source.name)).toContain('公共规则');
  });

  it('defaultRulesRepo 仅含规则源', () => {
    expect(defaultRulesRepo.sources).toHaveLength(1);
    expect(defaultRulesRepo.sources[0]).toMatchObject({
      name: '公共规则',
      glob: '**/*.md',
      optional: true,
    });
    expect(defaultRulesRepo.sources[0].index).toBeUndefined();
  });
});
