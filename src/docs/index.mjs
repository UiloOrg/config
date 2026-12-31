import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const CONFIG_FILES = ['uilo.config.ts', 'uilo.config.mjs', 'uilo.config.js', 'uilo.config.json'];
const requireConfig = createRequire(import.meta.url);
const cache = new Map();

export const DOC_KINDS = ['component', 'library', 'cli', 'guide'];
export const DOC_SITE_IDS = ['root', 'kit', 'cli', 'runtime', 'platform'];
const DEFAULT_ORIGIN = 'https://uiloorg.github.io';

export const docsSites = Object.freeze({
  root: Object.freeze({
    id: 'root',
    label: { 'zh-CN': 'Uilo', 'en-US': 'Uilo' },
    origin: DEFAULT_ORIGIN,
    base: '/uilo-stack/',
    listed: true,
  }),
  kit: Object.freeze({
    id: 'kit',
    label: { 'zh-CN': '组件库', 'en-US': 'UI Kit' },
    origin: DEFAULT_ORIGIN,
    base: '/kit/',
    listed: true,
  }),
  cli: Object.freeze({
    id: 'cli',
    label: { 'zh-CN': '命令行', 'en-US': 'CLI' },
    origin: DEFAULT_ORIGIN,
    base: '/cli/',
    listed: true,
  }),
  runtime: Object.freeze({
    id: 'runtime',
    label: { 'zh-CN': '桌面运行时', 'en-US': 'Runtime' },
    origin: DEFAULT_ORIGIN,
    base: '/runtime/',
    listed: false,
  }),
  platform: Object.freeze({
    id: 'platform',
    label: { 'zh-CN': '平台能力', 'en-US': 'Platform' },
    origin: DEFAULT_ORIGIN,
    base: '/platform/',
    listed: false,
  }),
});

export const defineUiloConfig = (config) => config;

const ensureObject = (value) => (value && typeof value === 'object' ? value : {});

const readConfigFile = (file) => {
  if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file, 'utf8'));
  Reflect.deleteProperty(requireConfig.cache, requireConfig.resolve(file));
  const loaded = requireConfig(file);
  return loaded?.default ?? loaded;
};

const findFile = (root, names) => {
  const dir = path.resolve(root);
  const name = names.find((file) => fs.existsSync(path.join(dir, file)));
  return name ? path.join(dir, name) : null;
};

const readPackageWarnings = (root) => {
  const file = path.join(path.resolve(root), 'package.json');
  if (!fs.existsSync(file)) return [];
  try {
    const pkg = JSON.parse(fs.readFileSync(file, 'utf8'));
    return pkg?.uilo
      ? ['package.json 的 uilo 字段已弃用，请迁移到 uilo.config.ts 的 docs.package']
      : [];
  } catch {
    return [];
  }
};

export const findUiloConfig = (root) => findFile(root, CONFIG_FILES);

export const loadUiloConfig = (root, options = {}) => {
  const dir = path.resolve(root);
  if (!options.fresh && cache.has(dir)) return cache.get(dir);

  const file = findUiloConfig(dir);
  const warnings = readPackageWarnings(dir);
  let result;

  if (file) {
    try {
      result = {
        config: ensureObject(readConfigFile(file)),
        file,
        error: null,
        warnings,
      };
    } catch (error) {
      result = {
        config: {},
        file,
        error: `${path.basename(file)} 无法加载：${error.message}`,
        warnings,
      };
    }
  } else {
    result = { config: {}, file: null, error: null, warnings };
  }

  cache.set(dir, result);
  return result;
};

export const clearUiloConfigCache = (root) => {
  if (root) {
    cache.delete(path.resolve(root));
    return;
  }
  cache.clear();
};

const isString = (value) => typeof value === 'string' && value.trim() !== '';

const isPathPattern = (value) =>
  isString(value) || (Array.isArray(value) && value.length > 0 && value.every(isString));

const isOutputPath = (value) => isString(value);

const isLocalizedText = (value) =>
  isString(value) ||
  (value &&
    typeof value === 'object' &&
    isString(value['zh-CN']) &&
    (value['en-US'] === undefined || isString(value['en-US'])));

const validateStringFields = (value, keys, prefix, issues) => {
  for (const key of keys) {
    if (value[key] !== undefined && !isString(value[key])) {
      issues.push(`${prefix}.${key} 必须是非空字符串`);
    }
  }
};

