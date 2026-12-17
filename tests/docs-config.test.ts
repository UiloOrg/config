import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, test } from 'vitest';

import {
  clearUiloConfigCache,
  defineUiloConfig,
  docsSites,
  loadUiloConfig,
  siteUrl,
  validateUiloConfig,
} from '../src/docs/index.mjs';
import { defineDocsSiteConfig, docsSiteLink } from '../src/docs-site/index.mjs';

const roots: string[] = [];

const tempRoot = async () => {
  const root = await mkdtemp(join(tmpdir(), 'uilo-config-'));
  roots.push(root);
  await writeFile(join(root, 'package.json'), JSON.stringify({ name: 'demo' }));
  return root;
};

afterEach(async () => {
  for (const root of roots.splice(0)) {
    clearUiloConfigCache(root);
    await rm(root, { recursive: true, force: true });
  }
});

test('loads uilo.config.mjs and keeps docs configuration', async () => {
  const root = await tempRoot();
  await writeFile(
    join(root, 'uilo.config.mjs'),
    `export default {
      rules: { always: ['core/规则体系'], resident: [] },
      docs: {
        package: { kind: 'component', name: 'UDemo', siteId: 'kit', sitePath: 'components/demo' },
      },
    };
`,
  );

  const loaded = loadUiloConfig(root);

  assert.equal(loaded.error, null);
  assert.equal(loaded.legacy, false);
  assert.equal(loaded.config.docs?.package?.kind, 'component');
  assert.equal(loaded.config.rules?.always[0], 'core/规则体系');
});

test('falls back to rules.config and reports deprecation', async () => {
  const root = await tempRoot();
  await writeFile(
    join(root, 'rules.config.mjs'),
    "export default { always: ['frontend/组件规范'], resident: [] };\n",
  );

  const loaded = loadUiloConfig(root);

  assert.equal(loaded.legacy, true);
  assert.deepEqual(loaded.config.rules, {
    always: ['frontend/组件规范'],
    resident: [],
  });
  assert.ok(loaded.warnings.some((item) => item.includes('rules.config')));
});

test('uilo.config takes precedence over legacy rules.config', async () => {
  const root = await tempRoot();
  await writeFile(
    join(root, 'rules.config.mjs'),
    "export default { always: ['old'], resident: [] };\n",
  );
  await writeFile(
    join(root, 'uilo.config.mjs'),
    "export default { rules: { always: ['new'], resident: [] } };\n",
  );

  const loaded = loadUiloConfig(root);

  assert.equal(loaded.legacy, false);
  assert.deepEqual(loaded.config.rules?.always, ['new']);
});

test('invalid config file returns an error instead of throwing', async () => {
  const root = await tempRoot();
  await writeFile(join(root, 'uilo.config.json'), '{ broken');

  const loaded = loadUiloConfig(root);

  assert.equal(loaded.config.docs, undefined);
  assert.match(loaded.error ?? '', /uilo\.config\.json/);
});

test('defineUiloConfig is an identity helper', () => {
  const config = defineUiloConfig({ docs: { package: { kind: 'library' } } });
  assert.equal(config.docs?.package?.kind, 'library');
});

test('siteUrl keeps locale and base for every matrix site', () => {
  for (const [id, site] of Object.entries(docsSites)) {
    assert.equal(
      siteUrl(id as keyof typeof docsSites, 'guide/start'),
      `${site.origin}${site.base}guide/start`,
    );
    assert.equal(
      siteUrl(id as keyof typeof docsSites, '/guide/start', 'zh-CN'),
      `${site.origin}${site.base}zh-CN/guide/start`,
    );
  }
});

test('siteUrl supports origin and base overrides', () => {
  assert.equal(
    siteUrl('kit', 'components/button', 'zh-CN', { origin: 'https://example.test', base: '/ui' }),
    'https://example.test/ui/zh-CN/components/button',
  );
});

