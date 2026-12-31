/** 文档类型：组件、函数库、CLI 与指南。 */
export type DocKind = 'component' | 'library' | 'cli' | 'guide';
/** 文档站标识：聚合根站与各域子站。 */
export type DocSiteId = 'root' | 'kit' | 'cli' | 'runtime' | 'platform';
/** 本地化文案：单语言字符串或 `{ 'zh-CN': string; 'en-US'?: string }`。 */
export type LocalizedText = string | { 'zh-CN': string; 'en-US'?: string };
/** 文件路径、目录或 glob 路径（可为多个 pattern，`!` 开头表示排除）。 */
export type PathPattern = string | string[];
/** 多语言路径配置：路径/glob 或按语言分别配置的对象。 */
export type LocalizedPathMap = Record<string, PathPattern>;
export type LocalizedPaths = PathPattern | LocalizedPathMap;
/** 输出路径配置：单个字符串（可含 `{locale}`）或按语言配置的文件路径。 */
export type LocalizedOutputMap = Record<string, string>;
export type LocalizedOutputPaths = string | LocalizedOutputMap;

/** 包级文档输入角色配置；各字段互不混用，未配置时使用默认路径。 */
export interface DocsPackageInput {
  /** 其它输入路径的基准目录，默认包目录。 */
  root?: string;
  /** package.json 文件路径或 glob，需唯一匹配；默认 package.json。 */
  packageJson?: PathPattern;
  /** 元数据文件（.ts / .json）路径或 glob，需唯一匹配；默认回退 src/meta.ts、meta.json、package.json。 */
  meta?: PathPattern;
  /** API 或 CLI 入口文件路径或 glob，需唯一匹配；默认从 exports / bin / src/index.* 推导。 */
  entry?: PathPattern;
  /** CLI 入口路径或 glob，可多个；多个入口合并命令并检查重名；默认回退 entry / bin。 */
  cli?: PathPattern;
  /** API / 组件 / TSDoc 源码路径或 glob；默认读取 src/** 下的源码文件。 */
  source?: PathPattern;
  /** 类型声明路径或 glob，优先级高于 source；默认可选且自动从源码识别。 */
  types?: PathPattern;
  /** 示例源码；支持 locale 后缀约定或按语言分别配置；默认 examples/*.vue。 */
  examples?: LocalizedPaths;
  /** 概览画廊示例，按语言配置单个 Vue 文件；默认 gallery/GalleryDemo*.vue。 */
  gallery?: LocalizedPaths;
  /** 文档正文；多文件按匹配顺序拼接，首段作为描述；默认 content/{locale}.md。 */
  content?: LocalizedPaths;
  /** 组件 / 库 i18n JSON；多文件按顺序合并，允许暂时缺少某语言文件；默认 src/i18n/{locale}.json。 */
  i18n?: LocalizedPaths;
  /** CLI 文案 JSON；多文件按顺序合并，允许暂时缺少某语言文件；默认 locales/{locale}.json。 */
  cliLocales?: LocalizedPaths;
  /** README 与非组件页面的 EJS 模板路径；默认不启用模板。 */
  templates?: { readme?: PathPattern; page?: PathPattern };
}

/** 包级 README 输出配置。 */
export interface DocsPackageOutput {
  /** 所有相对输出路径的基准目录，默认包目录。 */
  root?: string;
  /** 按语言配置 README 路径（字符串需含 {locale}）或 `{ 'zh-CN': ..., 'en-US': ... }`；默认 README.md / README.zh-CN.md。 */
  readme?: LocalizedOutputPaths;
}

/** README 顶部横幅图片配置。 */
export interface ReadmeBanner {
  /** 浅色模式图片 URL。 */
  light?: string;
  /** 深色模式图片 URL。 */
  dark?: string;
  /** 图片替代文本。 */
  alt?: string;
  /** 横幅显示宽度（像素）。 */
  width?: number;
}

/** 静态声明的 CLI 位置参数文档。 */
export interface CliArgDoc {
  /** 参数名。 */
  name: string;
  /** 是否必填。 */
  required?: boolean;
  /** 是否可变参数。 */
  variadic?: boolean;
  /** 参数说明（本地化）。 */
  description: LocalizedText;
}

