import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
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
import {
  defineDocsSiteConfig,
  docsPagePath,
  docsPageUrl,
  docsSiteLink,
  mergeDocsNav,
  readDocsNav,
} from '../src/docs-site/index.mjs';
import { append, composeConfig, map, ops, removeBy } from '../src/compose/index.mjs';
import { defaultRules, defaultRulesRepo } from '../src/rules/config.mjs';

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
      rules: { always: ['core/document-system'] },
      docs: {
        package: { kind: 'component', name: 'UDemo', siteId: 'kit', sitePath: 'components/demo' },
      },
    };
`,
  );

  const loaded = loadUiloConfig(root);

  assert.equal(loaded.error, null);
  assert.equal(loaded.config.docs?.package?.kind, 'component');
  assert.equal(loaded.config.rules?.always[0], 'core/document-system');
});

test('ignores legacy rules.config files', async () => {
  const root = await tempRoot();
  await writeFile(
    join(root, 'rules.config.mjs'),
    "export default { always: ['frontend/component'] };\n",
  );

  const loaded = loadUiloConfig(root);

  assert.equal(loaded.config.rules, undefined);
  assert.equal(loaded.error, null);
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

test('validateUiloConfig validates site input entries and routes', () => {
  const issues = validateUiloConfig({
    docs: {
      site: {
        siteId: 'kit',
        input: { entries: [{ dir: 'packages/basic/*', group: 'basic' }] },
        output: { root: 'docs' },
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
        input: { templates: { readme: 123 as unknown as string } },
      },
      site: {
        siteId: 'kit',
        input: { entries: [] },
        output: { root: 'docs' },
        templates: { overview: '' },
      },
    },
  });
  assert.ok(issues.some((item) => item.includes('docs.package.input.templates.readme')));
  assert.ok(issues.some((item) => item.includes('docs.site.templates.overview')));
});

test('docs-site nav helpers merge generated navigation and tolerate missing files', async () => {
  const root = await tempRoot();
  const file = join(root, 'nav.json');
  await writeFile(
    file,
    JSON.stringify({ 'en-US': [{ text: 'Reports', link: '/reports/' }] }, null, 2),
  );

  assert.deepEqual(readDocsNav(file), {
    'en-US': [{ text: 'Reports', link: '/reports/' }],
  });
  assert.deepEqual(readDocsNav(join(root, 'missing.json')), {});
  await writeFile(file, '[]');
  assert.deepEqual(readDocsNav(file), {});
  assert.deepEqual(
    mergeDocsNav(
      { 'en-US': [{ text: 'Guide', link: '/guide/' }], 'zh-CN': [{ text: '指南' }] },
      { 'en-US': [{ text: 'Reports', link: '/reports/' }] },
    ),
    {
      'en-US': [
        { text: 'Guide', link: '/guide/' },
        { text: 'Reports', link: '/reports/' },
      ],
      'zh-CN': [{ text: '指南' }],
    },
  );
});

test('docsSiteLink uses a client-resolved dev host and exposes the root site in dev', () => {
  const moduleUrl = new URL('../src/docs-site/index.mjs', import.meta.url).href;
  const script = `
    const { docsSiteLink, docsSiteSwitcher } = await import(${JSON.stringify(moduleUrl)});
    console.log(JSON.stringify({
      root: docsSiteLink('root'),
      rootZh: docsSiteLink('root', 'zh-CN'),
      kit: docsSiteLink('kit'),
      switcher: docsSiteSwitcher('kit', 'zh-CN'),
    }));
  `;
  const output = execFileSync(process.execPath, ['--input-type=module', '-e', script], {
    encoding: 'utf8',
    timeout: 30000,
    env: { ...process.env, UILO_DOCS_DEV: '1' },
  });
  const data = JSON.parse(output.trim().split('\n').at(-1) ?? '{}') as {
    root: string;
    rootZh: string;
    kit: string;
    switcher: {
      items: { text: string; items: { text: string; link: string }[] }[];
    };
  };
  assert.equal(data.root, 'http://uilo-docs-dev.invalid:5176/uilo-stack/');
  assert.equal(data.rootZh, 'http://uilo-docs-dev.invalid:5176/uilo-stack/zh-CN/');
  assert.equal(data.kit, 'http://uilo-docs-dev.invalid:6069/kit/');
  const sites = data.switcher.items[0].items;
  assert.ok(sites.some((item) => item.link.includes(':5176/uilo-stack/zh-CN/')));
  assert.ok(
    sites.every((item) => !item.text.includes('运行时') && !item.text.includes('平台能力')),
  );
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
  assert.ok(
    official?.items?.every((item) => item.text !== '桌面运行时' && item.text !== '平台能力'),
  );
  assert.equal(docsSiteLink('kit'), 'https://uiloorg.github.io/kit/');
  assert.equal(docsSiteLink('kit', 'zh-CN'), 'https://uiloorg.github.io/kit/zh-CN/');
  assert.deepEqual(config.markdown.theme, { light: 'github-dark', dark: 'github-dark' });
  assert.equal(config.markdown.lineNumbers, false);
  assert.deepEqual(config.markdown.languageAlias, { ejs: 'html' });
});

test('docsPagePath and docsPageUrl map markdown to clean locale URLs', () => {
  assert.equal(docsPagePath('index.md'), '');
  assert.equal(docsPagePath('guide/index.md'), 'guide/');
  assert.equal(docsPagePath('guide/faq.md'), 'guide/faq');
  assert.equal(docsPagePath('zh-CN/index.md'), 'zh-CN/');
  assert.equal(docsPagePath('zh-CN/components/button.md'), 'zh-CN/components/button');
  assert.equal(docsPageUrl('cli', 'index.md'), 'https://uiloorg.github.io/cli/');
  assert.equal(
    docsPageUrl('kit', 'zh-CN/guide/index.md'),
    'https://uiloorg.github.io/kit/zh-CN/guide/',
  );
  assert.equal(
    docsPageUrl('kit', 'components/button.md'),
    'https://uiloorg.github.io/kit/components/button',
  );
  assert.throws(() => docsPageUrl('unknown' as keyof typeof docsSites, 'index.md'), /未知站点/);
});

const shareContext = (overrides: Record<string, unknown> = {}) => ({
  page: 'guide/index.md',
  pageData: { relativePath: 'guide/index.md' },
  siteData: {
    lang: 'en-US',
    title: 'Uilo Kit',
    description: 'Desktop component library',
    locales: { root: { lang: 'en-US' }, 'zh-CN': { lang: 'zh-CN' } },
  },
  title: 'Guide | Uilo Kit',
  description: 'Guide description',
  head: [],
  ...overrides,
});

interface ShareConfig {
  transformHead?: (context: Record<string, unknown>) => Promise<unknown[]>;
}

const shareTags = (tags: unknown[]) => tags.map((tag) => tag as [string, Record<string, string>]);

const metaContent = (tags: [string, Record<string, string>][], key: string) =>
  tags.find(([, attrs]) => attrs.property === key || attrs.name === key)?.[1].content;

const metaCount = (tags: [string, Record<string, string>][], key: string) =>
  tags.filter(([, attrs]) => attrs.property === key || attrs.name === key).length;

test('defineDocsSiteConfig generates Open Graph and Twitter Card tags per page and locale', async () => {
  const disabled = defineDocsSiteConfig({ siteId: 'kit', title: 'Uilo Kit' });
  assert.equal((disabled as ShareConfig).transformHead, undefined);

  const config = defineDocsSiteConfig({
    siteId: 'kit',
    title: 'Uilo Kit',
    description: { 'en-US': 'Components EN', 'zh-CN': '组件中文' },
    share: {
      image: { 'en-US': 'og-image.png', 'zh-CN': 'zh-CN/og-image.png' },
      twitterSite: 'uiloorg',
    },
  }) as ShareConfig;
  assert.equal('share' in config, false);
  assert.equal(typeof config.transformHead, 'function');

  const enTags = shareTags(
    await config.transformHead!(shareContext({ title: 'Guide | Uilo Kit' })),
  );
  const en = new Map(
    enTags
      .filter(([tag]) => tag === 'meta' || tag === 'link')
      .map(([, attrs]) => [
        attrs.property ?? attrs.name ?? `link:${attrs.rel}`,
        attrs.content ?? attrs.href,
      ]),
  );
  assert.equal(en.get('link:canonical'), 'https://uiloorg.github.io/kit/guide/');
  assert.equal(en.get('og:type'), 'website');
  assert.equal(en.get('og:site_name'), 'Uilo Kit');
  assert.equal(en.get('og:title'), 'Guide | Uilo Kit');
  assert.equal(en.get('og:description'), 'Guide description');
  assert.equal(en.get('og:url'), 'https://uiloorg.github.io/kit/guide/');
  assert.equal(en.get('og:locale'), 'en_US');
  assert.equal(en.get('og:locale:alternate'), 'zh_CN');
  assert.equal(en.get('og:image'), 'https://uiloorg.github.io/kit/og-image.png');
  assert.equal(en.get('og:image:type'), 'image/png');
  assert.equal(en.get('og:image:width'), '1200');
  assert.equal(en.get('og:image:height'), '630');
  assert.equal(en.get('og:image:alt'), 'Uilo Kit — Desktop component library');
  assert.equal(en.get('twitter:card'), 'summary_large_image');
  assert.equal(en.get('twitter:title'), 'Guide | Uilo Kit');
  assert.equal(en.get('twitter:description'), 'Guide description');
  assert.equal(en.get('twitter:image'), 'https://uiloorg.github.io/kit/og-image.png');
  assert.equal(en.get('twitter:image:alt'), 'Uilo Kit — Desktop component library');
  assert.equal(en.get('twitter:site'), '@uiloorg');

  const zhTags = shareTags(
    await config.transformHead!(
      shareContext({
        page: 'zh-CN/guide/index.md',
        pageData: { relativePath: 'zh-CN/guide/index.md' },
        siteData: {
          lang: 'zh-CN',
          title: 'Uilo Kit',
          description: '组件中文',
          locales: { root: { lang: 'en-US' }, 'zh-CN': { lang: 'zh-CN' } },
        },
        title: '指南 | Uilo Kit',
        description: '指南描述',
      }),
    ),
  );
  assert.equal(metaContent(zhTags, 'og:locale'), 'zh_CN');
  assert.equal(metaContent(zhTags, 'og:locale:alternate'), 'en_US');
  assert.equal(metaContent(zhTags, 'og:url'), 'https://uiloorg.github.io/kit/zh-CN/guide/');
  assert.equal(metaContent(zhTags, 'og:image'), 'https://uiloorg.github.io/kit/zh-CN/og-image.png');

  const multiLocale = defineDocsSiteConfig({
    siteId: 'kit',
    title: 'Uilo Kit',
    share: true,
  }) as ShareConfig;
  const multiTags = shareTags(
    await multiLocale.transformHead!(
      shareContext({
        siteData: {
          lang: 'en-US',
          title: 'Uilo Kit',
          description: 'Components',
          locales: {
            root: { lang: 'en-US' },
            'zh-CN': { lang: 'zh-CN' },
            'ja-JP': { lang: 'ja-JP' },
          },
        },
      }),
    ),
  );
  const alternates = multiTags.filter(([, attrs]) => attrs.property === 'og:locale:alternate');
  assert.deepEqual(
    alternates.map(([, attrs]) => attrs.content),
    ['zh_CN', 'ja_JP'],
  );

  const copyConfig = defineDocsSiteConfig({
    siteId: 'kit',
    title: 'Uilo Kit',
    share: {
      title: { 'en-US': 'Share title', 'zh-CN': '分享标题' },
      description: { 'en-US': 'Share description', 'zh-CN': '分享描述' },
      image: 'og-image.png',
    },
  }) as ShareConfig;
  const copyTags = shareTags(await copyConfig.transformHead!(shareContext()));
  assert.equal(metaContent(copyTags, 'og:title'), 'Share title');
  assert.equal(metaContent(copyTags, 'og:description'), 'Share description');
  assert.equal(metaContent(copyTags, 'twitter:title'), 'Share title');
  assert.equal(metaContent(copyTags, 'twitter:description'), 'Share description');
  const copyZhTags = shareTags(
    await copyConfig.transformHead!(
      shareContext({
        pageData: { relativePath: 'zh-CN/index.md' },
        siteData: {
          lang: 'zh-CN',
          title: 'Uilo Kit',
          description: '组件中文',
          locales: { root: { lang: 'en-US' }, 'zh-CN': { lang: 'zh-CN' } },
        },
      }),
    ),
  );
  assert.equal(metaContent(copyZhTags, 'og:title'), '分享标题');
  assert.equal(metaContent(copyZhTags, 'og:description'), '分享描述');
});

test('defineDocsSiteConfig share tags skip 404 pages and respect existing or custom head', async () => {
  const config = defineDocsSiteConfig({
    siteId: 'cli',
    title: 'Uilo CLI',
    share: true,
  }) as ShareConfig;
  assert.equal(typeof config.transformHead, 'function');

  const noImage = shareTags(await config.transformHead!(shareContext()));
  assert.equal(metaContent(noImage, 'twitter:card'), 'summary');
  assert.equal(metaContent(noImage, 'og:image'), undefined);

  const notFound = await config.transformHead!(
    shareContext({
      page: '404.md',
      pageData: { relativePath: '404.md', isNotFound: true },
    }),
  );
  assert.deepEqual(notFound, []);

  const customConfig = defineDocsSiteConfig({
    siteId: 'cli',
    title: 'Uilo CLI',
    share: { image: 'og-image.png' },
    transformHead: async () => [['meta', { property: 'og:title', content: 'Custom title' }]],
  }) as ShareConfig;
  const tags = shareTags(
    await customConfig.transformHead!(
      shareContext({
        head: [['meta', { property: 'og:description', content: 'Frontmatter description' }]],
      }),
    ),
  );
  assert.equal(metaContent(tags, 'og:title'), 'Custom title');
  assert.equal(metaCount(tags, 'og:title'), 1);
  assert.equal(metaCount(tags, 'og:description'), 0);
  assert.equal(metaContent(tags, 'twitter:title'), 'Guide | Uilo Kit');

  assert.throws(
    () =>
      defineDocsSiteConfig({
        siteId: 'cli',
        title: 'Uilo CLI',
        share: 'yes' as unknown as boolean,
      }),
    /share 必须是布尔值或配置对象/,
  );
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

test('defineDocsSiteConfig localizes description/footer and keeps factory defaults merged', () => {
  const config = defineDocsSiteConfig({
    siteId: 'kit',
    title: 'Uilo Kit',
    description: {
      'en-US': 'Components EN',
      'zh-CN': '组件中文',
    },
    footer: {
      message: {
        'en-US': 'Footer EN',
        'zh-CN': '页脚中文',
      },
    },
    favicon: 'brand/uilo-kit-favicon.svg',
    srcExclude: ['extra/**'],
    nav: {
      'en-US': [{ text: 'Guide', link: '/guide/' }],
      'zh-CN': [{ text: '指南', link: '/zh-CN/guide/' }],
    },
    sidebar: {
      'en-US': { '/guide/': [] },
      'zh-CN': { '/zh-CN/guide/': [] },
    },
    locales: {
      'zh-CN': { themeConfig: { outline: { level: [2, 3], label: '自定义目录' } } },
    },
  });

  assert.equal(config.description, 'Components EN');
  assert.equal(config.markdown.lineNumbers, false);
  assert.deepEqual(config.markdown.theme, { light: 'github-dark', dark: 'github-dark' });
  assert.ok(config.srcExclude.includes('agents.custom/**'));
  assert.ok(config.srcExclude.includes('agents.project/**'));
  assert.ok(config.srcExclude.includes('agents.project.custom/**'));
  assert.ok(config.srcExclude.includes('agents.local/**'));
  assert.ok(config.srcExclude.includes('.uilo-docs/**'));
  assert.ok(config.srcExclude.includes('extra/**'));

  const head = JSON.stringify(config.head);
  assert.match(head, /brand\/uilo-kit-favicon\.svg/);
  assert.match(head, /maximum-scale=1/);
  assert.match(head, /text-scale/);

  const zh = config.locales['zh-CN'] as {
    description: string;
    themeConfig: {
      nav: { link?: string }[];
      sidebar: Record<string, unknown[]>;
      footer: { message: string };
      editLink: { text: string };
      outline: { label: string };
    };
  };
  assert.equal(zh.description, '组件中文');
  assert.equal(zh.themeConfig.footer.message, '页脚中文');
  assert.equal(zh.themeConfig.editLink.text, '在 GitHub 编辑此页');
  assert.equal(zh.themeConfig.outline.label, '自定义目录');
  assert.equal(zh.themeConfig.sidebar['/zh-CN/guide/']?.length, 0);
  assert.ok(zh.themeConfig.nav.some((item) => item.link === '/zh-CN/guide/'));
});

test('validateUiloConfig accepts documented package build fields and nav output', () => {
  assert.deepEqual(
    validateUiloConfig({
      docs: {
        package: {
          kind: 'cli',
          name: 'uilo-demo',
          slug: 'demo',
          siteId: 'cli',
          sitePath: 'cli/demo',
          examplesOrder: ['BasicDemo'],
          flushExamples: true,
          readmeBanner: 'banner.svg',
          commands: [
            {
              name: 'demo',
              aliases: ['d'],
              summary: { 'zh-CN': '演示', 'en-US': 'Demo' },
              usage: 'uilo-demo <name>',
              args: [{ name: 'name', required: true, description: '名称' }],
              options: [
                {
                  name: '--watch',
                  alias: '-w',
                  type: 'boolean',
                  description: { 'zh-CN': '监听', 'en-US': 'Watch' },
                },
              ],
              examples: [
                {
                  key: 'basic',
                  title: { 'zh-CN': '基础', 'en-US': 'Basic' },
                  code: 'uilo-demo app',
                },
              ],
            },
          ],
        },
        site: {
          siteId: 'cli',
          ignore: '**/legacy/**',
          input: { entries: [{ dir: 'packages/*', group: 'cli' }] },
          output: { root: 'docs', nav: 'config/nav.json' },
          nav: { 'en-US': [{ text: 'Guide', link: '/guide/' }] },
          sidebar: { 'en-US': { '/guide/': [{ text: 'Start', items: [] }] } },
        },
      },
    }),
    [],
  );

  const issues = validateUiloConfig({
    docs: {
      package: {
        kind: 'library',
        examplesOrder: [1] as unknown as string[],
        flushExamples: 'yes' as unknown as boolean,
        readmeBanner: { width: 0 },
        commands: [
          {
            name: '',
            summary: '',
            aliases: 'bad' as unknown as string[],
            options: [{ name: '--bad', type: 'array' }],
            examples: [{ key: '', title: '', code: '' }],
          },
        ],
      },
      site: {
        siteId: 'cli',
        ignore: [1] as unknown as string[],
        input: { entries: [{ dir: 'packages/*', group: 'cli' }] },
        output: { root: 'docs', nav: 1 as unknown as string },
        categories: { tools: { label: { 'zh-CN': 1 as unknown as string } } },
        areas: [
          {
            id: 'tools',
            path: 'tools',
            title: '工具',
            kinds: ['widget'],
            slugs: [1],
          },
        ],
        plugins: [{ name: 'bad-order', order: 'first' }],
        nav: { 'en-US': [{ link: '/missing-text' }] },
        sidebar: [],
      },
    },
  } as unknown as Parameters<typeof validateUiloConfig>[0]);
  for (const field of [
    'docs.package.examplesOrder',
    'docs.package.flushExamples',
    'docs.package.readmeBanner.width',
    'docs.package.commands[0].name',
    'docs.package.commands[0].summary',
    'docs.package.commands[0].aliases',
    'docs.package.commands[0].options[0].type',
    'docs.package.commands[0].examples[0]',
    'docs.site.ignore',
    'docs.site.output.nav',
    'docs.site.categories.tools.label',
    'docs.site.areas[0].kinds',
    'docs.site.areas[0].slugs',
    'docs.site.plugins[0].order',
    'docs.site.nav.en-US',
    'docs.site.sidebar',
  ]) {
    assert.ok(
      issues.some((item) => item.includes(field)),
      `expected issue for ${field}, got: ${issues.join('; ')}`,
    );
  }
});

test('validateUiloConfig accepts canonical docs input/output shapes', () => {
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
  assert.ok(issues.some((item) => item.includes('docs.site.input 必须是')));
});

test('validateUiloConfig validates site llms sections and links', () => {
  assert.deepEqual(
    validateUiloConfig({
      docs: {
        site: {
          siteId: 'kit',
          input: { entries: [{ dir: 'packages/*', group: 'basic' }] },
          output: { root: 'docs' },
          llms: {
            sections: [
              {
                title: { 'zh-CN': 'Agent 接入', 'en-US': 'Agent setup' },
                links: [
                  {
                    title: { 'zh-CN': '接入说明', 'en-US': 'Setup guide' },
                    url: '/guide/agent-skill',
                    description: { 'zh-CN': '说明', 'en-US': 'Guide' },
                  },
                  { title: 'Raw', url: 'https://example.test/spec' },
                ],
              },
            ],
          },
        },
      },
    }),
    [],
  );
  const issues = validateUiloConfig({
    docs: {
      site: {
        siteId: 'kit',
        input: { entries: [{ dir: 'packages/*', group: 'basic' }] },
        output: { root: 'docs' },
        llms: {
          sections: [
            { title: 1, links: [] },
            { title: 'Group', links: 'bad' },
            {
              title: 'Group',
              links: [
                { title: 1, url: ' ' },
                { title: 'Ok', url: '/ok', description: 1 },
              ],
            },
          ],
        },
      },
    } as unknown as Parameters<typeof validateUiloConfig>[0],
  });
  assert.ok(issues.some((item) => item.includes('docs.site.llms.sections[0].title')));
  assert.ok(
    issues.some((item) => item.includes('docs.site.llms.sections[0].links 必须是非空数组')),
  );
  assert.ok(
    issues.some((item) => item.includes('docs.site.llms.sections[1].links 必须是非空数组')),
  );
  assert.ok(issues.some((item) => item.includes('docs.site.llms.sections[2].links[0].title')));
  assert.ok(issues.some((item) => item.includes('docs.site.llms.sections[2].links[0].url')));
  assert.ok(
    issues.some((item) => item.includes('docs.site.llms.sections[2].links[1].description')),
  );
  const malformed = validateUiloConfig({
    docs: {
      site: { siteId: 'kit', input: { entries: [] }, output: { root: 'docs' }, llms: [] },
    },
  });
  assert.ok(malformed.some((item) => item.includes('docs.site.llms 必须是对象')));
  const badSections = validateUiloConfig({
    docs: {
      site: {
        siteId: 'kit',
        input: { entries: [] },
        output: { root: 'docs' },
        llms: { sections: {} },
      },
    },
  });
  assert.ok(badSections.some((item) => item.includes('docs.site.llms.sections 必须是数组')));
});

test('validateUiloConfig rejects removed duplicate config fields', () => {
  const issues = validateUiloConfig({
    docs: {
      package: {
        kind: 'library',
        source: { entry: 'src/index.ts' },
        i18n: { source: 'zh-CN', locales: ['zh-CN'] },
        templates: { readme: 'templates/readme.ejs' },
      },
      site: {
        siteId: 'kit',
        outDir: 'docs',
        sources: [{ dir: 'packages/basic', group: 'basic' }],
      },
    } as unknown as Parameters<typeof validateUiloConfig>[0],
  });
  assert.ok(issues.some((item) => item.includes('docs.package.source 已移除')));
  assert.ok(issues.some((item) => item.includes('docs.package.i18n 已移除')));
  assert.ok(issues.some((item) => item.includes('docs.package.templates 已移除')));
  assert.ok(issues.some((item) => item.includes('docs.site.outDir 已移除')));
  assert.ok(issues.some((item) => item.includes('docs.site.sources 已移除')));
  assert.ok(issues.some((item) => item.includes('docs.site 需要 input')));
  assert.ok(issues.some((item) => item.includes('docs.site 需要 output')));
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
  assert.ok(issues.some((item) => item.includes('docs.package.i18n 已移除')));
  assert.ok(issues.some((item) => item.includes('docs.site.input.root')));
  assert.ok(issues.some((item) => item.includes('docs.site.input.entries')));
  assert.ok(issues.some((item) => item.includes('docs.site.output 必须是对象')));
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
        input: { entries: [] },
        output: { root: 'docs' },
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

test('validateUiloConfig validates rules outputs targets', () => {
  assert.deepEqual(
    validateUiloConfig({
      rules: { always: [], outputs: ['AGENTS.md', 'CLAUDE.md'] },
    }),
    [],
  );
  const issues = validateUiloConfig({
    rules: { always: [], outputs: ['OTHER.md'] },
  });
  assert.ok(issues.some((issue) => issue.includes('rules.outputs 只支持')));

  const duplicate = validateUiloConfig({
    rules: { always: [], outputs: ['CLAUDE.md', 'CLAUDE.md'] },
  });
  assert.ok(duplicate.some((issue) => issue.includes('rules.outputs 不能重复')));
});

test('composeConfig customizes defaultRules without mutating the base', () => {
  const custom = composeConfig(defaultRules, {
    always: ['core/document-system'],
    sources: ops(
      removeBy('name', '本地规则'),
      map((source: (typeof defaultRules.sources)[number]) =>
        source.name === '公共规则'
          ? {
              ...source,
              desc: '按 description 判断后读取全文。',
              exclude: [...(source.exclude ?? []), 'docs/agents/draft/**'],
            }
          : source,
      ),
      append({
        name: '项目 Skill',
        desc: '读取基准目录下 `<id>/SKILL.md`。',
        glob: 'skills/*/SKILL.md',
      }),
    ),
  });
  assert.deepEqual(
    custom.sources.map((source) => source.name),
    [
      '项目说明',
      '公共规则',
      '项目定制',
      '私有规则',
      '项目规则',
      '项目规则定制',
      '本地说明',
      '项目参考',
      '操作手册',
      '项目记录',
      '本地参考',
      '本地手册',
      '本地记录',
      '归档',
      '项目 Skill',
    ],
  );
  assert.equal(custom.sources[1].desc, '按 description 判断后读取全文。');
  assert.ok(custom.sources[1].exclude?.includes('docs/agents/draft/**'));
  assert.equal(defaultRules.sources[0].name, '项目说明');
  assert.equal(defaultRules.sources[1].name, '公共规则');
  assert.deepEqual(defaultRules.sources[1].inline, [
    'core/task-execution',
    'core/knowledge-capture',
  ]);
  assert.equal(defaultRules.sources[1].optional, true);
  assert.equal(
    defaultRules.sources[1].exclude?.some((pattern) => pattern.includes('core/task-execution')),
    false,
  );
  assert.equal(defaultRules.sources[2].name, '项目定制');
  assert.equal(defaultRules.sources[2].custom, true);
  assert.ok(defaultRules.sources[2].exclude?.includes('docs/agents.custom/private/**'));
  assert.equal(defaultRules.sources[3].name, '私有规则');
  assert.equal(defaultRules.sources[5].name, '项目规则定制');
  assert.equal(defaultRules.sources[14].name, '归档');
  assert.deepEqual(validateUiloConfig({ rules: custom }), []);
  assert.equal(
    defaultRules.sources.some((source) => source.name === '项目 Skill'),
    false,
  );
  assert.equal(defaultRulesRepo.sources[0].glob, '**/*.md');
  assert.equal(defaultRulesRepo.sources.length, 1);
  assert.equal(defaultRules.limit, 16384);
  assert.equal(defaultRules.totalLimit, 32768);
  assert.equal(defaultRules.indexLimit, 120);
  assert.equal(defaultRules.purity, false);
  assert.equal(defaultRules.minimalBootstrap, true);
  assert.equal(defaultRulesRepo.minimalBootstrap, true);
  assert.equal(defaultRulesRepo.totalLimit, 32768);
  assert.deepEqual(
    defaultRules.sources
      .filter((source) => source.index)
      .map((source) => [source.name, source.glob, source.index, source.optional]),
    [
      ['项目参考', 'docs/reference/**/*.md', 'docs/reference/index.md', true],
      ['操作手册', 'docs/runbooks/**/*.md', 'docs/runbooks/index.md', true],
      ['项目记录', 'docs/records/**/*.md', 'docs/records/index.md', true],
      ['本地参考', 'docs/reference.local/**/*.md', 'docs/reference.local/index.md', true],
      ['本地手册', 'docs/runbooks.local/**/*.md', 'docs/runbooks.local/index.md', true],
      ['本地记录', 'docs/records.local/**/*.md', 'docs/records.local/index.md', true],
      ['归档', 'docs/archive/**/*.md', 'docs/archive/index.md', true],
    ],
  );
});

test('validateUiloConfig validates rules.sources configuration', () => {
  assert.deepEqual(
    validateUiloConfig({
      rules: {
        always: [],
        sources: [
          { name: '公共规则', glob: 'docs/agents/*/*.md' },
          {
            name: '项目 Skill',
            desc: '读取 `<id>/SKILL.md`。',
            glob: ['/abs/project/skills/*/SKILL.md'],
            exclude: ['skills/archive/**'],
            inline: false,
          },
          { name: '项目说明', glob: 'AGENTS.project.md', inline: true },
          {
            name: '项目定制',
            custom: true,
            glob: 'docs/agents.custom/**/*.md',
          },
          {
            name: '项目规则定制',
            custom: { target: '项目规则' },
            glob: 'docs/agents.project.custom/**/*.md',
          },
          {
            name: '部分内联',
            glob: 'docs/agents/*/*.md',
            inline: [
              'security/baseline',
              'docs/agents/core/document-system.md',
              'docs/agents/testing/*.md',
            ],
          },
        ],
      },
    }),
    [],
  );
  const invalid = validateUiloConfig({
    rules: {
      always: [],
      sources: [
        { name: 'bad', glob: '/abs/skills/*' },
        { name: 'bad', glob: 'skills/*', exclude: ['../outside/**'] },
        { name: '', glob: [] },
        { name: 'x', glob: 'skills/*', desc: ' ' },
        { name: 'y', glob: 'skills/*', inline: 'yes' },
        { name: 'z', glob: 'skills/*', inline: [] },
        { name: 'w', glob: 'skills/*', inline: ['../outside'] },
        { name: 'bad-custom', glob: 'skills/*', custom: 'yes' },
        { name: 'bad-target', glob: 'skills/*', custom: { target: ' ' } },
        { name: 'bad-key', glob: 'skills/*', custom: { target: '公共规则', extra: true } },
        { name: 'conflict', glob: 'skills/*', custom: true, inline: true },
      ],
    },
  });
  assert.ok(invalid.some((issue) => issue.includes('rules.sources 分组名重复')));
  assert.ok(
    invalid.some((issue) => issue.includes('rules.sources[2].glob 必须是非空字符串或字符串数组')),
  );
  assert.ok(invalid.some((issue) => issue.includes('rules.sources[3].desc 必须是非空字符串')));
  assert.ok(
    invalid.some((issue) =>
      issue.includes('rules.sources[4].inline 必须是布尔值或非空选择器字符串数组'),
    ),
  );
  assert.ok(
    invalid.some((issue) =>
      issue.includes('rules.sources[5].inline 必须是布尔值或非空选择器字符串数组'),
    ),
  );
  assert.ok(
    invalid.some((issue) =>
      issue.includes('rules.sources[6].inline 必须是布尔值或非空选择器字符串数组'),
    ),
  );
  assert.ok(
    invalid.some((issue) =>
      issue.includes('rules.sources[1].exclude 必须是仓库内相对或绝对 glob 路径'),
    ),
  );
  assert.ok(invalid.some((issue) => issue.includes('rules.sources[7].custom 必须是布尔值')));
  assert.ok(
    invalid.some((issue) => issue.includes('rules.sources[8].custom.target 必须是非空字符串')),
  );
  assert.ok(
    invalid.some((issue) => issue.includes('rules.sources[9].custom.extra 不是支持的字段')),
  );
  assert.ok(invalid.some((issue) => issue.includes('rules.sources[10].custom 不能与 inline')));

  const notArray = validateUiloConfig({
    rules: { always: [], sources: { name: 'x', glob: 'skills/*' } },
  });
  assert.ok(notArray.some((issue) => issue.includes('rules.sources 必须是数组')));

  assert.deepEqual(validateUiloConfig({ rules: { always: [], limit: 24576 } }), []);
  for (const limit of [0, -1, 1.5, '16384', null, true]) {
    const issues = validateUiloConfig({ rules: { always: [], limit } });
    assert.ok(
      issues.some((issue) => issue.includes('rules.limit 必须是正整数（字节）')),
      `expected invalid limit: ${String(limit)}`,
    );
  }

  assert.deepEqual(
    validateUiloConfig({
      rules: {
        always: [],
        limit: 16384,
        totalLimit: 32768,
        indexLimit: 120,
        purity: false,
        sources: [
          {
            name: '项目参考',
            desc: '核对当前实现时使用（非规则）',
            glob: 'docs/reference/**/*.md',
            index: '.kilo/generated/reference-index.md',
            optional: true,
          },
          {
            name: '项目记录',
            desc: '仅查看状态时使用（非规则）',
            glob: 'docs/records/**/*.md',
            index: '.kilo/generated/records-index.md',
          },
        ],
      },
    }),
    [],
  );
  const badRules = validateUiloConfig({
    rules: {
      always: [],
      totalLimit: 0,
      indexLimit: 1.5,
      purity: 'yes',
      sources: [
        { name: '缺说明', glob: 'docs/reference/**/*.md', index: '.kilo/a.md' },
        { name: '缺索引', glob: 'docs/reference/**/*.md', desc: '说明' },
        {
          name: '坏索引',
          glob: 'docs/reference/**/*.md',
          desc: '说明',
          index: '../a.md',
        },
        {
          name: '非规则inline',
          glob: 'docs/reference/**/*.md',
          desc: '说明',
          index: '.kilo/a.md',
          inline: true,
        },
        {
          name: '规则用kind',
          glob: 'docs/agents/**/*.md',
          kind: 'rule',
        },
      ],
    },
  });
  assert.ok(badRules.some((issue) => issue.includes('rules.totalLimit 必须是正整数（字节）')));
  assert.ok(badRules.some((issue) => issue.includes('rules.indexLimit 必须是正整数')));
  assert.ok(badRules.some((issue) => issue.includes('rules.purity 必须是布尔值')));
  assert.ok(badRules.some((issue) => issue.includes('外置索引文档源必须提供触发说明')));
  assert.ok(badRules.some((issue) => issue.includes('kind 已移除')));
  assert.ok(badRules.some((issue) => issue.includes('index 必须是仓库内 .md 相对路径')));
  assert.ok(badRules.some((issue) => issue.includes('inline 仅内嵌索引规则源可用')));
  assert.ok(badRules.some((issue) => issue.includes('kind 已移除')));

  const unsupported = validateUiloConfig({
    rules: { always: [], resident: ['security/baseline'], skills: [] },
  });
  assert.ok(unsupported.some((issue) => issue.includes('rules.resident 不支持')));
  assert.ok(unsupported.some((issue) => issue.includes('rules.skills 不支持')));
});
