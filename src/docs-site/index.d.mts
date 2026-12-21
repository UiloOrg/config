import type { DocSiteId } from '../docs/index.mjs';

/** 文档站导航项。 */
export interface DocsNavItem {
  /** 导航显示文本。 */
  text: string;
  /** 跳转链接。 */
  link?: string;
  /** 子级导航项。 */
  items?: DocsNavItem[];
}

/** 文档站本地化文本。 */
export type DocsLocalizedText = string | Record<string, string>;

/** 文档站页脚配置。 */
export interface DocsFooterOptions {
  /** 页脚说明，支持按语言映射。 */
  message?: DocsLocalizedText;
  /** 版权信息，支持按语言映射。 */
  copyright?: DocsLocalizedText;
}

/** 文档站编辑链接配置。 */
export interface DocsEditLinkOptions {
  /** 仓库编辑地址模板。 */
  pattern: string;
  /** 链接文案，支持按语言映射。 */
  text?: DocsLocalizedText;
}

/** 文档站 VitePress 配置选项。 */
export interface DocsSiteConfigOptions {
  /** 站点标识。 */
  siteId: DocSiteId;
  /** 站点标题。 */
  title: string;
  /** 站点描述，支持按语言映射。 */
  description?: DocsLocalizedText;
  /** 各语言顶部导航。 */
  nav?: Record<string, DocsNavItem[]>;
  /** 各语言侧栏配置，值按 locale 映射到侧栏键。 */
  sidebar?: Record<string, Record<string, unknown[]>>;
  /** 自定义主题配置覆盖。 */
  themeConfig?: Record<string, unknown>;
  /** 各语言 VitePress locale 覆盖。 */
  locales?: Record<string, Record<string, unknown>>;
  /** 编辑链接配置；false 关闭。 */
  editLink?: DocsEditLinkOptions | false | null | ((locale: string) => DocsEditLinkOptions);
  /** 页脚配置。 */
  footer?: DocsLocalizedText | DocsFooterOptions;
  /** 站点 logo 配置。 */
  logo?: Record<string, unknown>;
  /** 相对站点 base 的 favicon 路径。 */
  favicon?: string;
  /** 完整自定义 head 配置；提供后覆盖默认值。 */
  head?: unknown[];
  /** 追加到默认 head 的条目。 */
  headExtra?: unknown[];
  /** 站点 Markdown 配置覆盖。 */
  markdown?: Record<string, unknown>;
  /** 追加的源码排除模式。 */
  srcExclude?: string[];
  /** 透传给 VitePress 的其它字段。 */
  [key: string]: unknown;
}

/** 文档站 VitePress 配置结果。 */
export interface DocsSiteConfigResult {
  /** VitePress html lang，固定 en-US。 */
  lang: string;
  /** 站点标题。 */
  title: string;
  /** 站点描述。 */
  description?: string;
  /** 站点 base 路径。 */
  base: string;
  /** 是否启用 cleanUrls。 */
  cleanUrls: boolean;
  /** 完整 head 配置。 */
  head: unknown[];
  /** 源码排除模式。 */
  srcExclude: string[];
  /** 合并后的主题配置。 */
  themeConfig: Record<string, unknown>;
  /** 各语言配置。 */
  locales: Record<string, unknown>;
  /** 透传的其它 VitePress 字段。 */
  [key: string]: unknown;
}

/**
 * 生成指定站点与语言的文档站根链接。
 * @en Build the root link for a docs site and locale.
 * @param siteId 站点标识。 @paramEn siteId Site identifier.
 * @param locale 目标语言。 @paramEn locale Target locale.
 */
export declare const docsSiteLink: (siteId: DocSiteId, locale?: string) => string;
/**
 * 合并基础导航与生成的 `docs.site.output.nav`，按语言追加。
 * @en Merge base navigation with generated `docs.site.output.nav`, appending per locale.
 * @param base 基础导航映射。 @paramEn base Base navigation map.
 * @param generated 生成导航映射。 @paramEn generated Generated navigation map.
 */
export declare const mergeDocsNav: (
  base?: Record<string, DocsNavItem[]>,
  generated?: Record<string, DocsNavItem[]>,
) => Record<string, DocsNavItem[]>;
/**
 * 读取生成的 `nav.json`；文件缺失或格式非法时返回空对象。
 * @en Read generated `nav.json`; return an empty object when missing or invalid.
 * @param file 文件路径或 URL。 @paramEn file File path or URL.
 */
export declare const readDocsNav: (file: string | URL) => Record<string, DocsNavItem[]>;
/** 代码高亮主题配置（light / dark）。 */
export declare const docsCodeTheme: { light: 'github-dark'; dark: 'github-dark' };
/**
 * 生成文档站 Markdown 配置。
 * @en Build the docs Markdown config.
 * @param overrides 覆盖配置。 @paramEn overrides Overrides.
 */
export declare const docsMarkdownConfig: (
  overrides?: Record<string, unknown>,
) => Record<string, unknown>;
/** 默认文档站搜索配置（VitePress local provider）。 */
export declare const docsSearchConfig: Record<string, unknown>;
/**
 * 生成指定语言的 VitePress 主题配置。
 * @en Build VitePress theme config for a locale.
 * @param locale 目标语言。 @paramEn locale Target locale.
 * @param overrides 主题配置覆盖。 @paramEn overrides Theme config overrides.
 */
export declare const docsLocaleThemeConfig: (
  locale?: string,
  overrides?: Record<string, unknown>,
) => Record<string, unknown>;
/**
 * 生成站点切换导航项。
 * @en Build a docs site switcher nav item.
 * @param siteId 当前站点标识。 @paramEn siteId Current site identifier.
 * @param locale 目标语言。 @paramEn locale Target locale.
 */
export declare const docsSiteSwitcher: (siteId: DocSiteId, locale: string) => DocsNavItem;
/**
 * 定义 VitePress 文档站配置。
 * @en Define a VitePress docs site config.
 * @param options 文档站配置选项。 @paramEn options Docs site options.
 */
export declare const defineDocsSiteConfig: (options: DocsSiteConfigOptions) => DocsSiteConfigResult;
export { docsSites, siteUrl } from '../docs/index.mjs';
