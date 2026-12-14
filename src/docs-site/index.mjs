import { docsSites } from '../docs/index.mjs';

export { docsSites, siteUrl } from '../docs/index.mjs';

export const docsSiteLink = (siteId) => {
  const site = docsSites[siteId];
  if (!site) throw new Error(`[docs] 未知站点：${siteId}`);
  return `${site.origin}${site.base}`;
};

const siteSwitcher = (siteId, locale) =>
  Object.values(docsSites)
    .filter((site) => site.id !== siteId)
    .map((site) => ({
      text: site.label[locale] ?? site.label['en-US'] ?? site.id,
      link: docsSiteLink(site.id),
    }));

const navFor = (siteId, locale, nav) => [
  ...(nav?.[locale] ?? []),
  {
    text: locale === 'zh-CN' ? '其他站点' : 'Sites',
    items: siteSwitcher(siteId, locale),
  },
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
    ...rest
  } = options;
  const site = docsSites[siteId];
  if (!site) throw new Error(`[docs] 未知站点：${siteId}`);
  if (!title) throw new Error(`[docs] ${siteId} 缺少 title`);

  const localeTheme = (locale) => ({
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
    srcExclude: ['agents/**', 'agents.project/**', '.uilo-docs/**'],
    themeConfig: localeTheme('en-US'),
    locales: {
      root: { label: 'English', lang: 'en-US' },
      'zh-CN': {
        label: '简体中文',
        lang: 'zh-CN',
        themeConfig: localeTheme('zh-CN'),
      },
      ...locales,
    },
    ...rest,
  };
};