const validateTemplates = (templates, keys, prefix, issues) => {
  if (templates === undefined) return;
  if (!templates || typeof templates !== 'object') {
    issues.push(`${prefix}.templates 必须是对象`);
    return;
  }
  for (const key of keys) {
    if (templates[key] !== undefined && !isString(templates[key])) {
      issues.push(`${prefix}.templates.${key} 必须是非空字符串`);
    }
  }
};

const validatePatternTemplates = (templates, keys, prefix, issues) => {
  if (templates === undefined) return;
  if (!templates || typeof templates !== 'object') {
    issues.push(`${prefix}.templates 必须是对象`);
    return;
  }
  for (const key of keys) {
    if (templates[key] !== undefined && !isPathPattern(templates[key])) {
      issues.push(`${prefix}.templates.${key} 必须是文件路径或 glob 路径`);
    }
  }
};

const validateLocalizedPaths = (value, prefix, issues, { output = false } = {}) => {
  const check = output ? isOutputPath : isPathPattern;
  const message = output
    ? '必须是文件路径模板或按语言配置的对象'
    : '必须是路径/glob 或按语言配置的对象';
  if (check(value)) return;
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const entries = Object.entries(value);
    if (entries.length > 0 && entries.every(([key, item]) => isString(key) && check(item))) {
      return;
    }
  }
  issues.push(`${prefix} ${message}`);
};

const PACKAGE_INPUT_LABEL = 'docs.package.input';

const validatePackageInput = (input, issues) => {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    issues.push(`${PACKAGE_INPUT_LABEL} 必须是对象`);
    return;
  }
  validateStringFields(input, ['root'], PACKAGE_INPUT_LABEL, issues);
  for (const key of ['packageJson', 'meta', 'entry', 'cli', 'source', 'types']) {
    if (input[key] !== undefined && !isPathPattern(input[key])) {
      issues.push(`${PACKAGE_INPUT_LABEL}.${key} 必须是文件路径或 glob 路径`);
    }
  }
  for (const key of ['examples', 'gallery', 'content', 'i18n', 'cliLocales']) {
    if (input[key] !== undefined) {
      validateLocalizedPaths(input[key], `${PACKAGE_INPUT_LABEL}.${key}`, issues);
    }
  }
  validatePatternTemplates(input.templates, ['readme', 'page'], PACKAGE_INPUT_LABEL, issues);
};

const isIgnorePattern = (value) =>
  (Array.isArray(value) && value.length === 0) || isPathPattern(value);

const validatePackageOutput = (output, issues) => {
  if (!output || typeof output !== 'object' || Array.isArray(output)) {
    issues.push('docs.package.output 必须是对象');
    return;
  }
  validateStringFields(output, ['root'], 'docs.package.output', issues);
  if (output.readme !== undefined) {
    validateLocalizedPaths(output.readme, 'docs.package.output.readme', issues, { output: true });
  }
};

const validatePackageText = (pkg, issues) => {
  if (pkg.category !== undefined && !isLocalizedText(pkg.category)) {
    issues.push('docs.package.category 必须是字符串或 { "zh-CN": string, "en-US"?: string }');
  }
  for (const key of ['title', 'summary', 'whenToUse']) {
    if (pkg[key] !== undefined && !isLocalizedText(pkg[key])) {
      issues.push(`docs.package.${key} 必须是字符串或 { "zh-CN": string, "en-US"?: string }`);
    }
  }
};

const validateReadmeBanner = (banner, issues) => {
  if (banner === undefined || isString(banner)) return;
  if (!banner || typeof banner !== 'object' || Array.isArray(banner)) {
    issues.push('docs.package.readmeBanner 必须是图片路径或横幅配置对象');
    return;
  }
  for (const key of ['light', 'dark', 'alt']) {
    if (banner[key] !== undefined && !isString(banner[key])) {
      issues.push(`docs.package.readmeBanner.${key} 必须是非空字符串`);
    }
  }
  if (banner.width !== undefined && (!Number.isInteger(banner.width) || banner.width <= 0)) {
    issues.push('docs.package.readmeBanner.width 必须是正整数');
  }
};

const validateCliArgs = (args, prefix, issues) => {
  if (args === undefined) return;
  if (!Array.isArray(args)) {
    issues.push(`${prefix} 必须是数组`);
    return;
  }
  args.forEach((arg, index) => {
    if (!arg || typeof arg !== 'object' || !isString(arg.name)) {
      issues.push(`${prefix}[${index}] 需要 name`);
      return;
    }
    if (!isLocalizedText(arg.description)) {
      issues.push(`${prefix}[${index}].description 必须是本地化文案`);
    }
  });
};

