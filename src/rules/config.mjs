export const defineRulesConfig = (config) => config;

export const root = {
  always: ['core/规则体系'],
  resident: [],
};

export const component = {
  always: ['frontend/组件规范', 'frontend/前端样式规范'],
  resident: [],
};

export const functions = {
  always: ['core/函数拆分规范', 'core/版本与兼容'],
  resident: [],
};

export const cli = {
  always: ['release/发布与更新', 'testing/发布前必测'],
  resident: [],
};

export const hub = {
  always: ['identity/身份与权限', 'security/安全基线'],
  resident: [],
};

export const shell = {
  always: ['security/安全基线', 'desktop/桌面壳'],
  resident: [],
};

export const platform = {
  always: ['core/版本与兼容', 'security/数据与隐私'],
  resident: [],
};

export const aggregator = {
  always: [],
  resident: [],
};

export const domains = {
  root,
  component,
  functions,
  cli,
  hub,
  shell,
  platform,
  aggregator,
};

const COMPONENT_GROUPS = new Set([
  'basic',
  'form',
  'feedback',
  'layout',
  'navigation',
  'overlay',
  'data',
]);
const FUNCTION_GROUPS = new Set(['functions', 'hooks', 'commons']);

const normalize = (rel) =>
  String(rel ?? '')
    .replace(/\\/g, '/')
    .replace(/\/+$/, '');

export const resolveDomain = (rel) => {
  const path = normalize(rel);
  if (path === '.' || path === '') return 'root';
  if (path === 'packages/kit') return 'aggregator';
  if (path.startsWith('packages/kit/packages/')) {
    const group = path.split('/')[3];
    if (COMPONENT_GROUPS.has(group)) return 'component';
    if (FUNCTION_GROUPS.has(group)) return 'functions';
    return null;
  }
  if (path === 'packages/cli' || path.startsWith('packages/cli/')) return 'cli';
  if (path.startsWith('packages/runtime/')) return 'shell';
  if (path.startsWith('packages/platform/')) return 'platform';
  if (path.startsWith('packages/hub/')) return 'hub';
  return null;
};