/** 静态声明的 CLI 选项文档。 */
export interface CliOptionDoc {
  /** 选项名（如 `--only`）。 */
  name: string;
  /** 短选项别名（如 `-o`）。 */
  alias?: string;
  /** 值类型，缺省视为 string。 */
  type?: 'string' | 'boolean' | 'number';
  /** 默认值文本。 */
  default?: string;
  /** 是否必填。 */
  required?: boolean;
  /** 选项说明（本地化）。 */
  description: LocalizedText;
}

/** 静态声明的 CLI 示例文档。 */
export interface CliExampleDoc {
  /** 示例标识（用于排序与关联）。 */
  key: string;
  /** 示例标题（本地化）。 */
  title: LocalizedText;
  /** 示例命令或代码。 */
  code: string;
  /** 代码块语言，默认 sh。 */
  lang?: string;
}

/** 静态声明的 CLI 命令文档。 */
export interface CliCommandDoc {
  /** 命令名。 */
  name: string;
  /** 命令别名列表。 */
  aliases?: string[];
  /** 命令简述（本地化）。 */
  summary: LocalizedText;
  /** 用法字符串，默认 `uilo-press <name>`。 */
  usage?: string;
  /** 位置参数列表。 */
  args?: CliArgDoc[];
  /** 选项列表。 */
  options?: CliOptionDoc[];
  /** 示例列表。 */
  examples?: CliExampleDoc[];
}

/** 单个包的文档配置。 */
export interface DocsPackageConfig {
  /** 国际化展示名称。 */
  title?: LocalizedText;
  /** 功能简述。 */
  summary?: LocalizedText;
  /** 何时使用。 */
  whenToUse?: LocalizedText;
  /** 文档类型。 */
  kind: DocKind;
  /** 展示名称，默认取 package.json 的 name。 */
  name?: string;
  /** URL slug，默认取包名去掉作用域前缀。 */
  slug?: string;
  /** 归属站点，用于生成 README 中的文档链接。 */
  siteId?: Exclude<DocSiteId, 'root'>;
  /** 站点内路径；配置后覆盖默认 `components/<slug>` 等推导。 */
  sitePath?: string;
  /** 分类标签（本地化），用于分组与导航。 */
  category?: LocalizedText;
  /** 真实仓库链接；省略时取 package.json repository 或 git remote。 */
  repository?: string;
  /** 文档输入：按角色拆分的配置。 */
  input?: DocsPackageInput;
  /** README 输出：按角色拆分的配置。 */
  output?: DocsPackageOutput;
  /** 示例排序列表，按 key 显式排列。 */
  examplesOrder?: string[];
  /** 是否将生成的示例代码块标记为 flush。 */
  flushExamples?: boolean;
  /** README 顶部横幅图片配置，可传图片路径字符串或对象。 */
  readmeBanner?: ReadmeBanner | string;
  /** README 中 API 参考展示方式，默认 inline；collapsible 用 details 折叠。 */
  readmeApi?: 'inline' | 'collapsible';
  /** 静态声明的 CLI 命令文档（无需解析源码时使用）。 */
  commands?: CliCommandDoc[];
}

/** 站点输入条目来源。 */
export interface DocsSiteEntrySource {
  /** 包目录路径或 glob（例如 `packages/*`、`modules/foo`）。 */
  dir: PathPattern;
  /** 站点分组 / 分类 key。 */
  group: string;
  /** 该条目排除的路径或 glob。 */
  ignore?: PathPattern;
}

/** 站点输入配置：显式条目来源与基准目录。 */
export interface DocsSiteInput {
  /** 条目路径基准目录，默认站点根目录。 */
  root?: string;
  /** 显式条目来源；仅加载匹配到的包目录，不假设子目录层级。 */
  entries: DocsSiteEntrySource[];
}

/** 站点输出配置：页面与各类产物分开配置。 */
export interface DocsSiteOutput {
  /** 输出根目录，默认 ../docs。 */
  root?: string;
  /** 生成页面目录，默认 {root}。 */
  pages?: string;
  /** sidebar 输出文件，默认 {root}/.vitepress/sidebar.json。 */
  sidebar?: string;
  /** 插件 addNav 收集到的导航栏输出文件，默认 {root}/.vitepress/nav.json。 */
  nav?: string;
  /** manifest 输出文件，默认 {root}/.uilo-docs/manifest.json。 */
  manifest?: string;
  /** i18n 缺失报告，默认 {root}/i18n-missing.json。 */
  missing?: string;
  /** LLM 索引输出文件，默认 {root}/public/llms.txt。 */
  llms?: string;
  /** LLM 全文输出文件，默认 {root}/public/llms-full.txt。 */
  llmsFull?: string;
}