const validateCliOptions = (options, prefix, issues) => {
  if (options === undefined) return;
  if (!Array.isArray(options)) {
    issues.push(`${prefix} 必须是数组`);
    return;
  }
  options.forEach((option, index) => {
    if (!option || typeof option !== 'object' || !isString(option.name)) {
      issues.push(`${prefix}[${index}] 需要 name`);
      return;
    }
    if (!isLocalizedText(option.description)) {
      issues.push(`${prefix}[${index}].description 必须是本地化文案`);
    }
    if (option.type !== undefined && !['string', 'boolean', 'number'].includes(option.type)) {
      issues.push(`${prefix}[${index}].type 必须是 string | boolean | number`);
    }
  });
};

const validateCliExamples = (examples, prefix, issues) => {
  if (examples === undefined) return;
  if (!Array.isArray(examples)) {
    issues.push(`${prefix} 必须是数组`);
    return;
  }
  examples.forEach((example, index) => {
    if (!example || typeof example !== 'object' || !isString(example.key)) {
      issues.push(`${prefix}[${index}] 需要 key`);
      return;
    }
    if (!isLocalizedText(example.title)) {
      issues.push(`${prefix}[${index}].title 必须是本地化文案`);
    }
    if (!isString(example.code)) {
      issues.push(`${prefix}[${index}].code 必须是非空字符串`);
    }
  });
};

const validateCommands = (commands, issues) => {
  if (commands === undefined) return;
  if (!Array.isArray(commands)) {
    issues.push('docs.package.commands 必须是数组');
    return;
  }
  commands.forEach((command, index) => {
    const prefix = `docs.package.commands[${index}]`;
    if (!command || typeof command !== 'object' || Array.isArray(command)) {
      issues.push(`${prefix} 必须是命令对象`);
      return;
    }
    if (!isString(command.name)) issues.push(`${prefix}.name 必须是非空字符串`);
    if (!isLocalizedText(command.summary)) {
      issues.push(`${prefix}.summary 必须是本地化文案`);
    }
    if (command.usage !== undefined && !isString(command.usage)) {
      issues.push(`${prefix}.usage 必须是非空字符串`);
    }
    if (
      command.aliases !== undefined &&
      (!Array.isArray(command.aliases) || !command.aliases.every(isString))
    ) {
      issues.push(`${prefix}.aliases 必须是字符串数组`);
    }
    validateCliArgs(command.args, `${prefix}.args`, issues);
    validateCliOptions(command.options, `${prefix}.options`, issues);
    validateCliExamples(command.examples, `${prefix}.examples`, issues);
  });
};

const validatePackageBuildOptions = (pkg, issues) => {
  if (
    pkg.examplesOrder !== undefined &&
    (!Array.isArray(pkg.examplesOrder) || !pkg.examplesOrder.every(isString))
  ) {
    issues.push('docs.package.examplesOrder 必须是字符串数组');
  }
  if (pkg.flushExamples !== undefined && typeof pkg.flushExamples !== 'boolean') {
    issues.push('docs.package.flushExamples 必须是布尔值');
  }
  if (pkg.readmeApi !== undefined && !['inline', 'collapsible'].includes(pkg.readmeApi)) {
    issues.push('docs.package.readmeApi 必须是 inline | collapsible');
  }
  validateReadmeBanner(pkg.readmeBanner, issues);
  validateCommands(pkg.commands, issues);
};

