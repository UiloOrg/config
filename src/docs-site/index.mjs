import { readFileSync } from 'node:fs';
import { networkInterfaces } from 'node:os';

import { docsSites } from '../docs/index.mjs';

import { docsCodeTheme } from './theme.mjs';

export { docsSites, siteUrl } from '../docs/index.mjs';

export const mergeDocsNav = (base = {}, generated = {}) => {
  const locales = new Set([...Object.keys(base ?? {}), ...Object.keys(generated ?? {})]);
  return Object.fromEntries(
    [...locales].map((locale) => [
      locale,
      [
        ...(Array.isArray(base?.[locale]) ? base[locale] : []),
        ...(Array.isArray(generated?.[locale]) ? generated[locale] : []),
      ],
    ]),
  );
};

export const readDocsNav = (file) => {
  try {
    const parsed = JSON.parse(readFileSync(file, 'utf8'));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
};

const SITE_REPOS = {
  root: 'uilo-stack',
  kit: 'kit',
  cli: 'cli',
  runtime: 'runtime',
  platform: 'platform',
};

export { docsCodeTheme } from './theme.mjs';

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

const DEV_SITE_PORTS = {
  root: 5176,
  kit: 6069,
  cli: 5173,
  platform: 5174,
  runtime: 5175,
};

const isDocsDev = () => process.env.UILO_DOCS_DEV === '1' || process.argv.includes('dev');

const lanHost = () => {
  try {
    const interfaces = Object.values(networkInterfaces()).flat();
    const address = interfaces.find(
      (item) =>
        item &&
        item.family === 'IPv4' &&
        !item.internal &&
        !item.address.startsWith('169.254.'),
    )?.address;
    if (address) return address;
  } catch {
    // 无网络接口信息时回退本地地址
  }
  return '127.0.0.1';
};

const devHost = () => {
  const configured = process.env.UILO_DOCS_HOST?.trim();
  if (!configured) return lanHost();
  if (configured.includes(':') && !configured.startsWith('[')) return `[${configured}]`;
  return configured;
};

const docsDevSiteLink = (siteId, locale = 'en-US') => {
  const site = docsSites[siteId];
  const port = DEV_SITE_PORTS[siteId];
  if (!site || !port) return undefined;
  const prefix = locale && locale !== 'en-US' ? `${locale}/` : '';
  return `http://${devHost()}:${port}${site.base}${prefix}`;
};

export const docsSiteLink = (siteId, locale = 'en-US') => {
  const site = docsSites[siteId];
  if (!site) throw new Error(`[docs] 未知站点：${siteId}`);
  if (isDocsDev()) {
    const devLink = docsDevSiteLink(siteId, locale);
    if (devLink) return devLink;
  }
  const prefix = locale && locale !== 'en-US' ? `${locale}/` : '';
  return `${site.origin}${site.base}${prefix}`;
};

const siteSwitcher = (siteId, locale) =>
  Object.values(docsSites)
    .filter((site) => site.listed !== false)
    .filter((site) => site.id !== siteId)
    .filter((site) => !isDocsDev() || Boolean(DEV_SITE_PORTS[site.id]))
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

const localizedText = (value, locale) =>
  typeof value === 'string' ? value : (value?.[locale] ?? value?.['en-US'] ?? '');

const resolveEditLink = (repo, editLink, locale) => {
  if (editLink === false || editLink === null) return undefined;
  const source = typeof editLink === 'function' ? editLink(locale) : editLink;
  const link = source ?? {
    pattern: `https://github.com/UiloOrg/${repo}/edit/main/docs/:path`,
    text: locale === 'zh-CN' ? '在 GitHub 编辑此页' : 'Edit this page on GitHub',
  };
  return { ...link, text: localizedText(link.text, locale) };
};

const footerOptions = (footer) => {
  if (typeof footer === 'string') return { message: footer };
  if (footer && ('message' in footer || 'copyright' in footer)) return footer;
  return { message: footer };
};

const resolveFooter = (footer, description, locale) => {
  const source = footerOptions(footer);
  return {
    message: localizedText(source.message ?? description ?? '', locale),
    copyright: localizedText(source.copyright ?? '© 2026 UiloOrg', locale),
  };
};

const buildHead = (site, favicon, headExtra) => {
  const faviconHref = /^(?:data:|https?:\/\/)/i.test(favicon)
    ? favicon
    : `${site.base}${String(favicon).replace(/^\//, '')}`;
  return [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: faviconHref }],
    ['meta', { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no' }],
    ['meta', { name: 'format-detection', content: 'telephone=no, email=no, address=no' }],
    ['meta', { name: 'text-scale', content: 'scale' }],
    ...headExtra,
  ];
};

const mergeLocales = (defaults, overrides) => {
  const merged = {};
  for (const [key, locale] of Object.entries({ ...defaults, ...overrides })) {
    const base = defaults[key] ?? {};
    merged[key] = {
      ...base,
      ...locale,
      themeConfig: {
        ...(base.themeConfig ?? {}),
        ...(locale?.themeConfig ?? {}),
      },
    };
  }
  return merged;
};

const excludePatterns = (srcExclude) => {
  const defaults = [
    'agents/**',
    'agents.custom/**',
    'agents.project/**',
    'agents.project.custom/**',
    'agents.local/**',
    '.uilo-docs/**',
  ];
  const extra = Array.isArray(srcExclude) ? srcExclude : srcExclude ? [srcExclude] : [];
  return [...new Set([...defaults, ...extra])];
};

const localeThemeFor = (context, locale) => ({
  ...context.baseTheme,
  ...docsLocaleThemeConfig(locale, {
    editLink: resolveEditLink(context.repo, context.editLink, locale),
    footer: resolveFooter(context.footer, context.description, locale),
  }),
  nav: navFor(context.siteId, locale, context.nav),
  sidebar: context.sidebar[locale],
});

const localeDefaultsFor = (context) => ({
  root: {
    label: 'English',
    lang: 'en-US',
    description: localizedText(context.description, 'en-US'),
    themeConfig: localeThemeFor(context, 'en-US'),
  },
  'zh-CN': {
    label: '简体中文',
    lang: 'zh-CN',
    link: '/zh-CN/',
    description: localizedText(context.description, 'zh-CN'),
    themeConfig: localeThemeFor(context, 'zh-CN'),
  },
});

const contextOf = (options) => {
  const { siteId, title } = options;
  const site = docsSites[siteId];
  if (!site) throw new Error(`[docs] 未知站点：${siteId}`);
  if (!title) throw new Error(`[docs] ${siteId} 缺少 title`);
  const themeConfig = options.themeConfig ?? {};
  return {
    ...options,
    site,
    siteId,
    title,
    nav: options.nav ?? {},
    sidebar: options.sidebar ?? {},
    locales: options.locales ?? {},
    favicon: options.favicon ?? 'brand/uilo-mark.svg',
    headExtra: options.headExtra ?? [],
    repo: SITE_REPOS[siteId] ?? siteId,
    baseTheme: {
      logo: options.logo ?? {
        light: '/brand/uilo-mark.svg',
        dark: '/brand/uilo-mark-dark.svg',
        alt: title,
      },
      search: docsSearchConfig,
      ...themeConfig,
    },
  };
};

const DOCS_SITE_OPTION_KEYS = new Set([
  'siteId',
  'title',
  'description',
  'nav',
  'sidebar',
  'themeConfig',
  'locales',
  'editLink',
  'footer',
  'logo',
  'favicon',
  'head',
  'headExtra',
  'markdown',
  'srcExclude',
]);

const extraOptions = (options) =>
  Object.fromEntries(Object.entries(options).filter(([key]) => !DOCS_SITE_OPTION_KEYS.has(key)));

export const defineDocsSiteConfig = (options = {}) => {
  const context = contextOf(options);
  const localeDefaults = localeDefaultsFor(context);
  return {
    lang: 'en-US',
    title: context.title,
    description: localizedText(context.description, 'en-US'),
    base: context.site.base,
    cleanUrls: true,
    head: options.head ?? buildHead(context.site, context.favicon, context.headExtra),
    srcExclude: excludePatterns(options.srcExclude),
    markdown: docsMarkdownConfig(options.markdown),
    themeConfig: localeThemeFor(context, 'en-US'),
    locales: mergeLocales(localeDefaults, context.locales),
    ...extraOptions(options),
  };
};