/** 站点插件最小描述；插件对象必须包含唯一 name。 */
export interface DocsPluginLike {
  /** 插件名称。 */
  name: string;
  /** 执行顺序，数值越小越靠前。 */
  order?: number;
  /** 插件自定义字段。 */
  [key: string]: unknown;
}

/** 站点总览页配置。 */
export interface DocsSiteOverviewConfig {
  /** 总览样式，list 为列表，gallery 为组件画廊。 */
  style?: 'list' | 'gallery';
  /** 站点内访问路径，默认 docs。 */
  path?: string;
  /** 总览页面标题（本地化）。 */
  title?: LocalizedText;
  /** 导航标签（本地化）。 */
  label?: LocalizedText;
  /** 导语（本地化）。 */
  intro?: LocalizedText;
}

/** 站点主题页代码块配置。 */
export interface DocsThemePageCode {
  /** 代码块语言。 */
  lang: string;
  /** 代码块内容。 */
  text: string;
}

/** 站点主题页章节配置。 */
export interface DocsThemePageSection {
  /** 章节标题。 */
  title: string;
  /** 章节正文（Markdown）。 */
  body: string;
  /** 章节附带的代码块。 */
  code?: DocsThemePageCode[];
  /** 章节底部提示。 */
  note?: string;
}

/** 站点主题页配置。 */
export interface DocsThemePage {
  /** 页面标题。 */
  title: string;
  /** 页面导语。 */
  lead: string;
  /** 概览说明。 */
  overview: string;
  /** 章节列表。 */
  sections: DocsThemePageSection[];
}

/** 站点一级分区配置。 */
export interface DocsSiteAreaConfig {
  /** 分区唯一标识。 */
  id: string;
  /** 站点内分区路径（可包含子目录）。 */
  path: string;
  /** 分区标题（本地化）。 */
  title: LocalizedText;
  /** 导航标签（本地化）。 */
  label?: LocalizedText;
  /** 分区导语（本地化）。 */
  intro?: LocalizedText;
  /** 进入该分区的文档类型列表。 */
  kinds?: DocKind[];
  /** 进入该分区的 slug 列表。 */
  slugs?: string[];
  /** 覆盖分区内分组标签（本地化）。 */
  groupOverrides?: Record<string, LocalizedText>;
}

/** 站点导航项（按语言组织后合并进 output.nav）。 */
export interface DocsSiteNavItem {
  /** 显示文本。 */
  text: string;
  /** 链接地址。 */
  link?: string;
  /** 子导航项。 */
  items?: DocsSiteNavItem[];
  /** 其他导航字段。 */
  [key: string]: unknown;
}

/** 站点 LLM / Agent 资源入口链接。 */
export interface DocsSiteLlmsLink {
  /** 链接标题（本地化）。 */
  title: LocalizedText;
  /** 站内逻辑路径（按语言与站点拼成绝对 URL）或绝对 URL。 */
  url: string;
  /** 链接说明（本地化），可选。 */
  description?: LocalizedText;
}

/** 站点 LLM / Agent 资源入口分组。 */
export interface DocsSiteLlmsSection {
  /** 分组标题（本地化）。 */
  title: LocalizedText;
  /** 分组下的链接列表。 */
  links: DocsSiteLlmsLink[];
}

/** 站点级 LLM / Agent 入口配置。 */
export interface DocsSiteLlmsConfig {
  /** 写入 `llms.txt` 与 `llms-full.txt` 顶部的资源分组。 */
  sections?: DocsSiteLlmsSection[];
}