const validatePackage = (pkg, issues) => {
  if (!DOC_KINDS.includes(pkg.kind)) {
    issues.push(`docs.package.kind 必须是 ${DOC_KINDS.join(' | ')}`);
  }
  if (pkg.siteId && !DOC_SITE_IDS.includes(pkg.siteId)) {
    issues.push(`docs.package.siteId 必须是 ${DOC_SITE_IDS.join(' | ')}`);
  }
  validateStringFields(pkg, ['name', 'slug', 'sitePath', 'repository'], 'docs.package', issues);
  if (
    pkg.repository !== undefined &&
    (typeof pkg.repository !== 'string' || !/^https?:\/\//.test(pkg.repository.trim()))
  ) {
    issues.push('docs.package.repository 必须是真实仓库的 http(s) URL');
  }
  if (pkg.input !== undefined) validatePackageInput(pkg.input, issues);
  if (pkg.output !== undefined) validatePackageOutput(pkg.output, issues);
  validatePackageText(pkg, issues);
  validatePackageBuildOptions(pkg, issues);
  for (const [key, replacement] of [
    ['source', 'docs.package.input'],
    ['i18n', 'docs.package.input.i18n / docs.package.input.cliLocales'],
    ['templates', 'docs.package.input.templates'],
  ]) {
    if (pkg[key] !== undefined) issues.push(`docs.package.${key} 已移除，请改用 ${replacement}`);
  }
};

const validateEntrySources = (entries, prefix, issues) => {
  if (!Array.isArray(entries)) {
    issues.push(`${prefix} 必须是数组`);
    return;
  }
  entries.forEach((source, index) => {
    if (!source || !isPathPattern(source.dir) || !isString(source.group)) {
      issues.push(`${prefix}[${index}] 需要 dir 与 group`);
      return;
    }
    if (source.ignore !== undefined && !isIgnorePattern(source.ignore)) {
      issues.push(`${prefix}[${index}].ignore 必须是路径或 glob 路径`);
    }
  });
};

const validateSiteInput = (input, issues) => {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    issues.push('docs.site.input 必须是 { root, entries } 对象');
    return;
  }
  validateStringFields(input, ['root'], 'docs.site.input', issues);
  validateEntrySources(input.entries, 'docs.site.input.entries', issues);
};

const validateSiteOutput = (output, issues) => {
  if (!output || typeof output !== 'object' || Array.isArray(output)) {
    issues.push('docs.site.output 必须是对象');
    return;
  }
  validateStringFields(
    output,
    ['root', 'pages', 'sidebar', 'manifest', 'missing', 'nav', 'llms', 'llmsFull'],
    'docs.site.output',
    issues,
  );
};

const validateRoutes = (routes, issues) => {
  if (!routes) return;
  for (const [kind, prefix] of Object.entries(routes)) {
    if (!DOC_KINDS.includes(kind)) issues.push(`docs.site.routes.${kind} 不是合法 kind`);
    if (!isString(prefix)) issues.push(`docs.site.routes.${kind} 必须是非空字符串`);
  }
};

const validateOverview = (overview, issues) => {
  if (overview === undefined) return;
  if (!overview || typeof overview !== 'object') {
    issues.push('docs.site.overview 必须是对象');
    return;
  }
  if (overview.style !== undefined && !['list', 'gallery'].includes(overview.style)) {
    issues.push('docs.site.overview.style 必须是 list | gallery');
  }
  if (overview.path !== undefined && !isString(overview.path)) {
    issues.push('docs.site.overview.path 必须是非空字符串');
  }
  for (const key of ['title', 'label', 'intro']) {
    if (overview[key] !== undefined && !isLocalizedText(overview[key])) {
      issues.push(`docs.site.overview.${key} 必须是字符串或本地化文案`);
    }
  }
};

const validateAreaOverrides = (overrides, index, issues) => {
  if (overrides === undefined) return;
  if (!overrides || typeof overrides !== 'object') {
    issues.push(`docs.site.areas[${index}].groupOverrides 必须是对象`);
    return;
  }
  for (const [slug, label] of Object.entries(overrides)) {
    if (!isLocalizedText(label)) {
      issues.push(`docs.site.areas[${index}].groupOverrides.${slug} 必须是本地化文案`);
    }
  }
};

const validateAreaFilters = (area, index, issues) => {
  if (area.kinds !== undefined) {
    if (!Array.isArray(area.kinds) || !area.kinds.every((kind) => DOC_KINDS.includes(kind))) {
      issues.push(`docs.site.areas[${index}].kinds 必须是 ${DOC_KINDS.join(' | ')} 数组`);
    }
  }
  if (area.slugs !== undefined && (!Array.isArray(area.slugs) || !area.slugs.every(isString))) {
    issues.push(`docs.site.areas[${index}].slugs 必须是字符串数组`);
  }
};

const validateArea = (area, index, issues) => {
  if (!area || !isString(area.id) || !isString(area.path)) {
    issues.push(`docs.site.areas[${index}] 需要 id 与 path`);
    return;
  }
  if (!isLocalizedText(area.title)) {
    issues.push(`docs.site.areas[${index}].title 必须是本地化文案`);
  }
  for (const key of ['label', 'intro']) {
    if (area[key] !== undefined && !isLocalizedText(area[key])) {
      issues.push(`docs.site.areas[${index}].${key} 必须是本地化文案`);
    }
  }
  validateAreaFilters(area, index, issues);
  validateAreaOverrides(area.groupOverrides, index, issues);
};

const validateAreas = (areas, issues) => {
  if (areas === undefined) return;
  if (!Array.isArray(areas)) {
    issues.push('docs.site.areas 必须是数组');
    return;
  }
  areas.forEach((area, index) => validateArea(area, index, issues));
};

