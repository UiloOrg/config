import { readdirSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { build } from 'vite';
import { afterEach, describe, expect, it } from 'vitest';

import {
  coverageGateFailure,
  summarizeE2ECoverage,
  summarizeIstanbulData,
  uncoveredLines,
} from '../src/test/e2e-coverage.mjs';
import { defineE2EConfig } from '../src/test/playwright.mjs';

const ENV_KEYS = ['UILO_E2E_COVERAGE', 'UILO_TEST_RUN_ID', 'NODE_OPTIONS'] as const;
const savedEnv = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (savedEnv[key] === undefined) Reflect.deleteProperty(process.env, key);
    else process.env[key] = savedEnv[key];
  }
});

describe('defineE2EConfig', () => {
  it('设置 UILO_E2E_COVERAGE=0 时不启用覆盖率采集', () => {
    process.env.UILO_E2E_COVERAGE = '0';
    delete process.env.NODE_OPTIONS;
    const config = defineE2EConfig({ webServerTimeout: 60 }) as {
      webServer: { command: string; timeout: number };
      globalTeardown?: string;
    };
    expect(config.webServer.timeout).toBe(60_000);
    expect(config.webServer.command).toContain('vite build --config tests/e2e/vite.config.ts');
    expect(config.webServer.command).not.toContain('--sourcemap');
    expect(config.globalTeardown).toBeUndefined();
    expect(process.env.NODE_OPTIONS ?? '').not.toContain('e2e-coverage-preload');
  });

  it('默认开启覆盖率：追加 sourcemap、globalTeardown 与预加载', () => {
    delete process.env.UILO_E2E_COVERAGE;
    delete process.env.NODE_OPTIONS;
    const config = defineE2EConfig({ port: 4180, webServerTimeout: 60 }) as {
      webServer: { command: string; timeout: number; url: string };
      globalTeardown?: string;
    };
    expect(config.webServer.timeout).toBe(60_000);
    expect(config.webServer.url).toBe('http://127.0.0.1:4180');
    expect(config.webServer.command).toContain(
      'vite build --config tests/e2e/vite.config.ts --sourcemap',
    );
    expect(config.globalTeardown).toContain('e2e-coverage-teardown.mjs');
    expect(process.env.NODE_OPTIONS ?? '').toContain('e2e-coverage-preload.mjs');
  });
});

describe('E2E 覆盖率汇总', () => {
  it('只统计 src 目录并汇总行/函数/分支覆盖率', () => {
    const data = {
      '/repo/src/widget.ts': {
        statementMap: {
          0: { start: { line: 1 } },
          1: { start: { line: 2 } },
          2: { start: { line: 3 } },
          3: { start: { line: 4 } },
        },
        s: { 0: 1, 1: 1, 2: 1, 3: 0 },
        fnMap: { 0: {}, 1: {} },
        f: { 0: 1, 1: 0 },
        b: { 0: [1, 0] },
      },
      '/repo/examples/main.ts': {
        statementMap: { 0: { start: { line: 1 } } },
        s: { 0: 0 },
        fnMap: {},
        f: {},
        b: {},
      },
    };
    const summary = summarizeIstanbulData(data, '/repo/src');
    expect(Object.keys(summary ?? {})).toContain('/repo/src/widget.ts');
    expect(Object.keys(summary ?? {})).not.toContain('/repo/examples/main.ts');
    expect(summary?.total).toMatchObject({
      lines: { total: 4, covered: 3, pct: 75 },
      functions: { total: 2, covered: 1, pct: 50 },
      branches: { total: 2, covered: 1, pct: 50 },
    });
    expect(uncoveredLines(data, '/repo/src')).toEqual({ '/repo/src/widget.ts': [4] });
    expect(coverageGateFailure(summary)).toContain('未达 100%');
    expect(coverageGateFailure(null)).toBe('E2E 覆盖率未采集');
    expect(
      coverageGateFailure({
        total: { lines: { total: 4, covered: 4, pct: 100 } },
      } as never),
    ).toBeNull();
  });

  it('从测试构建 source map 映射回 src 并输出 coverage-summary', async () => {
    const root = await mkdtemp(join(tmpdir(), 'uilo-e2e-coverage-'));
    try {
      await mkdir(join(root, 'src'), { recursive: true });
      await mkdir(join(root, 'examples'), { recursive: true });
      await writeFile(
        join(root, 'src/widget.ts'),
        [
          'export const label = (on: boolean) => (on ? "on" : "off");',
          'export const value = 1;',
        ].join('\n'),
      );
      await writeFile(
        join(root, 'examples/main.ts'),
        'import { label } from "../src/widget";\nconsole.log(label(true));\n',
      );
      await build({
        root,
        configFile: false,
        logLevel: 'silent',
        build: {
          outDir: join(root, 'tests/e2e/dist'),
          emptyOutDir: true,
          sourcemap: true,
          minify: false,
          rollupOptions: { input: join(root, 'examples/main.ts') },
        },
      });
      const jsFile = readdirSync(join(root, 'tests/e2e/dist/assets')).find((file) =>
        file.endsWith('.js'),
      );
      expect(jsFile).toBeTruthy();
      const source = await readFile(join(root, 'tests/e2e/dist/assets', jsFile), 'utf8');
      const rawDir = join(root, 'tests/artifacts/run-1/coverage/raw');
      await mkdir(rawDir, { recursive: true });
      await writeFile(
        join(rawDir, 'case.json'),
        JSON.stringify({
          scripts: [
            {
              url: `http://127.0.0.1:4175/assets/${jsFile}`,
              functions: [
                {
                  functionName: '',
                  isBlockCoverage: true,
                  ranges: [{ startOffset: 0, endOffset: source.length, count: 1 }],
                },
              ],
            },
          ],
        }),
      );
      const summary = await summarizeE2ECoverage({ rootDir: root, runId: 'run-1' });
      expect(summary).not.toBeNull();
      const entries = Object.keys(summary ?? {});
      expect(entries.some((file) => file.endsWith('/src/widget.ts'))).toBe(true);
      expect(entries.some((file) => file.includes('/examples/'))).toBe(false);
      const saved = JSON.parse(
        await readFile(join(root, 'tests/artifacts/run-1/coverage/coverage-summary.json'), 'utf8'),
      );
      expect(saved.total.lines.pct).toBe(100);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  }, 30_000);
});
