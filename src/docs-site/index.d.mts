import type { DocSiteId } from '../docs/index.mjs';

export interface DocsNavItem {
  text: string;
  link?: string;
  items?: DocsNavItem[];
}

export interface DocsSiteConfigOptions {
  siteId: DocSiteId;
  title: string;
  description?: string;
  nav?: Record<string, DocsNavItem[]>;
  sidebar?: Record<string, unknown[]>;
  themeConfig?: Record<string, unknown>;
  locales?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface DocsSiteConfigResult {
  lang: string;
  title: string;
  description?: string;
  base: string;
  cleanUrls: boolean;
  srcExclude: string[];
  themeConfig: Record<string, unknown>;
  locales: Record<string, unknown>;
  [key: string]: unknown;
}

export declare const docsSiteLink: (siteId: DocSiteId, locale?: string) => string;
export declare const docsCodeTheme: { light: 'github-dark'; dark: 'github-dark' };
export declare const docsMarkdownConfig: (
  overrides?: Record<string, unknown>,
) => Record<string, unknown>;
export declare const docsSearchConfig: Record<string, unknown>;
export declare const docsLocaleThemeConfig: (
  locale?: string,
  overrides?: Record<string, unknown>,
) => Record<string, unknown>;
export declare const docsSiteSwitcher: (siteId: DocSiteId, locale: string) => DocsNavItem;
export declare const defineDocsSiteConfig: (options: DocsSiteConfigOptions) => DocsSiteConfigResult;
export { docsSites, siteUrl } from '../docs/index.mjs';
