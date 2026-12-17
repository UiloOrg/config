export type DocKind = 'component' | 'library' | 'cli' | 'guide';
export type DocSiteId = 'root' | 'kit' | 'cli' | 'runtime' | 'platform';
export type LocalizedText = string | { 'zh-CN': string; 'en-US'?: string };
export type PathPattern = string | string[];
export type LocalizedPaths = PathPattern | Record<string, PathPattern>;
export type LocalizedOutputPaths = string | Record<string, string>;

export interface DocsPackageInput {
  /** 所有相对路径的基准目录，默认包目录。 */
  root?: string;
  /** package.json 文件路径或 glob（需唯一匹配）。 */
  packageJson?: PathPattern;
  /** 元数据文件路径或 glob（需唯一匹配）。 */
  meta?: PathPattern;
  /** API 或 CLI 入口文件路径或 glob（需唯一匹配）。 */
  entry?: PathPattern;
  /** CLI 入口文件路径或 glob；多个匹配时合并命令并检查重名。 */
  cli?: PathPattern;
  /** API / 组件 / TSDoc 源码路径或 glob。 */
  source?: PathPattern;
  /** 类型声明路径或 glob，优先级高于 source。 */
  types?: PathPattern;
  /** 示例源码；支持 locale 后缀约定或按语言分别配置。 */
  examples?: LocalizedPaths;
  /** 概览画廊示例，按语言配置。 */
  gallery?: LocalizedPaths;
  /** 文档正文，多文件按顺序拼接；首段作为描述。 */
  content?: LocalizedPaths;
  /** 组件 / 库 i18n JSON，多文件按顺序合并。 */
  i18n?: LocalizedPaths;
  /** CLI 文案 JSON，多文件按顺序合并。 */
  cliLocales?: LocalizedPaths;
  /** README 与页面 EJS 模板路径。 */
  templates?: { readme?: PathPattern; page?: PathPattern };
}

export interface DocsPackageOutput {
  /** 所有相对路径的基准目录，默认包目录。 */
  root?: string;
  /** 按语言配置 README 文件路径（字符串需包含 {locale}），或使用 {locale} 语言对象。 */
  readme?: LocalizedOutputPaths;
}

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
  /** 国际化展示名称。 */
  title?: LocalizedText;
  /** 功能简述。 */
  summary?: LocalizedText;
  /** 何时使用。 */
  whenToUse?: LocalizedText;
  kind: DocKind;
  name?: string;
  slug?: string;
  siteId?: Exclude<DocSiteId, 'root'>;
  sitePath?: string;
  category?: LocalizedText;
  since?: string;
  /** 文档输入：路径字符串（作为 root）或按角色拆分的配置。 */
  input?: string | DocsPackageInput;
  /** README 输出：目录字符串（作为 root）或按角色拆分的配置。 */
  output?: string | DocsPackageOutput;
  examplesOrder?: string[];
  flushExamples?: boolean;
  readmeBanner?: ReadmeBanner;
  /** 兼容旧配置：CLI 文案目录；新配置优先使用 input.cliLocales。 */
  i18n?: { source: string; locales: string[] };
  /** 兼容旧配置：API/CLI 入口与声明；新配置优先使用 input。 */
  source?: { entry?: string; types?: string[] };
  /** 静态声明的 CLI 命令文档（无需解析源码时使用）。 */
  commands?: CliCommandDoc[];
  /** 兼容旧配置：模板路径；新配置优先使用 input.templates。 */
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

export interface DocsSiteEntrySource {
  /** 包目录路径或 glob。 */
  dir: PathPattern;
  /** 站点分组 / 分类 key。 */
  group: string;
  /** 该条目排除的路径或 glob。 */
  ignore?: PathPattern;
}

export interface DocsSiteInput {
  /** 条目路径基准目录，默认站点根目录。 */
  root?: string;
  /** 显式条目来源；仅加载匹配到的包目录，不假设子目录层级。 */
  entries: DocsSiteEntrySource[];
}

export interface DocsSiteOutput {
  /** 输出根目录，默认 ../docs。 */
  root?: string;
  /** 生成页面目录，默认 {root}。 */
  pages?: string;
  /** sidebar 输出文件，默认 {root}/.vitepress/sidebar.json。 */
  sidebar?: string;
  /** manifest 输出文件，默认 {root}/.uilo-docs/manifest.json。 */
  manifest?: string;
  /** i18n 缺失报告，默认 {root}/i18n-missing.json。 */
  missing?: string;
}

export interface DocsPluginLike {
  name: string;
  order?: number;
  [key: string]: unknown;
}

export interface DocsSiteOverviewConfig {
  style?: 'list' | 'gallery';
  path?: string;
  title?: LocalizedText;
  label?: LocalizedText;
  intro?: LocalizedText;
}

export interface DocsThemePageCode {
  lang: string;
  text: string;
}

export interface DocsThemePageSection {
  title: string;
  body: string;
  code?: DocsThemePageCode[];
  note?: string;
}

export interface DocsThemePage {
  title: string;
  lead: string;
  overview: string;
  sections: DocsThemePageSection[];
}

export interface DocsSiteAreaConfig {
  id: string;
  path: string;
  title: LocalizedText;
  label?: LocalizedText;
  intro?: LocalizedText;
  kinds?: DocKind[];
  slugs?: string[];
  groupOverrides?: Record<string, LocalizedText>;
}

export interface DocsSiteConfig {
  readmes?: boolean;
  siteId: DocSiteId;
  /** 输入条目数组（兼容简写）或 { root, entries } 配置。 */
  input?: DocsSource[] | DocsSiteInput;
  /** 生成内容输出：根目录字符串或按产物拆分的配置。 */
  output?: string | DocsSiteOutput;
  /** 兼容字段：建议使用 output.root。 */
  outDir?: string;
  /** 兼容字段：支持自动扫描子包；建议新架构使用 input.entries。 */
  sources?: DocsSource[];
  ignore?: string[];
  /** 文档方法：local 使用本地组件，theme 由 docs-theme 提供。 */
  components?: 'local' | 'theme';
  routes?: Partial<Record<DocKind, string>>;
  categories?: Record<string, { label: Record<string, string>; order?: number }>;
  overview?: DocsSiteOverviewConfig;
  areas?: DocsSiteAreaConfig[];
  themePage?: Record<string, DocsThemePage>;
  /** 站点级模板扩展（由站点/插件消费）。 */
  templates?: { overview?: string; theme?: string };
  plugins?: DocsPluginLike[];
  /** 站点导航/侧栏扩展，透传给站点插件或 VitePress 配置。 */
  nav?: unknown[];
  sidebar?: unknown;
}

export interface RulesConfigLike {
  always: string[];
  resident: string[];
}

export interface CliI18nConfig {
  source?: string;
  default?: string;
  locales?: string[];
  dir?: string;
}

export interface UiloCliConfig {
  i18n?: CliI18nConfig;
}

/** 文档生成根配置：包级与聚合站点配置的统一入口。 */
export interface DocsConfig {
  /** 当前包的文档类型、输入输出与站点归属。 */
  package?: DocsPackageConfig;
  /** 聚合站点的条目来源、输出路径与站点配置。 */
  site?: DocsSiteConfig;
}

export interface UiloConfig {
  rules?: RulesConfigLike;
  cli?: UiloCliConfig;
  docs?: DocsConfig;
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