/** 聚合站点配置：输入条目来源、产物路径与站点导航扩展。 */
export interface DocsSiteConfig {
  /** 生成文档时同时为各条目写入 README。 */
  readmes?: boolean;
  /** 站点标识。 */
  siteId: DocSiteId;
  /** 站点标题（本地化）。 */
  title?: LocalizedText;
  /** 站点描述（本地化）。 */
  description?: LocalizedText;
  /** 站点输入条目与路径基准。 */
  input?: DocsSiteInput;
  /** 生成内容输出路径。 */
  output?: DocsSiteOutput;
  /** 生成时忽略的路径或 glob（单个或数组）。 */
  ignore?: PathPattern;
  /** 文档方法：local 使用本地组件，theme 由 docs-theme 提供。 */
  components?: 'local' | 'theme';
  /** 文档类型到站点路由的映射，默认 components/packages/cli/guide。 */
  routes?: Partial<Record<DocKind, string>>;
  /** 分类 key 到本地化标签与排序的对象。 */
  categories?: Record<string, { label: Record<string, string>; order?: number }>;
  /** 站点总览页配置。 */
  overview?: DocsSiteOverviewConfig;
  /** 一级分区配置列表。 */
  areas?: DocsSiteAreaConfig[];
  /** 站点主题页（按语言 key，例如 zh-CN / en-US）。 */
  themePage?: Record<string, DocsThemePage>;
  /** 站点级模板扩展：overview / theme 覆盖总览页与主题页（由核心生成器消费）。 */
  templates?: { overview?: string; theme?: string };
  /** 站点插件列表。 */
  plugins?: DocsPluginLike[];
  /** 站点导航扩展，按语言追加到 `docs.site.output.nav`。 */
  nav?: Record<string, DocsSiteNavItem[]>;
  /** 站点侧栏扩展，递归合并进 `docs.site.output.sidebar`（数组追加、对象合并）。 */
  sidebar?: Record<string, unknown>;
  /** 站点级 LLM / Agent 资源入口，写入 llms 索引与全文顶部。 */
  llms?: DocsSiteLlmsConfig;
}

/** 规则文档输出目标。 @en Supported rule document output targets. */
export type RuleDocumentTarget = 'AGENTS.md' | 'CLAUDE.md';

/** 文档源配置。 @en Document source configuration. */
export interface RuleSource {
  /** 分组名，全局唯一。 @en Unique group name. */
  name: string;
  /** 可选使用说明。 @en Optional usage guidance. */
  desc?: string;
  /** 仓库内相对或绝对 glob。 @en Repository-relative or absolute glob. */
  glob: string | string[];
  /** 排除 glob。 @en Exclusion globs. */
  exclude?: string | string[];
  /** 是否内联命中文件：`true` 全部内联，`string[]` 为 glob / 路径 / 文档 ID 选择器。 @en Inline matched files: `true` inlines all; `string[]` selects by glob, path or document ID. */
  inline?: boolean | string[];
  /** 是否允许缺失。 @en Whether the source may match nothing. */
  optional?: boolean;
}

/** 兼容的规则配置结构。 @en Compatible rules config shape. */
export interface RulesConfigLike {
  /** 必读选择器：文档 ID 或仓库内路径。 @en Required-reading selectors: document ID or repository path. */
  always: string[];
  /** 规则文档正文预算（UTF-8 字节），省略默认 16384；只统计生成说明、必读门禁与 inline 正文；按需索引不计入但仍随入口占上下文。 @en Rule document body budget in UTF-8 bytes; defaults to 16384; covers the build note, required-reading gate, and inline bodies only; the on-demand index is excluded but still consumes context with the entry. */
  limit?: number;
  /** 最小引导保护，默认 true：构建前为 Git 跟踪的最小引导输出设置 skip-worktree 并启用最小引导提交保护；false 时关闭自动设置、清除已有标记并同步关闭提交保护。 @en Minimal bootstrap protection, defaults to true. */
  minimalBootstrap?: boolean;
  /** 由规则构建器生成的规则文档；省略时默认 `['AGENTS.md']`。 @en Rule documents to build; defaults to `['AGENTS.md']`. */
  outputs?: RuleDocumentTarget[];
  /** 文档源；省略时使用内置默认源。 @en Document sources; built-in defaults when omitted. */
  sources?: RuleSource[];
}

/** CLI 文案语言与目录配置。 */
export interface CliI18nConfig {
  /** 源语言，默认 zh-CN。 */
  source?: string;
  /** 默认语言，默认 en-US。 */
  default?: string;
  /** 支持的语言列表。 */
  locales?: string[];
  /** 文案目录，默认 locales。 */
  dir?: string;
}

/** `uilo.config` 的 CLI 配置段。 */
export interface UiloCliConfig {
  /** CLI 消息本地化配置。 */
  i18n?: CliI18nConfig;
}

