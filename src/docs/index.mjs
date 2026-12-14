import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const CONFIG_FILES = ['uilo.config.ts', 'uilo.config.mjs', 'uilo.config.js', 'uilo.config.json'];
const LEGACY_RULES_FILES = [
  'rules.config.ts',
  'rules.config.mjs',
  'rules.config.js',
  'rules.config.json',
];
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
  }),
  kit: Object.freeze({
    id: 'kit',
    label: { 'zh-CN': '组件库', 'en-US': 'UI Kit' },
    origin: DEFAULT_ORIGIN,
    base: '/kit/',
  }),
  cli: Object.freeze({
    id: 'cli',
    label: { 'zh-CN': '命令行', 'en-US': 'CLI' },
    origin: DEFAULT_ORIGIN,
    base: '/cli/',
  }),
  runtime: Object.freeze({
    id: 'runtime',
    label: { 'zh-CN': '桌面运行时', 'en-US': 'Runtime' },
    origin: DEFAULT_ORIGIN,
    base: '/runtime/',
  }),
  platform: Object.freeze({
    id: 'platform',
    label: { 'zh-CN': '平台能力', 'en-US': 'Platform' },
    origin: DEFAULT_ORIGIN,
    base: '/platform/',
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

const mergeLegacyRules = (config, dir, warnings) => {
  if (config.rules) return config;
  const legacyRules = findFile(dir, LEGACY_RULES_FILES);
  if (!legacyRules) return config;
  config.rules = ensureObject(readConfigFile(legacyRules));
  warnings.push('rules 段仍来自 rules.config.*，请迁移到 uilo.config.ts 的 rules 段');
  return config;
};

export const loadUiloConfig = (root, options = {}) => {
  const dir = path.resolve(root);
  if (!options.fresh && cache.has(dir)) return cache.get(dir);

  const file = findUiloConfig(dir);
  const warnings = readPackageWarnings(dir);
  let result;

  if (file) {
    try {
      const config = mergeLegacyRules(ensureObject(readConfigFile(file)), dir, warnings);
      result = {
        config,
        file,
        legacy: false,
        error: null,
        warnings,
      };
    } catch (error) {
      result = {
        config: {},
        file,
        legacy: false,
        error: `${path.basename(file)} 无法加载：${error.message}`,
        warnings,
      };
    }
  } else {
    const legacyFile = findFile(dir, LEGACY_RULES_FILES);
    if (legacyFile) {
      try {
        result = {
          config: { rules: ensureObject(readConfigFile(legacyFile)) },
          file: legacyFile,
          legacy: true,
          error: null,
          warnings: [...warnings, 'rules.config.* 已弃用，请迁移到 uilo.config.ts 的 rules 段'],
        };
      } catch (error) {
        result = {
          config: {},
          file: legacyFile,
          legacy: true,
          error: `${path.basename(legacyFile)} 无法加载：${error.message}`,
          warnings,
        };
      }
    } else {
      result = { config: {}, file: null, legacy: false, error: null, warnings };
    }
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

const validatePackage = (pkg, issues) => {
  if (!DOC_KINDS.includes(pkg.kind)) {
    issues.push(`docs.package.kind 必须是 ${DOC_KINDS.join(' | ')}`);
  }
  if (pkg.siteId && !DOC_SITE_IDS.includes(pkg.siteId)) {
    issues.push(`docs.package.siteId 必须是 ${DOC_SITE_IDS.join(' | ')}`);
  }
  validateStringFields(pkg, ['name', 'slug', 'sitePath', 'since'], 'docs.package', issues);
  if (pkg.category !== undefined && !isLocalizedText(pkg.category)) {
    issues.push('docs.package.category 必须是字符串或 { "zh-CN": string, "en-US"?: string }');
  }
  if (pkg.commands !== undefined && !Array.isArray(pkg.commands)) {
    issues.push('docs.package.commands 必须是数组');
  }
  validateTemplates(pkg.templates, ['readme', 'page'], 'docs.package', issues);
};

const validateSources = (sources, issues) => {
  if (!Array.isArray(sources)) {
    issues.push('docs.site.sources 必须是数组');
    return;
  }
  sources.forEach((source, index) => {
    if (!source || !isString(source.dir) || !isString(source.group)) {
      issues.push(`docs.site.sources[${index}] 需要 dir 与 group`);
    }
  });
};

const validateRoutes = (routes, issues) => {
  if (!routes) return;
  for (const [kind, prefix] of Object.entries(routes)) {
    if (!DOC_KINDS.includes(kind)) issues.push(`docs.site.routes.${kind} 不是合法 kind`);
    if (!isString(prefix)) issues.push(`docs.site.routes.${kind} 必须是非空字符串`);
  }
};

const validateSite = (site, issues) => {
  if (!DOC_SITE_IDS.includes(site.siteId)) {
    issues.push(`docs.site.siteId 必须是 ${DOC_SITE_IDS.join(' | ')}`);
  }
  if (!isString(site.outDir)) issues.push('docs.site.outDir 必须是非空字符串');
  validateSources(site.sources, issues);
  if (site.ignore !== undefined && !Array.isArray(site.ignore)) {
    issues.push('docs.site.ignore 必须是字符串数组');
  }
  if (site.components !== undefined && !['local', 'theme'].includes(site.components)) {
    issues.push('docs.site.components 必须是 local | theme');
  }
  validateRoutes(site.routes, issues);
  validateTemplates(site.templates, ['overview', 'theme'], 'docs.site', issues);
};

export const validateUiloConfig = (config) => {
  if (!config || typeof config !== 'object') return ['uilo.config 必须是对象'];
  const docs = config.docs;
  if (docs === undefined) return [];
  if (!docs || typeof docs !== 'object') return ['docs 必须是对象'];

  const issues = [];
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
