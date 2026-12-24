export const defineRulesConfig = (config) => config;

const DEFAULT_EXCLUDES = [
  '**/README.md',
  '**/AGENTS.md',
  '**/CONTRIBUTING.md',
  '**/SECURITY.md',
  '**/CODE_OF_CONDUCT.md',
];

export const defaultRules = {
  always: [],
  outputs: ['AGENTS.md'],
  sources: [
    { name: '项目说明', glob: 'AGENTS.project.md', inline: true, optional: true },
    {
      name: '公共规则',
      glob: 'docs/agents/**/*.md',
      exclude: DEFAULT_EXCLUDES,
      inline: false,
      optional: true,
    },
    {
      name: '项目定制',
      custom: true,
      glob: 'docs/agents.custom/**/*.md',
      exclude: [...DEFAULT_EXCLUDES, 'docs/agents.custom/private/**'],
      inline: false,
      optional: true,
    },
    {
      name: '私有规则',
      glob: 'docs/agents.custom/private/**/*.md',
      exclude: DEFAULT_EXCLUDES,
      inline: false,
      optional: true,
    },
    {
      name: '项目规则',
      glob: 'docs/agents.project/**/*.md',
      exclude: DEFAULT_EXCLUDES,
      inline: false,
      optional: true,
    },
    {
      name: '项目规则定制',
      custom: { target: '项目规则' },
      glob: 'docs/agents.project.custom/**/*.md',
      exclude: DEFAULT_EXCLUDES,
      inline: false,
      optional: true,
    },
    { name: '本地说明', glob: 'AGENTS.local.md', inline: true, optional: true },
    {
      name: '本地规则',
      glob: 'docs/agents.local/**/*.md',
      exclude: DEFAULT_EXCLUDES,
      inline: false,
      optional: true,
    },
  ],
};

export const defaultRulesRepo = {
  always: [],
  outputs: ['AGENTS.md'],
  sources: [
    {
      name: '公共规则',
      glob: '**/*.md',
      exclude: [
        'README.md',
        'AGENTS.md',
        'CONTRIBUTING.md',
        'SECURITY.md',
        'CODE_OF_CONDUCT.md',
        ...DEFAULT_EXCLUDES,
      ],
      inline: false,
      optional: true,
    },
  ],
};

export const root = {
  always: ['core/规则体系'],
};

export const component = {
  always: ['frontend/组件规范', 'frontend/前端样式规范'],
};

export const functions = {
  always: ['core/函数拆分规范', 'core/版本与兼容'],
};

export const cli = {
  always: ['release/发布与更新', 'testing/发布前必测'],
};

export const hub = {
  always: ['identity/身份与权限', 'security/安全基线'],
};

export const shell = {
  always: ['security/安全基线', 'desktop/桌面壳'],
};

export const platform = {
  always: ['core/版本与兼容', 'security/数据与隐私'],
};

export const aggregator = {
  always: [],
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