const validateThemePage = (themePage, issues) => {
  if (themePage === undefined) return;
  if (!themePage || typeof themePage !== 'object') {
    issues.push('docs.site.themePage 必须是按语言组织的对象');
    return;
  }
  for (const [locale, page] of Object.entries(themePage)) {
    if (!page || typeof page !== 'object') {
      issues.push(`docs.site.themePage.${locale} 必须是对象`);
      continue;
    }
    validateStringFields(
      page,
      ['title', 'lead', 'overview'],
      `docs.site.themePage.${locale}`,
      issues,
    );
    if (!Array.isArray(page.sections)) {
      issues.push(`docs.site.themePage.${locale}.sections 必须是数组`);
    }
  }
};

const validateSitePaths = (site, issues) => {
  if (site.output === undefined) issues.push('docs.site 需要 output');
  else validateSiteOutput(site.output, issues);
  if (site.input === undefined) issues.push('docs.site 需要 input');
  else validateSiteInput(site.input, issues);
  for (const [key, replacement] of [
    ['outDir', 'docs.site.output.root'],
    ['sources', 'docs.site.input.entries'],
  ]) {
    if (site[key] !== undefined) issues.push(`docs.site.${key} 已移除，请改用 ${replacement}`);
  }
};

const validateCategory = (key, value, issues) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    issues.push(`docs.site.categories.${key} 必须是对象`);
    return;
  }
  if (
    !value.label ||
    typeof value.label !== 'object' ||
    Array.isArray(value.label) ||
    !Object.values(value.label).every(isString)
  ) {
    issues.push(`docs.site.categories.${key}.label 必须是按语言组织的字符串对象`);
  }
  if (value.order !== undefined && !Number.isFinite(value.order)) {
    issues.push(`docs.site.categories.${key}.order 必须是数字`);
  }
};

const validateCategories = (categories, issues) => {
  if (categories === undefined) return;
  if (!categories || typeof categories !== 'object' || Array.isArray(categories)) {
    issues.push('docs.site.categories 必须是按 key 组织的对象');
    return;
  }
  for (const [key, value] of Object.entries(categories)) validateCategory(key, value, issues);
};

const validatePlugins = (plugins, issues) => {
  if (plugins === undefined) return;
  if (!Array.isArray(plugins)) {
    issues.push('docs.site.plugins 必须是数组');
    return;
  }
  plugins.forEach((plugin, index) => {
    if (!plugin || typeof plugin !== 'object' || !isString(plugin.name)) {
      issues.push(`docs.site.plugins[${index}] 必须是带 name 的插件对象`);
      return;
    }
    if (plugin.order !== undefined && !Number.isFinite(plugin.order)) {
      issues.push(`docs.site.plugins[${index}].order 必须是数字`);
    }
  });
};

const validateSiteNav = (nav, issues) => {
  if (nav === undefined) return;
  if (!nav || typeof nav !== 'object' || Array.isArray(nav)) {
    issues.push('docs.site.nav 必须是按语言组织的导航项对象');
    return;
  }
  for (const [locale, items] of Object.entries(nav)) {
    if (
      !Array.isArray(items) ||
      !items.every((item) => item && typeof item === 'object' && isString(item.text))
    ) {
      issues.push(`docs.site.nav.${locale} 必须是带 text 的导航项数组`);
    }
  }
};

const validateLlmsLink = (link, index, prefix, issues) => {
  if (!link || typeof link !== 'object' || Array.isArray(link)) {
    issues.push(`${prefix}[${index}] 必须是对象`);
    return;
  }
  if (!isLocalizedText(link.title)) {
    issues.push(`${prefix}[${index}].title 必须是字符串或本地化文案`);
  }
  if (!isString(link.url)) issues.push(`${prefix}[${index}].url 必须是非空字符串`);
  if (link.description !== undefined && !isLocalizedText(link.description)) {
    issues.push(`${prefix}[${index}].description 必须是字符串或本地化文案`);
  }
};