test('validateUiloConfig accepts a package-only config and rejects unknown kinds', () => {
  assert.deepEqual(
    validateUiloConfig({
      docs: { package: { kind: 'cli', siteId: 'cli', sitePath: 'cli/create' } },
    }),
    [],
  );

  const issues = validateUiloConfig({
    // @ts-expect-error 故意传入非法 kind
    docs: { package: { kind: 'widget' } },
  });
  assert.ok(issues.some((item) => item.includes('docs.package.kind')));
});

test('validateUiloConfig validates site sources and routes', () => {
  const issues = validateUiloConfig({
    docs: {
      site: {
        siteId: 'kit',
        outDir: 'docs',
        sources: [{ dir: 'packages/basic', group: 'basic' }],
        // @ts-expect-error 故意传入非法 route key
        routes: { widget: 'widgets' },
      },
    },
  });
  assert.ok(issues.some((item) => item.includes('docs.site.routes.widget')));
});

test('validateUiloConfig validates EJS template paths', () => {
  const issues = validateUiloConfig({
    docs: {
      package: {
        kind: 'component',
        templates: { readme: 123 as unknown as string },
      },
      site: {
        siteId: 'kit',
        outDir: 'docs',
        sources: [],
        templates: { overview: '' },
      },
    },
  });
  assert.ok(issues.some((item) => item.includes('docs.package.templates.readme')));
  assert.ok(issues.some((item) => item.includes('docs.site.templates.overview')));
});

test('defineDocsSiteConfig centralizes base, locales, site switcher and sidebar', () => {
  const config = defineDocsSiteConfig({
    siteId: 'kit',
    title: 'Uilo Kit',
    description: 'Components',
    nav: {
      'en-US': [{ text: 'Guide', link: '/guide' }],
      'zh-CN': [{ text: '指南', link: '/zh-CN/guide' }],
    },
    sidebar: {
      'en-US': [{ text: 'Basic', items: [] }],
      'zh-CN': [{ text: '基础', items: [] }],
    },
    themeConfig: { socialLinks: [] },
  });

  assert.equal(config.base, '/kit/');
  assert.equal(config.srcExclude.includes('agents/**'), true);
  assert.equal(config.themeConfig.sidebar?.[0]?.text, 'Basic');
  assert.equal(config.locales['zh-CN'].themeConfig.sidebar?.[0]?.text, '基础');
  const navItems = config.locales['zh-CN'].themeConfig.nav as {
    text: string;
    items?: { text: string; link?: string; items?: { text: string; link?: string }[] }[];
  }[];
  const switcher = navItems.find((item) => item.text === '生态系统');
  const official = switcher?.items?.[0];
  assert.equal(official?.text, '官方站点');
  assert.ok(official?.items?.some((item) => item.text === '命令行'));
  assert.ok(official?.items?.every((item) => item.text !== '组件库'));
  assert.equal(docsSiteLink('kit'), 'https://uiloorg.github.io/kit/');
  assert.equal(docsSiteLink('kit', 'zh-CN'), 'https://uiloorg.github.io/kit/zh-CN/');
  assert.deepEqual(config.markdown.theme, { light: 'github-dark', dark: 'github-dark' });
  assert.equal(config.markdown.lineNumbers, false);
  assert.deepEqual(config.markdown.languageAlias, { ejs: 'html' });
});

test('defineDocsSiteConfig keeps shared code theme when markdown options are overridden', () => {
  const config = defineDocsSiteConfig({
    siteId: 'cli',
    title: 'Uilo CLI',
    markdown: { config: () => undefined },
  });

  assert.deepEqual(config.markdown.theme, { light: 'github-dark', dark: 'github-dark' });
  assert.equal(config.markdown.lineNumbers, false);
  assert.equal(typeof config.markdown.config, 'function');
});

