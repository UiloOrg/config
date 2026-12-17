import { docsSites } from '../docs/index.mjs';

export { docsSites, siteUrl } from '../docs/index.mjs';

const SITE_REPOS = {
  root: 'uilo-stack',
  kit: 'kit',
  cli: 'cli',
  runtime: 'runtime',
  platform: 'platform',
};

export const docsCodeTheme = { light: 'github-dark', dark: 'github-dark' };

export const docsMarkdownConfig = (overrides = {}) => {
  const { languageAlias, ...rest } = overrides;
  return {
    theme: docsCodeTheme,
    lineNumbers: false,
    languageAlias: { ejs: 'html', ...languageAlias },
    ...rest,
  };
};

export const docsSearchConfig = {
  provider: 'local',
  options: {
    locales: {
      root: {
        translations: {
          button: { buttonText: 'Search', buttonAriaLabel: 'Search' },
        },
      },
      'zh-CN': {
        translations: {
          button: { buttonText: '搜索', buttonAriaLabel: '搜索' },
        },
      },
    },
  },
};

const LOCALE_COPY = {
  'en-US': {
    outline: { level: [2, 3], label: 'On this page' },
    darkModeSwitchLabel: 'Appearance',
    darkModeSwitchTitle: 'Switch to dark mode',
    lightModeSwitchTitle: 'Switch to light mode',
    sidebarMenuLabel: 'Menu',
    returnToTopLabel: 'Return to top',
    docFooter: { prev: 'Previous page', next: 'Next page' },
    lastUpdated: { text: 'Last updated' },
    notFound: {
      title: 'Page not found',
      quote:
        "But if you don't change your direction, and if you keep looking, you may end up where you are heading.",
      linkLabel: 'Go to home',
      linkText: 'Take me home',
    },
  },
  'zh-CN': {
    outline: { level: [2, 3], label: '本页目录' },
    darkModeSwitchLabel: '外观',
    darkModeSwitchTitle: '切换到深色模式',
    lightModeSwitchTitle: '切换到浅色模式',
    sidebarMenuLabel: '菜单',
    returnToTopLabel: '回到顶部',
    docFooter: { prev: '上一页', next: '下一页' },
    lastUpdated: { text: '最后更新于' },
    notFound: {
      title: '页面不存在',
      quote: '如果方向不变、继续寻找，你可能会回到出发的地方。',
      linkLabel: '返回首页',
      linkText: '回到首页',
    },
  },
};

export const docsLocaleThemeConfig = (locale = 'en-US', overrides = {}) => ({
  ...(LOCALE_COPY[locale] ?? LOCALE_COPY['en-US']),
  ...overrides,
});

const DEV_SITE_LINKS = {
  kit: 'http://127.0.0.1:6069/kit/',
  cli: 'http://127.0.0.1:5173/cli/',
  platform: 'http://127.0.0.1:5174/platform/',
  runtime: 'http://127.0.0.1:5175/runtime/',
};

const isDocsDev = () => process.env.UILO_DOCS_DEV === '1' || process.argv.includes('dev');

export const docsSiteLink = (siteId, locale = 'en-US') => {
  const site = docsSites[siteId];
  if (!site) throw new Error(`[docs] 未知站点：${siteId}`);
  const prefix = locale && locale !== 'en-US' ? `${locale}/` : '';
  if (isDocsDev() && DEV_SITE_LINKS[siteId]) return `${DEV_SITE_LINKS[siteId]}${prefix}`;
  return `${site.origin}${site.base}${prefix}`;
};

const siteSwitcher = (siteId, locale) =>
  Object.values(docsSites)
    .filter((site) => site.id !== siteId)
    .filter((site) => !isDocsDev() || Boolean(DEV_SITE_LINKS[site.id]))
    .map((site) => ({
      text: site.label[locale] ?? site.label['en-US'] ?? site.id,
      link: docsSiteLink(site.id, locale),
    }));

export const docsSiteSwitcher = (siteId, locale) => ({
  text: locale === 'zh-CN' ? '生态系统' : 'Ecosystem',
  items: [
    {
      text: locale === 'zh-CN' ? '官方站点' : 'Official Sites',
      items: siteSwitcher(siteId, locale),
    },
  ],
});

const navFor = (siteId, locale, nav) => [
  ...(nav?.[locale] ?? []),
  docsSiteSwitcher(siteId, locale),
];

export const defineDocsSiteConfig = (options = {}) => {
  const {
    siteId,
    title,
    description,
    nav = {},
    sidebar = {},
    themeConfig = {},
    locales = {},
    editLink,
    footer,
    logo,
    markdown,
    ...rest
  } = options;
  const site = docsSites[siteId];
  if (!site) throw new Error(`[docs] 未知站点：${siteId}`);
  if (!title) throw new Error(`[docs] ${siteId} 缺少 title`);

  const repo = SITE_REPOS[siteId] ?? siteId;
  const editLinkFor = (locale) =>
    editLink ?? {
      pattern: `https://github.com/UiloOrg/${repo}/edit/main/docs/:path`,
      text: locale === 'zh-CN' ? '在 GitHub 编辑此页' : 'Edit this page on GitHub',
    };
  const siteFooter = {
    message: description ?? '',
    copyright: '© 2026 UiloOrg',
    ...footer,
  };
  const baseTheme = {
    logo: logo ?? {
      light: '/brand/uilo-mark.svg',
      dark: '/brand/uilo-mark-dark.svg',
      alt: title,
    },
    search: docsSearchConfig,
    ...themeConfig,
  };
  const localeTheme = (locale) => ({
    ...baseTheme,
    ...docsLocaleThemeConfig(locale, {
      editLink: editLinkFor(locale),
      footer: siteFooter,
    }),
    ...themeConfig,
    nav: navFor(siteId, locale, nav),
    sidebar: sidebar[locale],
  });

  return {
    lang: 'en-US',
    title,
    description,
    base: site.base,
    cleanUrls: true,
    head: rest.head ?? [
      ['link', { rel: 'icon', type: 'image/svg+xml', href: `${site.base}brand/uilo-mark.svg` }],
    ],
    srcExclude: ['agents/**', 'agents.project/**', '.uilo-docs/**'],
    markdown: docsMarkdownConfig(markdown),
    themeConfig: localeTheme('en-US'),
    locales: {
      root: { label: 'English', lang: 'en-US' },
      'zh-CN': {
        label: '简体中文',
        lang: 'zh-CN',
        link: '/zh-CN/',
        themeConfig: localeTheme('zh-CN'),
      },
      ...locales,
    },
    ...rest,
  };
};