const validateLlms = (llms, issues) => {
  if (llms === undefined) return;
  if (!llms || typeof llms !== 'object' || Array.isArray(llms)) {
    issues.push('docs.site.llms 必须是对象');
    return;
  }
  if (llms.sections === undefined) return;
  if (!Array.isArray(llms.sections)) {
    issues.push('docs.site.llms.sections 必须是数组');
    return;
  }
  llms.sections.forEach((section, index) => {
    const prefix = `docs.site.llms.sections[${index}]`;
    if (!section || typeof section !== 'object' || Array.isArray(section)) {
      issues.push(`${prefix} 必须是对象`);
      return;
    }
    if (!isLocalizedText(section.title)) {
      issues.push(`${prefix}.title 必须是字符串或本地化文案`);
    }
    if (!Array.isArray(section.links) || section.links.length === 0) {
      issues.push(`${prefix}.links 必须是非空数组`);
      return;
    }
    section.links.forEach((link, linkIndex) =>
      validateLlmsLink(link, linkIndex, `${prefix}.links`, issues),
    );
  });
};

const validateSite = (site, issues) => {
  if (!DOC_SITE_IDS.includes(site.siteId)) {
    issues.push(`docs.site.siteId 必须是 ${DOC_SITE_IDS.join(' | ')}`);
  }
  validateSitePaths(site, issues);
  if (site.ignore !== undefined && !isIgnorePattern(site.ignore)) {
    issues.push('docs.site.ignore 必须是路径或 glob 路径（单个或数组）');
  }
  if (site.components !== undefined && !['local', 'theme'].includes(site.components)) {
    issues.push('docs.site.components 必须是 local | theme');
  }
  if (site.readmes !== undefined && typeof site.readmes !== 'boolean') {
    issues.push('docs.site.readmes 必须是布尔值');
  }
  validateRoutes(site.routes, issues);
  validateCategories(site.categories, issues);
  validateOverview(site.overview, issues);
  validateAreas(site.areas, issues);
  validateThemePage(site.themePage, issues);
  validateTemplates(site.templates, ['overview', 'theme'], 'docs.site', issues);
  validatePlugins(site.plugins, issues);
  validateSiteNav(site.nav, issues);
  validateLlms(site.llms, issues);
  if (
    site.sidebar !== undefined &&
    (!site.sidebar || typeof site.sidebar !== 'object' || Array.isArray(site.sidebar))
  ) {
    issues.push('docs.site.sidebar 必须是对象');
  }
};

const validateCliI18nLocales = (locales, source, fallback, issues) => {
  if (locales === undefined) return;
  const valid = Array.isArray(locales) && locales.length > 0 && locales.every(isString);
  if (!valid) {
    issues.push('cli.i18n.locales 必须是非空字符串数组');
    return;
  }
  if (!locales.includes(source)) issues.push('cli.i18n.locales 必须包含 source');
  if (!locales.includes(fallback)) issues.push('cli.i18n.locales 必须包含 default');
};

const validateCliI18n = (i18n, issues) => {
  if (!i18n || typeof i18n !== 'object') {
    issues.push('cli.i18n 必须是对象');
    return;
  }
  validateStringFields(i18n, ['source', 'default', 'dir'], 'cli.i18n', issues);
  const source = isString(i18n.source) ? i18n.source : 'zh-CN';
  const fallback = isString(i18n.default) ? i18n.default : 'en-US';
  validateCliI18nLocales(i18n.locales, source, fallback, issues);
};

const validateCli = (cli, issues) => {
  if (!cli || typeof cli !== 'object') {
    issues.push('cli 必须是对象');
    return;
  }
  if (cli.i18n !== undefined) validateCliI18n(cli.i18n, issues);
};

const RULE_OUTPUT_FILES = ['AGENTS.md', 'CLAUDE.md'];

const isSafeRuleGlob = (value) => {
  if (typeof value !== 'string') return false;
  const pattern = value.trim().replaceAll('\\', '/');
  if (!pattern || pattern.startsWith('!') || pattern.startsWith('~')) return false;
  return !pattern.split('/').includes('..');
};

const validateRulePatternField = (value, label, issues, { required }) => {
  if (value === undefined) {
    if (required) issues.push(`${label} 必须是非空字符串或字符串数组`);
    return;
  }
  if (typeof value === 'string') {
    if (!isSafeRuleGlob(value)) {
      issues.push(`${label} 必须是仓库内相对或绝对 glob 路径`);
    }
    return;
  }
  if (!Array.isArray(value) || !value.every((pattern) => typeof pattern === 'string')) {
    issues.push(`${label} 必须是非空字符串或字符串数组`);
    return;
  }
  if (required && value.length === 0) {
    issues.push(`${label} 必须是非空字符串或字符串数组`);
    return;
  }
  value.forEach((pattern, index) => {
    if (!isSafeRuleGlob(pattern)) {
      const suffix = value.length > 1 ? `[${index}]` : '';
      issues.push(`${label}${suffix} 必须是仓库内相对或绝对 glob 路径`);
    }
  });
};

