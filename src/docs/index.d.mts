export type DocKind = 'component' | 'library' | 'cli' | 'guide';
export type DocSiteId = 'root' | 'kit' | 'cli' | 'runtime' | 'platform';
export type LocalizedText = string | { 'zh-CN': string; 'en-US'?: string };

export interface ReadmeBanner {
  light?: string;
  dark?: string;
  alt?: string;
  width?: number;
}

export interface CliArgDoc {
  name: string;
  required?: boolean;
  variadic?: boolean;
  description: LocalizedText;
}

export interface CliOptionDoc {
  name: string;
  alias?: string;
  type?: 'string' | 'boolean' | 'number';
  default?: string;
  required?: boolean;
  description: LocalizedText;
}

export interface CliExampleDoc {
  key: string;
  title: LocalizedText;
  code: string;
  lang?: string;
}

export interface CliCommandDoc {
  name: string;
  aliases?: string[];
  summary: LocalizedText;
  usage?: string;
  args?: CliArgDoc[];
  options?: CliOptionDoc[];
  examples?: CliExampleDoc[];
}

export interface DocsPackageConfig {
  kind: DocKind;
  name?: string;
  slug?: string;
  siteId?: Exclude<DocSiteId, 'root'>;
  sitePath?: string;
  category?: LocalizedText;
  since?: string;
  examplesOrder?: string[];
  flushExamples?: boolean;
  readmeBanner?: ReadmeBanner;
  i18n?: { source: string; locales: string[] };
  source?: { entry?: string; types?: string[] };
  commands?: CliCommandDoc[];
  templates?: DocsTemplateConfig;
}

export interface DocsTemplateConfig {
  readme?: string;
  page?: string;
}

export interface DocsSource {
  dir: string;
  group: string;
  category?: DocKind;
}

export interface DocsPluginLike {
  name: string;
  order?: number;
  [key: string]: unknown;
}

export interface DocsSiteConfig {
  siteId: DocSiteId;
  outDir: string;
  sources: DocsSource[];
  ignore?: string[];
  components?: 'local' | 'theme';
  routes?: Partial<Record<DocKind, string>>;
  categories?: Record<string, { label: Record<string, string>; order?: number }>;
  templates?: { overview?: string; theme?: string };
  plugins?: DocsPluginLike[];
  nav?: unknown[];
  sidebar?: unknown;
}

export interface RulesConfigLike {
  always: string[];
  resident: string[];
}

export interface UiloConfig {
  rules?: RulesConfigLike;
  docs?: {
    package?: DocsPackageConfig;
    site?: DocsSiteConfig;
  };
  release?: Record<string, unknown>;
}

export interface DocsSiteDefinition {
  id: DocSiteId;
  label: Record<string, string>;
  origin: string;
  base: string;
}

export interface LoadedUiloConfig {
  config: UiloConfig;
  file: string | null;
  legacy: boolean;
  error: string | null;
  warnings: string[];
}

export declare const DOC_KINDS: DocKind[];
export declare const DOC_SITE_IDS: DocSiteId[];
export declare const docsSites: Record<DocSiteId, DocsSiteDefinition>;

export declare const defineUiloConfig: <T extends UiloConfig>(config: T) => T;
export declare const findUiloConfig: (root: string) => string | null;
export declare const loadUiloConfig: (
  root: string,
  options?: { fresh?: boolean },
) => LoadedUiloConfig;
export declare const clearUiloConfigCache: (root?: string) => void;
export declare const validateUiloConfig: (config: UiloConfig) => string[];
export declare const getDocsSite: (
  siteId: DocSiteId,
  overrides?: Partial<DocsSiteDefinition>,
) => DocsSiteDefinition;
export declare const siteUrl: (
  siteId: DocSiteId,
  pathName?: string,
  locale?: string,
  overrides?: Partial<DocsSiteDefinition>,
) => string;
