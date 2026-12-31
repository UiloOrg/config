Uilo 工程配置统一入口：集中提供 Vite/Vitest、ESLint/Stylelint/Prettier、tsconfig、规则域与配置组合能力；`uilo-ci` / `uilo-agents-md` CLI 已拆分为独立包。

## 能解决什么

- 子仓不再复制大段 Vite、ESLint、Stylelint、Prettier 与 tsconfig 配置，只引用对应入口。
- 配置按 plain object 深合并，数组与后续改写通过 `ops(...)` / `composeConfig` 表达，覆盖顺序可预测。
- 同一套规则域（component、functions、cli、hub 等）供子仓统一引用与校验。
- 同时提供 `@uilo/config/docs` / `@uilo/config/docs-site` 的类型与 VitePress 配置辅助，文档配置也有单一类型入口。

## 快速开始

### 构建与测试

```ts
// vite.config.ts
import { defineComponentConfig } from '@uilo/config';

export default defineComponentConfig();
```

```ts
// 函数 / hooks 子仓
import { defineLibraryConfig } from '@uilo/config';

export default defineLibraryConfig();
```

需要独立 Vitest 配置时使用 [`defineVitestConfig`](#definevitestconfig)；Node 与 Playwright 测试分别使用 `@uilo/config/test/node`、`@uilo/config/test/playwright` 的 [`defineNodeTestConfig`](#definenodetestconfig) / [`defineE2EConfig`](#definee2econfig)。

### 代码规范

```js
// eslint.config.mjs
export { default } from '@uilo/config/lint/eslint/ui';
```

```js
// stylelint.config.mjs
export { default } from '@uilo/config/lint/stylelint';
```

```js
// lint-staged.config.mjs
export { default } from '@uilo/config/lint-staged/component';
```

```json
// tsconfig.json
{ "extends": "@uilo/config/tsconfig" }
```

```json
// package.json
{ "prettier": "@uilo/config/prettier" }
```

### 工程规则

```ts
// uilo.config.ts
import { component } from '@uilo/config/rules';

export default { rules: component };
```

`rules` 段支持 `always`（文档 ID 或路径）、`outputs`（`AGENTS.md` / `CLAUDE.md`，省略默认 `['AGENTS.md']`）、可选 `sources` 文档源，以及 `limit` / `totalLimit` / `indexLimit` / `purity` 预算与校验配置；可选 `locale`、`selectorAliases`、`pathAliases` 用于跨语言选择器/路径适配；由 `@uilo/cli-agents-md` 的 `uilo-agents-md build` 构建规则文档与非规则生成索引。

`sources` 是文档源配置：每项 `{ name, desc?, glob, exclude?, inline?, custom?, optional?, index?, relatedRules? }`；声明 `index` 即外置索引非规则文档源（必须提供 `desc` 与仓库内 `.md` 相对路径 `index`，不支持 `inline` / `custom`，不进入规则索引、不参与 `always`、不能作为 `custom` target），`kind` 字段已移除；不按 Skill 类型特判。`name` 分组，`desc` 可选覆盖默认使用说明；`inline` 为 `true` 时整组内联，为字符串数组时按文档 ID／仓库内相对或绝对 `.md` 路径／glob 只内联组内部分文档，内联文档不进索引，规则源其余文档按 `name` 分组进入按需索引。非规则文档遵循 Agent Skills frontmatter，并通过 `metadata.relatedRules`（或 source 级 `relatedRules`）关联已存在规则 ID；`metadata.updated`、`metadata.source`、`metadata.verify` 可选，供记录与核验使用；构建器在匹配规则索引条目下生成聚合关联指针，并在独立索引文件中写入关联与元数据信息；所有配置的 `index` 路径自动排除出扫描，生成索引不手写、不提交。`custom` 为布尔值或 `{ target?: string }`（默认 target `公共规则`），标记项目定制层，文件与目标规则同 ID 且 `description` 为 `项目差异：` + 目标描述；与 `inline` 互斥；target 可含 inline 选择器且同 ID 定制自动同步内联。`glob` / `exclude` 支持仓库根相对或仓库内绝对模式（禁止 `..` 与越界）；`optional: true` 允许源缺失。省略 `sources` 使用内置默认源（规则源 + 共享/本机非规则源）。

跨语言适配：默认配置一律使用英文规范 ID/path/glob，不依赖 `name` 跨语言匹配。`selectorAliases` 将规范选择器映射到当前语言实际选择器（`id` / `.md` 路径 / glob，值可为字符串或字符串数组，支持一对多）；`pathAliases` 映射规范仓库路径到实际路径，并作用于 `always` / `inline`、source 的 `glob` / `exclude` / `index` 与 `relatedRules`；`locale` 仅作语言声明，不隐式扫描其他语言目录。解析顺序为：先按规范英文选择器匹配，未命中再展开 locale 别名与内置迁移期旧中文 ID 兼容映射；未命中时 `optional` 源跳过，非 `optional` 源报错。

内置默认源（省略 `sources` 时生效）为：项目说明（`AGENTS.project.md` inline）、公共规则（`docs/agents/**/*.md`）、项目定制（`docs/agents.custom/**/*.md`，`custom: true`，排除 `private/`）、私有规则（`docs/agents.custom/private/**/*.md`）、项目规则（`docs/agents.project/**/*.md`）、项目规则定制（`docs/agents.project.custom/**/*.md`，`custom: { target: '项目规则' }`）、本地说明（`AGENTS.local.md` inline）、本地规则（`docs/agents.local/**/*.md`）；共享非规则源为项目参考（`docs/reference/**/*.md`，索引 `docs/reference/index.md`）、操作手册（`docs/runbooks/**/*.md`，索引 `docs/runbooks/index.md`）、项目记录（`docs/records/**/*.md`，索引 `docs/records/index.md`）与归档（`docs/archive/**/*.md`，索引 `docs/archive/index.md`）；本机非规则源为本地参考（`docs/reference.local/**/*.md`，索引 `docs/reference.local/index.md`）、本地手册（`docs/runbooks.local/**/*.md`，索引 `docs/runbooks.local/index.md`）与本地记录（`docs/records.local/**/*.md`，索引 `docs/records.local/index.md`）。所有默认源均可缺失；本机非规则目录与生成索引不提交，共享索引写入忽略，生成索引路径自动排除出扫描。`@uilo/config/rules` 以 `defaultRules`（普通项目，含默认源与默认 `limit: 16384` / `totalLimit: 32768` / `indexLimit: 120` / `purity: false`）与 `defaultRulesRepo`（规则源仓库，仅规则源）导出默认配置，修改默认值应使用 `composeConfig(defaultRules, ...)` 搭配 `ops`（`append` / `removeBy` / `map` 等）或 `customize`；不基于默认值直接写 `sources` 时才完整替换默认源。

```ts
import { composeConfig, ops, append, removeBy } from '@uilo/config';
import { defaultRules } from '@uilo/config/rules';

rules: composeConfig(defaultRules, {
  always: ['core/document-system'],
  sources: ops(
    removeBy('name', '本地规则'),
    append({ name: '项目 Skill', glob: 'skills/*/SKILL.md' }),
  ),
});
```

```json
{
  "rules": {
    "always": ["core/document-system"],
    "outputs": ["AGENTS.md", "CLAUDE.md"],
    "sources": [
      { "name": "项目说明", "glob": "AGENTS.project.md", "inline": true },
      {
        "name": "公共规则",
        "glob": "docs/agents/**/*.md",
        "exclude": ["**/README.md", "**/AGENTS.md"]
      },
      {
        "name": "项目 Skill",
        "desc": "按 description 判断相关后读取基准目录下 `<id>/SKILL.md` 及资源。",
        "glob": "skills/*/SKILL.md",
        "exclude": ["skills/archive/**"]
      }
    ]
  }
}
```

### 规则定制（`rules.custom`）

公开通用规则与项目私有差异通过 `custom` 关联：默认源已内置下列目录，零配置即可接入：

```text
docs/agents/<theme>/<topic>.md                  # 公共规则
docs/agents.custom/<theme>/<topic>.md           # 项目定制（与公共规则同 ID）
docs/agents.custom/private/<theme>/<topic>.md   # 私有规则（无公开基线的完整规则）
docs/agents.project/<topic>.md                  # 项目独立规则
docs/agents.project.custom/<topic>.md           # 项目规则定制（target = 项目规则）
```

- 定制源：`{ name: '项目定制', custom: true, glob: 'docs/agents.custom/**/*.md', exclude: ['**/README.md', '**/AGENTS.md', 'docs/agents.custom/private/**'], optional: true }`；`custom: true` 等价于 `custom: { target: '公共规则' }`，其他 target 写 `custom: { target: '项目规则' }`。
- 定制文件与 target 文件相对路径、文档 ID 相同；frontmatter `description` 严格为 `项目差异：` + target 规则 `description`；同一 `(target, ID)` 仅一份；`custom` 与 `inline` 互斥；target 必须是存在、非 custom、非 inline 且有命中条目的 source。

```md
---
name: core-security-custom
description: 项目差异：在修改安全基线、鉴权或密钥存储时使用。
---
```

- 定制源有命中条目时，构建器在 `## 按需索引` 下按 source 名生成强制绑定文本（`「项目定制」↔「公共规则」：同名 ID 必须成对读取…`）；`always` 同名 ID 同时命中基础与定制文档。
- 私有规则 source 不设 `custom`，不要求同 ID 或 `项目差异：` 前缀；默认 `docs/agents.custom/private/**/*.md`。
- 推荐命令：`uilo-agents-md build` 生成；`uilo-agents-md check --only rules` 校验；详细的文件规范、显式 `sources` 配置和错误说明见 `@uilo/cli-agents-md` 文档的「项目定制与接入（rules.custom）」。

## 入口速查

| 场景                 | 入口                                             | 说明                                                                                                                        |
| -------------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| 构建与通用配置       | `@uilo/config`                                   | `defineComponentConfig`、`defineLibraryConfig`、`defineTokensConfig`、`defineVitestConfig`、`componentSelfAlias` 及组合 API |
| 仅配置组合           | `@uilo/config/compose`                           | `defineConfig`、`composeConfig`、`ops`、`customize` 等                                                                      |
| 规则域               | `@uilo/config/rules`                             | `root` / `component` / `functions` / `cli` / `hub` / `shell` / `platform` / `aggregator`                                    |
| 文档配置类型         | `@uilo/config/docs`                              | `DocsConfig`、`DocsPackageConfig`、`DocsSiteConfig`、`defineUiloConfig` 等                                                  |
| 文档站 VitePress     | `@uilo/config/docs-site`                         | `defineDocsSiteConfig`、主题、Markdown 与导航辅助                                                                           |
| ESLint               | `@uilo/config/lint/eslint` / `ui` / `cli`        | 组件库、UI 与 CLI 预设                                                                                                      |
| Stylelint / Prettier | `@uilo/config/lint/stylelint` / `prettier`       | 共享规范                                                                                                                    |
| lint-staged          | `@uilo/config/lint-staged/*`                     | `base` / `component` / `frontend`                                                                                           |
| 测试                 | `@uilo/config/test/node` / `playwright` / `jest` | Node、Playwright 与 Jest 配置辅助                                                                                           |

## 组合与定制

```ts
import { composeConfig, ops, append, remove, replace } from '@uilo/config';

export default composeConfig(lintConfig, {
  ignores: ops(remove('coverage/**'), append('tests/artifacts/**')),
  rules: { 'no-console': 'off' },
  external: replace('vue'),
});
```

- plain object 深合并；数组默认追加，`ops(...)` 按顺序执行数组操作：

| 操作       | 作用                   |
| ---------- | ---------------------- |
| `append`   | 在数组末尾追加值       |
| `prepend`  | 在数组开头追加值       |
| `replace`  | 用新数组替换当前数组   |
| `remove`   | 移除匹配项             |
| `removeBy` | 按字段值移除对象数组项 |
| `filter`   | 按谓词过滤数组项       |
| `map`      | 映射数组项             |
| `unique`   | 去重                   |

- 嵌套函数视为值替换，需要基于原值改写时使用 `customize(fn)`。
- 插件、类实例、RegExp、Date、Map、Set 与循环引用按值原子替换，不做深合并。

## 规则域

| 域           | 适用场景                 |
| ------------ | ------------------------ |
| `root`       | 仓库根级汇总与跨子仓约束 |
| `component`  | 组件库子仓               |
| `functions`  | 函数与 Hooks 子仓        |
| `cli`        | CLI 与工具链子仓         |
| `hub`        | Hub 服务子仓             |
| `shell`      | 桌面壳相关子仓           |
| `platform`   | 平台能力相关子仓         |
| `aggregator` | 聚合仓 / 站点编排        |

具体规则集可先用 `resolveDomain(rel)` 判断路径域，再由 `defineRulesConfig` 扩展；域定义与校验保持一致。

## 文档配置类型

`@uilo/config/docs` 提供文档生成根类型 [`DocsConfig`](#type-DocsConfig)（字段 `package` 与 `site`），可配合 [`defineUiloConfig`](#defineuiloconfig) 使用：

```ts
import { defineUiloConfig } from '@uilo/config/docs';

export default defineUiloConfig({
  docs: {
    package: {
      kind: 'component',
      name: 'UButton',
      slug: 'button',
      input: { source: 'src/**/*.{ts,tsx,vue}' },
    },
    site: {
      siteId: 'kit',
      input: { entries: [{ dir: 'packages/*', group: 'ui' }] },
      output: { root: 'docs' },
    },
  },
});
```

字段含义、默认值与完整结构见：

- [`DocsConfig`](/zh-CN/packages/config#type-DocsConfig)
- [`DocsPackageConfig`](/zh-CN/packages/config#type-DocsPackageConfig)
- [`DocsSiteConfig`](/zh-CN/packages/config#type-DocsSiteConfig)
- [`DocsPackageInput`](/zh-CN/packages/config#type-DocsPackageInput) / [`DocsPackageOutput`](/zh-CN/packages/config#type-DocsPackageOutput)
- [`DocsSiteInput`](/zh-CN/packages/config#type-DocsSiteInput) / [`DocsSiteOutput`](/zh-CN/packages/config#type-DocsSiteOutput)

文档站构建使用 `@uilo/config/docs-site` 的 [`defineDocsSiteConfig`](#definedocssiteconfig)、[`docsSites`](#type-DocsSiteDefinition)、[`siteUrl`](#siteurl)、[`docsMarkdownConfig`](#docsmarkdownconfig)、[`docsLocaleThemeConfig`](#docslocalethemeconfig) 等；文档生成 CLI 由 [`@uilo/cli-press`](/zh-CN/cli/cli-press) 提供。

## 命令

CI 编排命令 `uilo-ci` 由 `@uilo/cli-ci` 提供；规则文档构建命令 `uilo-agents-md` 由 `@uilo/cli-agents-md` 提供。本包只负责配置与类型入口，不再内置这两个 CLI。