const validateInlineField = (value, label, issues) => {
  if (value === undefined || typeof value === 'boolean') return;
  const valid =
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((selector) => typeof selector === 'string' && isSafeRuleGlob(selector));
  if (!valid) {
    issues.push(`${label} 必须是布尔值或非空选择器字符串数组（glob、路径或文档 ID）`);
  }
};

const validateCustomObject = (value, label, issues) => {
  for (const key of Object.keys(value)) {
    if (key !== 'target') issues.push(`${label}.${key} 不是支持的字段（仅支持 target）`);
  }
  if (value.target !== undefined && (typeof value.target !== 'string' || !value.target.trim())) {
    issues.push(`${label}.target 必须是非空字符串`);
  }
};

const validateCustomField = (value, label, issues, inline) => {
  if (value === undefined) return;
  if (inline !== undefined && inline !== false) {
    issues.push(`${label} 不能与 inline 同时使用`);
    return;
  }
  if (typeof value === 'boolean') return;
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    issues.push(`${label} 必须是布尔值或 { target?: string } 对象`);
    return;
  }
  validateCustomObject(value, label, issues);
};

const isInvalidRuleIndexPath = (value) =>
  value.startsWith('/') ||
  /^[A-Za-z]:/.test(value) ||
  value.split('/').includes('..') ||
  /[*?[\]{}]/.test(value);