/** 文档生成根配置：包级与聚合站点配置的统一入口。 */
export interface DocsConfig {
  /** 当前包的文档类型、输入输出与站点归属。 */
  package?: DocsPackageConfig;
  /** 聚合站点的条目来源、输出路径与站点配置。 */
  site?: DocsSiteConfig;
}

/** `uilo.config.*` 根配置。 */
export interface UiloConfig {
  /** 工程规则配置。 */
  rules?: RulesConfigLike;
  /** CLI 相关配置。 */
  cli?: UiloCliConfig;
  /** 文档生成配置。 */
  docs?: DocsConfig;
  /** 发布流程扩展配置。 */
  release?: Record<string, unknown>;
}

/** 文档站定义：标识、文案、来源与 base 路径。 */
export interface DocsSiteDefinition {
  /** 站点标识。 */
  id: DocSiteId;
  /** 各语言站点名称。 */
  label: Record<string, string>;
  /** 站点源地址（协议 + 主机）。 */
  origin: string;
  /** 站点部署 base 路径。 */
  base: string;
  /** 是否展示在生态系统站点切换器中；未完成或未开源站点设为 false。 */
  listed?: boolean;
}

/** 配置加载结果。 */
export interface LoadedUiloConfig {
  /** 解析后的配置对象。 */
  config: UiloConfig;
  /** 命中的配置文件路径，未找到时为 null。 */
  file: string | null;
  /** 加载错误信息。 */
  error: string | null;
  /** 配置告警。 */
  warnings: string[];
}

/** 所有文档类型常量。 */
export declare const DOC_KINDS: DocKind[];
/** 所有合法站点标识常量。 */
export declare const DOC_SITE_IDS: DocSiteId[];
/** 文档站定义表。 */
export declare const docsSites: Record<DocSiteId, DocsSiteDefinition>;

/**
 * 定义 `uilo.config` 的类型辅助函数，原样返回配置。
 * @en Define a `uilo.config` object with type inference.
 * @param config 配置对象。 @paramEn config Config object.
 */
export declare const defineUiloConfig: <T extends UiloConfig>(config: T) => T;
/**
 * 在指定目录查找 `uilo.config.*`，不向父目录搜索。
 * @en Find `uilo.config.*` in the given directory without searching parents.
 * @param root 目标目录。 @paramEn root Target directory.
 */
export declare const findUiloConfig: (root: string) => string | null;
/**
 * 在指定目录查找、加载并校验 `uilo.config.*`，带缓存与兼容警告。
 * @en Load and validate `uilo.config.*` from the given directory with cache and warnings.
 * @param root 目标目录。 @paramEn root Target directory.
 * @param options 加载选项；`fresh` 为 true 时忽略缓存。 @paramEn options Load options; `fresh` bypasses cache.
 */
export declare const loadUiloConfig: (
  root: string,
  options?: { fresh?: boolean },
) => LoadedUiloConfig;
/**
 * 清除指定目录或全部配置加载缓存。
 * @en Clear config cache for one root or all roots.
 * @param root 目标目录；省略时清空全部。 @paramEn root Target root; omit to clear all.
 */
export declare const clearUiloConfigCache: (root?: string) => void;
/**
 * 校验 `uilo.config` 结构，返回错误信息列表。
 * @en Validate `uilo.config` and return error messages.
 * @param config 待校验配置。 @paramEn config Config to validate.
 */
export declare const validateUiloConfig: (config: UiloConfig) => string[];
/**
 * 读取站点定义并合并覆盖项。
 * @en Read a docs site definition with overrides.
 * @param siteId 站点标识。 @paramEn siteId Site identifier.
 * @param overrides 需要覆盖的字段。 @paramEn overrides Fields to override.
 */
export declare const getDocsSite: (
  siteId: DocSiteId,
  overrides?: Partial<DocsSiteDefinition>,
) => DocsSiteDefinition;
/**
 * 生成文档站目标 URL。
 * @en Build a docs site URL.
 * @param siteId 站点标识。 @paramEn siteId Site identifier.
 * @param pathName 站内路径。 @paramEn pathName Path within the site.
 * @param locale 语言，默认 en-US。 @paramEn locale Locale, defaults to en-US.
 * @param overrides 站点定义覆盖。 @paramEn overrides Site definition overrides.
 */
export declare const siteUrl: (
  siteId: DocSiteId,
  pathName?: string,
  locale?: string,
  overrides?: Partial<DocsSiteDefinition>,
) => string;
