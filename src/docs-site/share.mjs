import { docsSites } from '../docs/index.mjs';

const DEFAULT_IMAGE_WIDTH = 1200;
const DEFAULT_IMAGE_HEIGHT = 630;
const DEFAULT_LOCALE = 'en-US';

const IMAGE_TYPES = [
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.gif', 'image/gif'],
];

const isPresent = (value) => typeof value === 'string' && value.trim() !== '';

const firstPresent = (...values) => values.find(isPresent) ?? '';

const isHttpUrl = (value) => /^https?:\/\//i.test(value);

const normalizeLocale = (lang) => String(lang || DEFAULT_LOCALE).replace(/-/g, '_');

const localizedValue = (value, locale) => {
  if (typeof value === 'string') return value;
  if (!value || typeof value !== 'object') return '';
  return value[locale] ?? value[DEFAULT_LOCALE] ?? '';
};

const positiveNumber = (value, fallback) =>
  Number.isFinite(value) && value > 0 ? value : fallback;

const normalizeTwitterSite = (value) => {
  const trimmed = isPresent(value) ? value.trim() : '';
  if (!trimmed) return '';
  return trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
};

const imageTypeOf = (url) => {
  const pathname = url.split(/[?#]/)[0].toLowerCase();
  return IMAGE_TYPES.find(([extension]) => pathname.endsWith(extension))?.[1] ?? '';
};

const siteAssetUrl = (site, value) =>
  isHttpUrl(value) ? value : `${site.origin}${site.base}${String(value).replace(/^\/+/, '')}`;

/**
 * 把仓库内 Markdown 相对路径转换为站点页面路径：目录索引保留尾部斜杠，其余去掉 `.md`。
 * @param relativePath 仓库内 Markdown 相对路径。
 */
export const docsPagePath = (relativePath = '') => {
  const path = String(relativePath ?? '')
    .replace(/\\/g, '/')
    .replace(/^\/+/, '')
    .replace(/\.md$/i, '');
  if (!path || path === 'index') return '';
  if (path.endsWith('/index')) return path.slice(0, -'index'.length);
  return path;
};

const sitePageUrl = (site, relativePath = '') =>
  `${site.origin}${site.base}${docsPagePath(relativePath)}`;

/**
 * 生成站点页面的绝对地址（含 locale 前缀与 cleanUrls 路径）。
 * @param siteId 站点标识。
 * @param relativePath 仓库内 Markdown 相对路径。
 */
export const docsPageUrl = (siteId, relativePath = '') => {
  const site = docsSites[siteId];
  if (!site) throw new Error(`[docs] 未知站点：${siteId}`);
  return sitePageUrl(site, relativePath);
};

const headKey = (tag) => {
  if (!Array.isArray(tag) || typeof tag[0] !== 'string' || !tag[1] || typeof tag[1] !== 'object') {
    return '';
  }
  const attrs = tag[1];
  if (tag[0] === 'meta') return `meta:${attrs.property ?? attrs.name ?? ''}`;
  if (tag[0] === 'link') return `link:${attrs.rel ?? ''}`;
  return '';
};

const siteLanguages = (siteData) => {
  const languages = Object.values(siteData.locales ?? {})
    .map((locale) => locale?.lang)
    .filter(isPresent);
  if (isPresent(siteData.lang)) languages.push(siteData.lang);
  return [...new Set(languages)];
};

const metaProperty = (property, content) => ['meta', { property, content }];
const metaName = (name, content) => ['meta', { name, content }];

const shareImageTags = ({ imageUrl, imageAlt, width, height }) => {
  if (!imageUrl) return { imageTags: [], twitterImageTags: [] };
  const imageType = imageTypeOf(imageUrl);
  const imageTags = [
    metaProperty('og:image', imageUrl),
    ...(imageType ? [metaProperty('og:image:type', imageType)] : []),
    metaProperty('og:image:width', String(width)),
    metaProperty('og:image:height', String(height)),
    metaProperty('og:image:alt', imageAlt),
  ];
  const twitterImageTags = [
    metaName('twitter:image', imageUrl),
    metaName('twitter:image:alt', imageAlt),
  ];
  return { imageTags, twitterImageTags };
};

const resolveShareMeta = (context, site, share) => {
  const { pageData = {}, siteData = {} } = context;
  const lang = isPresent(siteData.lang) ? siteData.lang : DEFAULT_LOCALE;
  const siteName = firstPresent(siteData.title, context.title);
  const image = localizedValue(share.image, lang);
  return {
    lang,
    siteName,
    title: firstPresent(localizedValue(share.title, lang), context.title, pageData.title, siteName),
    description: firstPresent(
      localizedValue(share.description, lang),
      context.description,
      pageData.description,
      siteData.description,
    ),
    url: sitePageUrl(site, pageData.relativePath),
    imageUrl: isPresent(image) ? siteAssetUrl(site, image.trim()) : '',
    imageAlt: firstPresent(
      localizedValue(share.imageAlt, lang),
      [siteName, siteData.description].filter(isPresent).join(' — '),
      siteName,
    ),
    width: positiveNumber(share.imageWidth, DEFAULT_IMAGE_WIDTH),
    height: positiveNumber(share.imageHeight, DEFAULT_IMAGE_HEIGHT),
    twitterSite: normalizeTwitterSite(share.twitterSite),
    alternates: siteLanguages(siteData).filter((language) => language !== lang),
  };
};

const buildOgTags = (meta, imageTags) => [
  metaProperty('og:type', 'website'),
  metaProperty('og:site_name', meta.siteName),
  metaProperty('og:title', meta.title),
  ...(isPresent(meta.description) ? [metaProperty('og:description', meta.description)] : []),
  metaProperty('og:url', meta.url),
  metaProperty('og:locale', normalizeLocale(meta.lang)),
  ...meta.alternates.map((language) =>
    metaProperty('og:locale:alternate', normalizeLocale(language)),
  ),
  ...imageTags,
];

const buildTwitterTags = (meta, twitterImageTags) => [
  metaName('twitter:card', meta.imageUrl ? 'summary_large_image' : 'summary'),
  metaName('twitter:title', meta.title),
  ...(isPresent(meta.description) ? [metaName('twitter:description', meta.description)] : []),
  ...twitterImageTags,
  ...(meta.twitterSite ? [metaName('twitter:site', meta.twitterSite)] : []),
];

const buildShareTags = (context, site, share) => {
  const meta = resolveShareMeta(context, site, share);
  const { imageTags, twitterImageTags } = shareImageTags(meta);
  return [
    ['link', { rel: 'canonical', href: meta.url }],
    ...buildOgTags(meta, imageTags),
    ...buildTwitterTags(meta, twitterImageTags),
  ];
};

/**
 * 生成页面社交分享 head 标签（Open Graph、Twitter Card 与 canonical）。
 * 已由页面 head 或 frontmatter 声明的同名标签不会重复生成。
 * @param context VitePress transformHead 上下文。
 * @param site 站点定义（origin、base）。
 * @param share 分享配置。
 */
export const docsShareHead = (context, site, share = {}) => {
  const { pageData = {}, head = [] } = context;
  if (pageData.isNotFound || pageData.relativePath === '404.md') return [];
  const existing = new Set((head ?? []).map(headKey).filter(Boolean));
  return buildShareTags(context, site, share).filter((tag) => {
    const key = headKey(tag);
    return !key || !existing.has(key);
  });
};

/**
 * 组合分享标签与自定义 transformHead：自定义标签晚于分享标签生效并覆盖同名项。
 * @param site 站点定义（origin、base）。
 * @param share 分享配置。
 * @param userTransformHead 站点自定义 transformHead。
 */
export const docsShareTransformHead = (site, share, userTransformHead) => async (context) => {
  const userTags =
    typeof userTransformHead === 'function' ? ((await userTransformHead(context)) ?? []) : [];
  const userKeys = new Set(userTags.map(headKey).filter(Boolean));
  const shareTags = docsShareHead(context, site, share).filter((tag) => {
    const key = headKey(tag);
    return !key || !userKeys.has(key);
  });
  return [...shareTags, ...userTags];
};

/**
 * 规范化 share 配置：false/缺省关闭，true 使用默认值，对象按配置启用。
 * @param share 原始 share 选项。
 */
export const normalizeShareOptions = (share) => {
  if (share === undefined || share === null || share === false) return null;
  if (share === true) return {};
  if (typeof share === 'object' && !Array.isArray(share)) return share;
  throw new Error('[docs] share 必须是布尔值或配置对象');
};