const validateSourceIndex = (index, prefix, issues) => {
  if (index === undefined) return;
  if (typeof index !== 'string' || !index.trim()) {
    issues.push(`${prefix}.index 必须是非空相对路径字符串`);
    return;
  }
  const normalized = index.replace(/\\/g, '/').replace(/^\.\//, '');
  if (!normalized.endsWith('.md') || isInvalidRuleIndexPath(normalized)) {
    issues.push(`${prefix}.index 必须是仓库内 .md 相对路径（不含通配符/..）`);
  }
};

const validateSourceBasics = (item, prefix, issues) => {
  const name = typeof item.name === 'string' ? item.name.trim() : '';
  if (!name) issues.push(`${prefix}.name 必须是非空字符串`);
  if (item.desc !== undefined && (typeof item.desc !== 'string' || !item.desc.trim())) {
    issues.push(`${prefix}.desc 必须是非空字符串`);
  }
  if (item.optional !== undefined && typeof item.optional !== 'boolean') {
    issues.push(`${prefix}.optional 必须是布尔值`);
  }
  return name;
};

const validateExternalSource = (item, prefix, issues) => {
  if (!item.desc || typeof item.desc !== 'string' || !item.desc.trim()) {
    issues.push(`${prefix}.desc 外置索引文档源必须提供触发说明`);
  }
  if (item.inline !== undefined && item.inline !== false) {
    issues.push(`${prefix}.inline 仅内嵌索引规则源可用`);
  }
  if (item.custom !== undefined && item.custom !== false) {
    issues.push(`${prefix}.custom 仅内嵌索引规则源可用`);
  }
};

const validateRelatedRules = (relatedRules, prefix, issues) => {
  if (relatedRules === undefined) return;
  const valid =
    Array.isArray(relatedRules) &&
    relatedRules.length > 0 &&
    relatedRules.every((value) => typeof value === 'string' && value.trim());
  if (!valid) issues.push(`${prefix}.relatedRules 必须是非空字符串数组`);
};

const validateNonRuleSource = (item, prefix, issues) => {
  if (item.kind !== undefined) {
    issues.push(`${prefix}.kind 已移除：仅用 index 判断内嵌/外置索引文档`);
  }
  const external = item.index !== undefined;
  if (external) validateExternalSource(item, prefix, issues);
  else if (item.relatedRules !== undefined) {
    issues.push(`${prefix}.relatedRules 仅外置索引文档源可用`);
  }
  validateRelatedRules(item.relatedRules, prefix, issues);
};

const validateSourceItem = (item, prefix, issues) => {
  if (!item || typeof item !== 'object' || Array.isArray(item)) {
    issues.push(
      `${prefix} 必须是 { name, desc?, glob, exclude?, inline?, custom?, optional?, index?, relatedRules? } 对象`,
    );
    return null;
  }
  const name = validateSourceBasics(item, prefix, issues);
  validateSourceIndex(item.index, prefix, issues);
  validateRulePatternField(item.glob, `${prefix}.glob`, issues, { required: true });
  validateRulePatternField(item.exclude, `${prefix}.exclude`, issues, { required: false });
  validateInlineField(item.inline, `${prefix}.inline`, issues);
  validateCustomField(item.custom, `${prefix}.custom`, issues, item.inline);
  validateNonRuleSource(item, prefix, issues);
  return name || null;
};

const validateSources = (sources, issues) => {
  if (sources === undefined) return;
  if (!Array.isArray(sources)) {
    issues.push('rules.sources 必须是数组');
    return;
  }
  const names = new Set();
  sources.forEach((item, index) => {
    const name = validateSourceItem(item, `rules.sources[${index}]`, issues);
    if (!name) return;
    if (names.has(name)) issues.push(`rules.sources 分组名重复：${name}`);
    names.add(name);
  });
};

const validateRulesOutputs = (outputs, issues) => {
  if (outputs === undefined) return;
  if (!Array.isArray(outputs) || outputs.length === 0) {
    issues.push('rules.outputs 必须是非空数组');
    return;
  }
  if (!outputs.every((item) => RULE_OUTPUT_FILES.includes(item))) {
    issues.push(`rules.outputs 只支持 ${RULE_OUTPUT_FILES.join('、')}`);
    return;
  }
  if (new Set(outputs).size !== outputs.length) {
    issues.push('rules.outputs 不能重复');
  }
};

const validateRulesLimit = (limit, issues) => {
  if (limit === undefined) return;
  if (!Number.isInteger(limit) || limit <= 0) {
    issues.push('rules.limit 必须是正整数（字节）');
  }
};

const RULE_CONFIG_KEYS = new Set([
  'always',
  'outputs',
  'sources',
  'limit',
  'totalLimit',
  'indexLimit',
  'purity',
  'minimalBootstrap',
]);

const validateRulesBudgets = (rules, issues) => {
  if (
    rules.totalLimit !== undefined &&
    (!Number.isInteger(rules.totalLimit) || rules.totalLimit <= 0)
  ) {
    issues.push('rules.totalLimit 必须是正整数（字节）');
  }
  if (
    rules.indexLimit !== undefined &&
    (!Number.isInteger(rules.indexLimit) || rules.indexLimit <= 0)
  ) {
    issues.push('rules.indexLimit 必须是正整数');
  }
  if (rules.purity !== undefined && typeof rules.purity !== 'boolean') {
    issues.push('rules.purity 必须是布尔值');
  }
  if (rules.minimalBootstrap !== undefined && typeof rules.minimalBootstrap !== 'boolean') {
    issues.push('rules.minimalBootstrap 必须是布尔值');
  }
};

const validateRules = (rules, issues) => {
  if (!rules || typeof rules !== 'object' || Array.isArray(rules)) {
    issues.push('rules 必须是对象');
    return;
  }
  for (const key of Object.keys(rules)) {
    if (!RULE_CONFIG_KEYS.has(key)) issues.push(`rules.${key} 不支持`);
  }
  validateRulesLimit(rules.limit, issues);
  validateRulesBudgets(rules, issues);
  validateSources(rules.sources, issues);
  validateRulesOutputs(rules.outputs, issues);
};

export const validateUiloConfig = (config) => {
  if (!config || typeof config !== 'object') return ['uilo.config 必须是对象'];
  const issues = [];
  if (config.rules !== undefined) validateRules(config.rules, issues);
  if (config.cli !== undefined) validateCli(config.cli, issues);
  const docs = config.docs;
  if (docs === undefined) return issues;
  if (!docs || typeof docs !== 'object') {
    issues.push('docs 必须是对象');
    return issues;
  }
  if (!docs.package && !docs.site) issues.push('docs 至少需要 package 或 site');
  if (docs.package) validatePackage(docs.package, issues);
  if (docs.site) validateSite(docs.site, issues);
  return issues;
};

const normalizeBase = (base) => {
  if (!base) return '/';
  const withLeading = base.startsWith('/') ? base : `/${base}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
};

export const getDocsSite = (siteId, overrides = {}) => {
  const site = docsSites[siteId];
  if (!site) throw new Error(`[docs] 未知站点：${siteId}`);
  return { ...site, ...overrides, base: normalizeBase(overrides.base ?? site.base) };
};

export const siteUrl = (siteId, pathName = '', locale = 'en-US', overrides = {}) => {
  const site = getDocsSite(siteId, overrides);
  const prefix = locale && locale !== 'en-US' ? `${locale}/` : '';
  const relative = String(pathName).replace(/^\/+/, '');
  return `${site.origin}${site.base}${prefix}${relative}`;
};