test('validateUiloConfig accepts docs input/output and falls back to legacy paths', () => {
  assert.deepEqual(
    validateUiloConfig({
      docs: {
        package: { kind: 'library', input: 'docs-src', output: 'dist-readme' },
        site: {
          siteId: 'platform',
          input: [{ dir: 'modules/demo', group: 'tools' }],
          output: 'site-docs',
        },
      },
    }),
    [],
  );
  assert.deepEqual(
    validateUiloConfig({
      docs: {
        package: {
          kind: 'library',
          input: {
            root: '.',
            packageJson: 'package.json',
            entry: 'lib/index.ts',
            source: ['lib/**/*.ts', '!lib/**/*.test.ts'],
            types: 'lib/**/*.d.ts',
            examples: { 'zh-CN': 'demos/zh/*.vue', 'en-US': 'demos/en/*.vue' },
            content: 'docs/{locale}/**/*.md',
            i18n: 'docs/i18n/{locale}.json',
            cliLocales: { 'zh-CN': 'locales/zh-CN.json' },
            templates: { readme: 'templates/readme.ejs' },
          },
          output: {
            root: 'dist',
            readme: { 'zh-CN': 'zh/README.{locale}.md', 'en-US': 'README.md' },
          },
        },
        site: {
          siteId: 'platform',
          input: {
            root: 'workspace',
            entries: [
              { dir: ['packages/*', '!packages/internal'], group: 'ui', ignore: '**/node_modules' },
            ],
          },
          output: {
            root: 'site/content',
            pages: '.',
            sidebar: 'config/sidebar.json',
            manifest: 'meta/manifest.json',
            missing: 'meta/missing.json',
          },
        },
      },
    }),
    [],
  );
  const issues = validateUiloConfig({
    docs: {
      package: {
        kind: 'library',
        input: { source: 1, content: { 'zh-CN': [] } },
        output: { readme: ['README.md'] },
      },
      site: {
        siteId: 'platform',
        // @ts-expect-error 故意传入非法 input
        input: [{ dir: 'modules/demo' }],
        output: { pages: 1 },
      },
    },
  });
  assert.ok(issues.some((item) => item.includes('docs.package.input.source')));
  assert.ok(issues.some((item) => item.includes('docs.package.input.content')));
  assert.ok(issues.some((item) => item.includes('docs.package.output.readme')));
  assert.ok(issues.some((item) => item.includes('docs.site.output.pages')));
  assert.ok(issues.some((item) => item.includes('docs.site.input[0]')));
});

test('validateUiloConfig rejects invalid input/output path shapes', () => {
  const issues = validateUiloConfig({
    docs: {
      package: {
        kind: 'library',
        input: '',
        output: 1 as unknown as string,
        i18n: { source: 1 as unknown as string },
      },
      site: {
        siteId: 'platform',
        input: { root: 1 as unknown as string, entries: 'packages/*' as unknown as [] },
        output: 'docs',
        categories: { tools: { label: 'bad' as unknown as Record<string, string> } },
        plugins: [{ name: 1 as unknown as string }],
        nav: 'bad' as unknown as unknown[],
      },
    },
  });
  assert.ok(issues.some((item) => item.includes('docs.package.input')));
  assert.ok(issues.some((item) => item.includes('docs.package.output')));
  assert.ok(issues.some((item) => item.includes('docs.package.i18n.source')));
  assert.ok(issues.some((item) => item.includes('docs.site.input.root')));
  assert.ok(issues.some((item) => item.includes('docs.site.input.entries')));
  assert.ok(issues.some((item) => item.includes('docs.site.categories.tools.label')));
  assert.ok(issues.some((item) => item.includes('docs.site.plugins[0]')));
  assert.ok(issues.some((item) => item.includes('docs.site.nav')));
});

test('validateUiloConfig validates site overview and themePage', () => {
  const issues = validateUiloConfig({
    docs: {
      package: { kind: 'library', name: '@uilo/demo', title: 1 },
      site: {
        siteId: 'kit',
        outDir: 'docs',
        sources: [],
        overview: { style: 'grid', path: '' },
        themePage: {
          'en-US': { title: 'Theme', lead: 'Lead', overview: 'All', sections: 'bad' },
        },
      },
    },
  });
  assert.ok(issues.some((issue) => issue.includes('overview.style')));
  assert.ok(issues.some((issue) => issue.includes('overview.path')));
  assert.ok(issues.some((issue) => issue.includes('docs.package.title')));
  assert.ok(issues.some((issue) => issue.includes('themePage.en-US.sections')));
});
