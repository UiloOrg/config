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
  limit: 16384,
  totalLimit: 32768,
  indexLimit: 120,
  purity: false,
  minimalBootstrap: true,
  sources: [
    { name: '项目说明', glob: 'AGENTS.project.md', inline: true, optional: true },
    {
      name: '公共规则',
      glob: 'docs/agents/**/*.md',
      exclude: DEFAULT_EXCLUDES,
      inline: ['core/task-execution', 'core/knowledge-capture'],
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
    {
      name: '项目参考',
      desc: '核对当前实现、接口、架构与清单时使用（非规则）',
      glob: 'docs/reference/**/*.md',
      exclude: DEFAULT_EXCLUDES,
      index: 'docs/reference/index.md',
      optional: true,
    },
    {
      name: '操作手册',
      desc: '执行发布、迁移、运维等操作流程时使用（非规则）',
      glob: 'docs/runbooks/**/*.md',
      exclude: DEFAULT_EXCLUDES,
      index: 'docs/runbooks/index.md',
      optional: true,
    },
    {
      name: '项目记录',
      desc: '仅查看进度、就绪度、缺口与状态时使用（非规则，执行前需核实）',
      glob: 'docs/records/**/*.md',
      exclude: DEFAULT_EXCLUDES,
      index: 'docs/records/index.md',
      optional: true,
    },
    {
      name: '本地参考',
      desc: '核对仅与本机设备或环境相关的路径、配置、实现与清单时使用（非规则，本机）',
      glob: 'docs/reference.local/**/*.md',
      exclude: DEFAULT_EXCLUDES,
      index: 'docs/reference.local/index.md',
      optional: true,
    },
    {
      name: '本地手册',
      desc: '执行仅与本机设备或环境相关的安装、运维等操作流程时使用（非规则，本机）',
      glob: 'docs/runbooks.local/**/*.md',
      exclude: DEFAULT_EXCLUDES,
      index: 'docs/runbooks.local/index.md',
      optional: true,
    },
    {
      name: '本地记录',
      desc: '仅查看本机设备或环境专属的进度、缺口与状态时使用（非规则，本机，执行前需核实）',
      glob: 'docs/records.local/**/*.md',
      exclude: DEFAULT_EXCLUDES,
      index: 'docs/records.local/index.md',
      optional: true,
    },
    {
      name: '归档',
      desc: '追溯已完成或被替代的历史方案、评审、调研与记录时使用（非规则，历史归档）',
      glob: 'docs/archive/**/*.md',
      exclude: DEFAULT_EXCLUDES,
      index: 'docs/archive/index.md',
      optional: true,
    },
  ],
};

export const defaultRulesRepo = {
  always: [],
  outputs: ['AGENTS.md'],
  limit: 16384,
  totalLimit: 32768,
  indexLimit: 120,
  purity: false,
  minimalBootstrap: true,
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
  always: ['core/document-system'],
};

export const component = {
  always: ['frontend/component', 'frontend/style'],
};

export const functions = {
  always: ['engineering/function-split', 'engineering/versioning'],
};

export const cli = {
  always: ['release/publish', 'testing/pre-release'],
};

export const hub = {
  always: ['identity/permissions', 'security/baseline'],
};

export const shell = {
  always: ['security/baseline', 'desktop/shell'],
};

export const platform = {
  always: ['engineering/versioning', 'security/privacy'],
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
