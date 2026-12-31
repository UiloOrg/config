# 工程配置入口 @uilo/config

[English](https://github.com/UiloOrg/config/blob/main/README.md) | 简体中文

统一提供构建、测试、代码检查、tsconfig、规则域与组合能力等项目配置。

**何时使用**：新增或调整 Uilo 项目的工具链与共享配置时使用。

- 分类：工程配置
- 仓库：[UiloOrg/config](https://github.com/UiloOrg/config)
- 文档：[uiloorg.github.io/cli/zh-CN/packages/config](https://uiloorg.github.io/cli/zh-CN/packages/config)

## 安装

```bash
pnpm add @uilo/config
```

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

- [`DocsConfig`](https://uiloorg.github.io/cli/zh-CN/packages/config#type-DocsConfig)
- [`DocsPackageConfig`](https://uiloorg.github.io/cli/zh-CN/packages/config#type-DocsPackageConfig)
- [`DocsSiteConfig`](https://uiloorg.github.io/cli/zh-CN/packages/config#type-DocsSiteConfig)
- [`DocsPackageInput`](https://uiloorg.github.io/cli/zh-CN/packages/config#type-DocsPackageInput) / [`DocsPackageOutput`](https://uiloorg.github.io/cli/zh-CN/packages/config#type-DocsPackageOutput)
- [`DocsSiteInput`](https://uiloorg.github.io/cli/zh-CN/packages/config#type-DocsSiteInput) / [`DocsSiteOutput`](https://uiloorg.github.io/cli/zh-CN/packages/config#type-DocsSiteOutput)

文档站构建使用 `@uilo/config/docs-site` 的 [`defineDocsSiteConfig`](#definedocssiteconfig)、[`docsSites`](#type-DocsSiteDefinition)、[`siteUrl`](#siteurl)、[`docsMarkdownConfig`](#docsmarkdownconfig)、[`docsLocaleThemeConfig`](#docslocalethemeconfig) 等；文档生成 CLI 由 [`@uilo/cli-press`](https://uiloorg.github.io/cli/zh-CN/cli/cli-press) 提供。

## 命令

CI 编排命令 `uilo-ci` 由 `@uilo/cli-ci` 提供；规则文档构建命令 `uilo-agents-md` 由 `@uilo/cli-agents-md` 提供。本包只负责配置与类型入口，不再内置这两个 CLI。

## API

### 函数

#### `defineConfig`

```ts
defineConfig<T>(config: T): T
```

定义配置的类型辅助函数，原样返回配置。

| 参数     | 类型 | 默认值 | 说明       |
| -------- | ---- | ------ | ---------- |
| `config` | `T`  | —      | 配置对象。 |

**返回值**：`T`

#### `composeConfig`

```ts
composeConfig<T>(base: T, patches: Patch<T>[]): T
```

以 base 为底，按顺序应用所有 patch，返回合并后的新配置。

| 参数      | 类型         | 默认值 | 说明                 |
| --------- | ------------ | ------ | -------------------- |
| `base`    | `T`          | —      | 基础配置。           |
| `patches` | `Patch<T>[]` | —      | 按顺序应用的 patch。 |

**返回值**：`T`

#### `append`

```ts
append<T>(values: T[]): ArrayOp<T>
```

在数组末尾追加值。

| 参数     | 类型  | 默认值 | 说明 |
| -------- | ----- | ------ | ---- |
| `values` | `T[]` | —      | —    |

**返回值**：`ArrayOp<T>`

#### `prepend`

```ts
prepend<T>(values: T[]): ArrayOp<T>
```

在数组开头追加值。

| 参数     | 类型  | 默认值 | 说明 |
| -------- | ----- | ------ | ---- |
| `values` | `T[]` | —      | —    |

**返回值**：`ArrayOp<T>`

#### `replace`

```ts
replace<T>(values: T[]): ArrayOp<T>
```

用给定值完整替换数组。

| 参数     | 类型  | 默认值 | 说明 |
| -------- | ----- | ------ | ---- |
| `values` | `T[]` | —      | —    |

**返回值**：`ArrayOp<T>`

#### `remove`

```ts
remove<T>(values: T[]): ArrayOp<T>
```

移除与给定值相等的数组项。

| 参数     | 类型  | 默认值 | 说明 |
| -------- | ----- | ------ | ---- |
| `values` | `T[]` | —      | —    |

**返回值**：`ArrayOp<T>`

#### `removeBy`

```ts
removeBy<T>(key: keyof T, value: unknown): ArrayOp<T>
```

按对象字段值移除数组项。

| 参数    | 类型      | 默认值 | 说明               |
| ------- | --------- | ------ | ------------------ |
| `key`   | `keyof T` | —      | 用于匹配的字段名。 |
| `value` | `unknown` | —      | 要移除的字段值。   |

**返回值**：`ArrayOp<T>`

#### `filter`

```ts
filter<T>(predicate: (value: T) => boolean): ArrayOp<T>
```

按谓词过滤数组项。

| 参数        | 类型                    | 默认值 | 说明       |
| ----------- | ----------------------- | ------ | ---------- |
| `predicate` | `(value: T) => boolean` | —      | 过滤谓词。 |

**返回值**：`ArrayOp<T>`

#### `map`

```ts
map<T>(transform: (value: T) => T): ArrayOp<T>
```

映射数组项。

| 参数        | 类型              | 默认值 | 说明       |
| ----------- | ----------------- | ------ | ---------- |
| `transform` | `(value: T) => T` | —      | 映射函数。 |

**返回值**：`ArrayOp<T>`

#### `unique`

```ts
unique<T>(): ArrayOp<T>
```

移除数组重复项。

**返回值**：`ArrayOp<T>`

#### `ops`

```ts
ops<T>(operations: ArrayOp<T>[]): ArrayPatch<T>
```

将多个数组操作组合成一个按顺序执行的 patch。

| 参数         | 类型           | 默认值 | 说明                   |
| ------------ | -------------- | ------ | ---------------------- |
| `operations` | `ArrayOp<T>[]` | —      | 按顺序执行的数组操作。 |

**返回值**：`ArrayPatch<T>`

#### `replaceValue`

```ts
replaceValue<T>(value: T): ValuePatch<T>
```

将目标值替换为指定值，不进行深合并。

| 参数    | 类型 | 默认值 | 说明     |
| ------- | ---- | ------ | -------- |
| `value` | `T`  | —      | 替换值。 |

**返回值**：`ValuePatch<T>`

#### `removeKey`

```ts
removeKey<T>(keys: (keyof T | string)[]): ObjectPatch<T>
```

删除对象上的一个或多个 key。

| 参数   | 类型                    | 默认值 | 说明           |
| ------ | ----------------------- | ------ | -------------- |
| `keys` | `(keyof T \| string)[]` | —      | 待删除的 key。 |

**返回值**：`ObjectPatch<T>`

#### `customize`

```ts
customize<T>(recipe: (current: T) => T): Customize<T>
```

基于当前配置值执行自定义改写函数。

| 参数     | 类型                | 默认值 | 说明                         |
| -------- | ------------------- | ------ | ---------------------------- |
| `recipe` | `(current: T) => T` | —      | 接收当前值并返回新值的函数。 |

**返回值**：`Customize<T>`

#### `docsSiteLink`

```ts
docsSiteLink(siteId: DocSiteId, locale?: string): string
```

生成指定站点与语言的文档站根链接。

| 参数      | 类型        | 默认值 | 说明       |
| --------- | ----------- | ------ | ---------- |
| `siteId`  | `DocSiteId` | —      | 站点标识。 |
| `locale?` | `string`    | —      | 目标语言。 |

**返回值**：`string`

#### `docsPagePath`

```ts
docsPagePath(relativePath?: string): string
```

把仓库内 Markdown 相对路径转换为站点页面路径（目录索引保留尾部斜杠）。

| 参数            | 类型     | 默认值 | 说明                       |
| --------------- | -------- | ------ | -------------------------- |
| `relativePath?` | `string` | —      | 仓库内 Markdown 相对路径。 |

**返回值**：`string`

#### `docsPageUrl`

```ts
docsPageUrl(siteId: DocSiteId, relativePath?: string): string
```

生成站点页面的绝对地址（含 locale 前缀与 cleanUrls 路径）。

| 参数            | 类型        | 默认值 | 说明                       |
| --------------- | ----------- | ------ | -------------------------- |
| `siteId`        | `DocSiteId` | —      | 站点标识。                 |
| `relativePath?` | `string`    | —      | 仓库内 Markdown 相对路径。 |

**返回值**：`string`

#### `mergeDocsNav`

```ts
mergeDocsNav(base?: Record<string, DocsNavItem[]>, generated?: Record<string, DocsNavItem[]>): Record<string, DocsNavItem[]>
```

合并基础导航与生成的 `docs.site.output.nav`，按语言追加。

| 参数         | 类型                            | 默认值 | 说明           |
| ------------ | ------------------------------- | ------ | -------------- |
| `base?`      | `Record<string, DocsNavItem[]>` | —      | 基础导航映射。 |
| `generated?` | `Record<string, DocsNavItem[]>` | —      | 生成导航映射。 |

**返回值**：`Record<string, DocsNavItem[]>`

#### `readDocsNav`

```ts
readDocsNav(file: string | URL): Record<string, DocsNavItem[]>
```

读取生成的 `nav.json`；文件缺失或格式非法时返回空对象。

| 参数   | 类型            | 默认值 | 说明             |
| ------ | --------------- | ------ | ---------------- |
| `file` | `string \| URL` | —      | 文件路径或 URL。 |

**返回值**：`Record<string, DocsNavItem[]>`

#### `docsMarkdownConfig`

```ts
docsMarkdownConfig(overrides?: Record<string, unknown>): Record<string, unknown>
```

生成文档站 Markdown 配置。

| 参数         | 类型                      | 默认值 | 说明       |
| ------------ | ------------------------- | ------ | ---------- |
| `overrides?` | `Record<string, unknown>` | —      | 覆盖配置。 |

**返回值**：`Record<string, unknown>`

#### `docsLocaleThemeConfig`

```ts
docsLocaleThemeConfig(locale?: string, overrides?: Record<string, unknown>): Record<string, unknown>
```

生成指定语言的 VitePress 主题配置。

| 参数         | 类型                      | 默认值 | 说明           |
| ------------ | ------------------------- | ------ | -------------- |
| `locale?`    | `string`                  | —      | 目标语言。     |
| `overrides?` | `Record<string, unknown>` | —      | 主题配置覆盖。 |

**返回值**：`Record<string, unknown>`

#### `docsSiteSwitcher`

```ts
docsSiteSwitcher(siteId: DocSiteId, locale: string): DocsNavItem
```

生成站点切换导航项。

| 参数     | 类型        | 默认值 | 说明           |
| -------- | ----------- | ------ | -------------- |
| `siteId` | `DocSiteId` | —      | 当前站点标识。 |
| `locale` | `string`    | —      | 目标语言。     |

**返回值**：`DocsNavItem`

#### `defineDocsSiteConfig`

```ts
defineDocsSiteConfig(options: DocsSiteConfigOptions): DocsSiteConfigResult
```

定义 VitePress 文档站配置。

| 参数      | 类型                    | 默认值 | 说明             |
| --------- | ----------------------- | ------ | ---------------- |
| `options` | `DocsSiteConfigOptions` | —      | 文档站配置选项。 |

**返回值**：`DocsSiteConfigResult`

#### `defineUiloConfig`

```ts
defineUiloConfig<T extends UiloConfig>(config: T): T
```

定义 `uilo.config` 的类型辅助函数，原样返回配置。

| 参数     | 类型 | 默认值 | 说明       |
| -------- | ---- | ------ | ---------- |
| `config` | `T`  | —      | 配置对象。 |

**返回值**：`T`

#### `findUiloConfig`

```ts
findUiloConfig(root: string): string | null
```

在指定目录查找 `uilo.config.*`，不向父目录搜索。

| 参数   | 类型     | 默认值 | 说明       |
| ------ | -------- | ------ | ---------- |
| `root` | `string` | —      | 目标目录。 |

**返回值**：`string | null`

#### `loadUiloConfig`

```ts
loadUiloConfig(root: string, options?: { fresh?: boolean }): LoadedUiloConfig
```

在指定目录查找、加载并校验 `uilo.config.*`，带缓存与兼容警告。

| 参数       | 类型                  | 默认值 | 说明                                   |
| ---------- | --------------------- | ------ | -------------------------------------- |
| `root`     | `string`              | —      | 目标目录。                             |
| `options?` | `{ fresh?: boolean }` | —      | 加载选项；`fresh` 为 true 时忽略缓存。 |

**返回值**：`LoadedUiloConfig`

#### `clearUiloConfigCache`

```ts
clearUiloConfigCache(root?: string): void
```

清除指定目录或全部配置加载缓存。

| 参数    | 类型     | 默认值 | 说明                       |
| ------- | -------- | ------ | -------------------------- |
| `root?` | `string` | —      | 目标目录；省略时清空全部。 |

**返回值**：`void`

#### `validateUiloConfig`

```ts
validateUiloConfig(config: UiloConfig): string[]
```

校验 `uilo.config` 结构，返回错误信息列表。

| 参数     | 类型         | 默认值 | 说明         |
| -------- | ------------ | ------ | ------------ |
| `config` | `UiloConfig` | —      | 待校验配置。 |

**返回值**：`string[]`

#### `getDocsSite`

```ts
getDocsSite(siteId: DocSiteId, overrides?: Partial<DocsSiteDefinition>): DocsSiteDefinition
```

读取站点定义并合并覆盖项。

| 参数         | 类型                          | 默认值 | 说明             |
| ------------ | ----------------------------- | ------ | ---------------- |
| `siteId`     | `DocSiteId`                   | —      | 站点标识。       |
| `overrides?` | `Partial<DocsSiteDefinition>` | —      | 需要覆盖的字段。 |

**返回值**：`DocsSiteDefinition`

#### `siteUrl`

```ts
siteUrl(siteId: DocSiteId, pathName?: string, locale?: string, overrides?: Partial<DocsSiteDefinition>): string
```

生成文档站目标 URL。

| 参数         | 类型                          | 默认值 | 说明               |
| ------------ | ----------------------------- | ------ | ------------------ |
| `siteId`     | `DocSiteId`                   | —      | 站点标识。         |
| `pathName?`  | `string`                      | —      | 站内路径。         |
| `locale?`    | `string`                      | —      | 语言，默认 en-US。 |
| `overrides?` | `Partial<DocsSiteDefinition>` | —      | 站点定义覆盖。     |

**返回值**：`string`

#### `componentSelfAlias`

```ts
componentSelfAlias(): Record<string, string>
```

把组件自身包名指向源码，示例可直接按包名导入而无需先构建。

**返回值**：`Record<string, string>`

#### `defineComponentConfig`

```ts
defineComponentConfig(options?: ComponentConfigOptions): UserConfig
```

基础组件统一的 Vite 库构建与 Vitest 配置。

| 参数       | 类型                     | 默认值 | 说明             |
| ---------- | ------------------------ | ------ | ---------------- |
| `options?` | `ComponentConfigOptions` | —      | 构建与测试选项。 |

**返回值**：`UserConfig`

#### `defineLibraryConfig`

```ts
defineLibraryConfig(options?: LibraryConfigOptions): UserConfig
```

函数与 hooks 的统一测试配置；构建由子仓 tsc 或 Vite 自行选择。

| 参数       | 类型                   | 默认值 | 说明             |
| ---------- | ---------------------- | ------ | ---------------- |
| `options?` | `LibraryConfigOptions` | —      | 构建与测试选项。 |

**返回值**：`UserConfig`

#### `defineTokensConfig`

```ts
defineTokensConfig(options?: TokensConfigOptions): UserConfig
```

tokens 样式库的统一 Vite 构建与测试配置。

| 参数       | 类型                  | 默认值 | 说明             |
| ---------- | --------------------- | ------ | ---------------- |
| `options?` | `TokensConfigOptions` | —      | 构建与测试选项。 |

**返回值**：`UserConfig`

#### `defineVitestConfig`

```ts
defineVitestConfig(options?: VitestConfigOptions): UserConfig
```

独立 Vitest 配置，供保留 vitest.config.ts 的子仓使用。

| 参数       | 类型                  | 默认值 | 说明          |
| ---------- | --------------------- | ------ | ------------- |
| `options?` | `VitestConfigOptions` | —      | Vitest 选项。 |

**返回值**：`UserConfig`

#### `defineRulesConfig`

```ts
defineRulesConfig<T extends RulesConfig>(config: T): T
```

定义规则配置的类型辅助函数。

| 参数     | 类型 | 默认值 | 说明       |
| -------- | ---- | ------ | ---------- |
| `config` | `T`  | —      | 规则配置。 |

**返回值**：`T`

#### `resolveDomain`

```ts
resolveDomain(rel: string): string | null
```

根据相对路径解析所属规则域。

| 参数  | 类型     | 默认值 | 说明       |
| ----- | -------- | ------ | ---------- |
| `rel` | `string` | —      | 相对路径。 |

**返回值**：`string | null`

#### `defineNodeTestConfig`

```ts
defineNodeTestConfig(options?: Record<string, unknown>): Record<string, unknown>
```

生成 Node 测试配置。

| 参数       | 类型                      | 默认值 | 说明             |
| ---------- | ------------------------- | ------ | ---------------- |
| `options?` | `Record<string, unknown>` | —      | 测试配置覆盖项。 |

**返回值**：`Record<string, unknown>`

#### `defineE2EConfig`

```ts
defineE2EConfig(options?: E2EConfigOptions): Record<string, unknown>
```

生成 Playwright E2E 测试配置。

| 参数       | 类型               | 默认值 | 说明           |
| ---------- | ------------------ | ------ | -------------- |
| `options?` | `E2EConfigOptions` | —      | E2E 配置选项。 |

**返回值**：`Record<string, unknown>`

### 变量

| 变量               | 类型                                            | 值  | 说明                                                                                                          |
| ------------------ | ----------------------------------------------- | --- | ------------------------------------------------------------------------------------------------------------- |
| `docsCodeTheme`    | `{ light: 'github-dark'; dark: 'github-dark' }` | —   | 代码高亮主题配置（light / dark）。                                                                            |
| `docsSearchConfig` | `Record<string, unknown>`                       | —   | 默认文档站搜索配置（VitePress local provider）。                                                              |
| `DOC_KINDS`        | `DocKind[]`                                     | —   | 所有文档类型常量。                                                                                            |
| `DOC_SITE_IDS`     | `DocSiteId[]`                                   | —   | 所有合法站点标识常量。                                                                                        |
| `docsSites`        | `Record<DocSiteId, DocsSiteDefinition>`         | —   | 文档站定义表。                                                                                                |
| `root`             | `RulesConfig`                                   | —   | 根域规则集。                                                                                                  |
| `component`        | `RulesConfig`                                   | —   | 组件域规则集。                                                                                                |
| `functions`        | `RulesConfig`                                   | —   | 函数与 hooks 域规则集。                                                                                       |
| `cli`              | `RulesConfig`                                   | —   | CLI 域规则集。                                                                                                |
| `hub`              | `RulesConfig`                                   | —   | Hub 域规则集。                                                                                                |
| `shell`            | `RulesConfig`                                   | —   | 桌面壳域规则集。                                                                                              |
| `platform`         | `RulesConfig`                                   | —   | 平台能力域规则集。                                                                                            |
| `aggregator`       | `RulesConfig`                                   | —   | 聚合仓域规则集。                                                                                              |
| `domains`          | `Record<string, RulesConfig>`                   | —   | 所有域规则集的映射。                                                                                          |
| `defaultRules`     | `RulesConfig`                                   | —   | 普通项目内置默认规则配置（可用于 composeConfig 基线）。                                                       |
| `defaultRulesRepo` | `RulesConfig`                                   | —   | 规则源仓库内置默认规则配置（可用于 composeConfig 基线）。                                                     |
| `base`             | `object`                                        | —   | —                                                                                                             |
| `frontend`         | `object`                                        | —   | —                                                                                                             |
| `pureDisplay`      | `object`                                        | —   | 展示组件纯净性规则段。UI 组件包通过 `@uilo/config/lint/eslint/ui` （base + 本段）接入，避免各包重复维护规则。 |

### 类型定义

#### `RuleDocumentTarget`

规则文档输出目标。

```ts
'AGENTS.md' | 'CLAUDE.md';
```

#### `RuleSource`

文档源配置。

| 字段        | 类型                  | 默认值 | 说明                                                                            |
| ----------- | --------------------- | ------ | ------------------------------------------------------------------------------- |
| `name`      | `string`              | `—`    | 分组名，全局唯一。                                                              |
| `desc?`     | `string`              | `—`    | 可选使用说明。                                                                  |
| `glob`      | `string \| string[]`  | `—`    | 仓库内相对或绝对 glob。                                                         |
| `exclude?`  | `string \| string[]`  | `—`    | 排除 glob。                                                                     |
| `inline?`   | `boolean \| string[]` | `—`    | 是否内联命中文件：`true` 全部内联，`string[]` 为 glob / 路径 / 文档 ID 选择器。 |
| `optional?` | `boolean`             | `—`    | 是否允许缺失。                                                                  |

#### `RulesConfig`

规则域配置：必读选择器、输出目标与文档源。

| 字段                | 类型                   | 默认值 | 说明                                                                                                                       |
| ------------------- | ---------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------- |
| `always`            | `string[]`             | `—`    | 必读选择器：文档 ID 或仓库内路径。                                                                                         |
| `limit?`            | `number`               | `—`    | 规则文档正文预算（UTF-8 字节），省略默认 16384；只统计生成说明、必读门禁与 inline 正文；按需索引不计入但仍随入口占上下文。 |
| `minimalBootstrap?` | `boolean`              | `—`    | 最小引导保护，默认 true。                                                                                                  |
| `outputs?`          | `RuleDocumentTarget[]` | `—`    | 由规则构建器生成的规则文档；省略时默认 `['AGENTS.md']`。                                                                   |
| `sources?`          | `RuleSource[]`         | `—`    | 文档源；省略时使用内置默认源。                                                                                             |

#### `ArrayOp`

单个数组操作指令。

| 字段      | 类型   | 默认值 | 说明                                                   |
| --------- | ------ | ------ | ------------------------------------------------------ |
| `$op`     | `true` | `—`    | 操作标记。                                             |
| `values?` | `T[]`  | `—`    | 操作所携带的值（如 append/prepend/replace 的目标值）。 |

#### `ArrayPatch`

按顺序执行的数组操作序列。

| 字段          | 类型           | 默认值 | 说明                     |
| ------------- | -------------- | ------ | ------------------------ |
| `$arrayPatch` | `true`         | `—`    | 数组 patch 标记。        |
| `operations`  | `ArrayOp<T>[]` | `—`    | 待按顺序执行的数组操作。 |

#### `ValuePatch`

用新值原子替换目标值。

| 字段          | 类型   | 默认值 | 说明             |
| ------------- | ------ | ------ | ---------------- |
| `$valuePatch` | `true` | `—`    | 值 patch 标记。  |
| `value`       | `T`    | `—`    | 替换后的完整值。 |

#### `ObjectPatch`

删除对象上的指定 key。

| 字段           | 类型                    | 默认值 | 说明                |
| -------------- | ----------------------- | ------ | ------------------- |
| `$objectPatch` | `true`                  | `—`    | 对象 patch 标记。   |
| `keys`         | `(keyof T \| string)[]` | `—`    | 待删除的 key 列表。 |

#### `Customize`

基于当前值执行自定义改写。

| 字段         | 类型                | 默认值 | 说明                         |
| ------------ | ------------------- | ------ | ---------------------------- |
| `$customize` | `true`              | `—`    | 自定义改写标记。             |
| `recipe`     | `(current: T) => T` | `—`    | 接收当前值并返回新值的函数。 |

#### `Patch`

可传给 `composeConfig` 的 patch 类型。

```ts
| T
  | Partial<T>
  | ArrayOp<T>
  | ArrayPatch<T>
  | ValuePatch<T>
  | ObjectPatch<T>
  | Customize<T>
  | ((current: T) => T)
```

#### `DocsNavItem`

文档站导航项。

| 字段     | 类型            | 默认值 | 说明           |
| -------- | --------------- | ------ | -------------- |
| `text`   | `string`        | `—`    | 导航显示文本。 |
| `link?`  | `string`        | `—`    | 跳转链接。     |
| `items?` | `DocsNavItem[]` | `—`    | 子级导航项。   |

#### `DocsLocalizedTextMap`

文档站本地化文本。

```ts
Record<string, string>;
```

#### `DocsLocalizedText`

```ts
string | DocsLocalizedTextMap;
```

#### `DocsFooterOptions`

文档站页脚配置。

| 字段         | 类型                | 默认值 | 说明                       |
| ------------ | ------------------- | ------ | -------------------------- |
| `message?`   | `DocsLocalizedText` | `—`    | 页脚说明，支持按语言映射。 |
| `copyright?` | `DocsLocalizedText` | `—`    | 版权信息，支持按语言映射。 |

#### `DocsEditLinkOptions`

文档站编辑链接配置。

| 字段      | 类型                | 默认值 | 说明                       |
| --------- | ------------------- | ------ | -------------------------- |
| `pattern` | `string`            | `—`    | 仓库编辑地址模板。         |
| `text?`   | `DocsLocalizedText` | `—`    | 链接文案，支持按语言映射。 |

#### `DocsShareOptions`

文档站社交分享配置（Open Graph / Twitter Card）。

| 字段           | 类型                | 默认值 | 说明                                                             |
| -------------- | ------------------- | ------ | ---------------------------------------------------------------- |
| `title?`       | `DocsLocalizedText` | `—`    | 分享标题，支持按语言映射；缺省使用页面标题。                     |
| `description?` | `DocsLocalizedText` | `—`    | 分享描述，支持按语言映射；缺省使用页面或站点描述。               |
| `image?`       | `DocsLocalizedText` | `—`    | 分享图：相对站点 base 的路径或完整 http(s) URL，支持按语言映射。 |
| `imageAlt?`    | `DocsLocalizedText` | `—`    | 分享图替代文本，支持按语言映射；缺省使用站点标题与描述。         |
| `imageWidth?`  | `number`            | `—`    | 分享图宽度，默认 1200。                                          |
| `imageHeight?` | `number`            | `—`    | 分享图高度，默认 630。                                           |
| `twitterSite?` | `string`            | `—`    | Twitter/X 账号，如 `@uiloorg`。                                  |

#### `DocsSiteConfigOptions`

文档站 VitePress 配置选项。

| 字段           | 类型                                                                                | 默认值 | 说明                                                                     |
| -------------- | ----------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------ |
| `siteId`       | `DocSiteId`                                                                         | `—`    | 站点标识。                                                               |
| `title`        | `string`                                                                            | `—`    | 站点标题。                                                               |
| `description?` | `DocsLocalizedText`                                                                 | `—`    | 站点描述，支持按语言映射。                                               |
| `nav?`         | `Record<string, DocsNavItem[]>`                                                     | `—`    | 各语言顶部导航。                                                         |
| `sidebar?`     | `Record<string, Record<string, unknown[]>>`                                         | `—`    | 各语言侧栏配置，值按 locale 映射到侧栏键。                               |
| `themeConfig?` | `Record<string, unknown>`                                                           | `—`    | 自定义主题配置覆盖。                                                     |
| `locales?`     | `Record<string, Record<string, unknown>>`                                           | `—`    | 各语言 VitePress locale 覆盖。                                           |
| `editLink?`    | `DocsEditLinkOptions \| false \| null \| ((locale: string) => DocsEditLinkOptions)` | `—`    | 编辑链接配置；false 关闭。                                               |
| `footer?`      | `DocsLocalizedText \| DocsFooterOptions`                                            | `—`    | 页脚配置。                                                               |
| `logo?`        | `Record<string, unknown>`                                                           | `—`    | 站点 logo 配置。                                                         |
| `favicon?`     | `string`                                                                            | `—`    | 相对站点 base 的 favicon 路径。                                          |
| `head?`        | `unknown[]`                                                                         | `—`    | 完整自定义 head 配置；提供后覆盖默认值。                                 |
| `headExtra?`   | `unknown[]`                                                                         | `—`    | 追加到默认 head 的条目。                                                 |
| `markdown?`    | `Record<string, unknown>`                                                           | `—`    | 站点 Markdown 配置覆盖。                                                 |
| `srcExclude?`  | `string[]`                                                                          | `—`    | 追加的源码排除模式。                                                     |
| `share?`       | `boolean \| DocsShareOptions`                                                       | `—`    | 社交分享（Open Graph / Twitter Card）配置；false 关闭，true 使用默认值。 |

#### `DocsSiteConfigResult`

文档站 VitePress 配置结果。

| 字段           | 类型                      | 默认值 | 说明                              |
| -------------- | ------------------------- | ------ | --------------------------------- |
| `lang`         | `string`                  | `—`    | VitePress html lang，固定 en-US。 |
| `title`        | `string`                  | `—`    | 站点标题。                        |
| `description?` | `string`                  | `—`    | 站点描述。                        |
| `base`         | `string`                  | `—`    | 站点 base 路径。                  |
| `cleanUrls`    | `boolean`                 | `—`    | 是否启用 cleanUrls。              |
| `head`         | `unknown[]`               | `—`    | 完整 head 配置。                  |
| `srcExclude`   | `string[]`                | `—`    | 源码排除模式。                    |
| `themeConfig`  | `Record<string, unknown>` | `—`    | 合并后的主题配置。                |
| `locales`      | `Record<string, unknown>` | `—`    | 各语言配置。                      |

#### `DocKind`

文档类型：组件、函数库、CLI 与指南。

```ts
'component' | 'library' | 'cli' | 'guide';
```

#### `DocSiteId`

文档站标识：聚合根站与各域子站。

```ts
'root' | 'kit' | 'cli' | 'runtime' | 'platform';
```

#### `LocalizedText`

本地化文案：单语言字符串或 `{ 'zh-CN': string; 'en-US'?: string }`。

```ts
string | { 'zh-CN': string; 'en-US'?: string }
```

#### `PathPattern`

文件路径、目录或 glob 路径（可为多个 pattern，`!` 开头表示排除）。

```ts
string | string[]
```

#### `LocalizedPathMap`

多语言路径配置：路径/glob 或按语言分别配置的对象。

```ts
Record<string, PathPattern>;
```

#### `LocalizedPaths`

```ts
PathPattern | LocalizedPathMap;
```

#### `LocalizedOutputMap`

输出路径配置：单个字符串（可含 `{locale}`）或按语言配置的文件路径。

```ts
Record<string, string>;
```

#### `LocalizedOutputPaths`

```ts
string | LocalizedOutputMap;
```

#### `DocsPackageInput`

包级文档输入角色配置；各字段互不混用，未配置时使用默认路径。

| 字段           | 类型                                           | 默认值 | 说明                                                                                              |
| -------------- | ---------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------- |
| `root?`        | `string`                                       | `—`    | 其它输入路径的基准目录，默认包目录。                                                              |
| `packageJson?` | `PathPattern`                                  | `—`    | package.json 文件路径或 glob，需唯一匹配；默认 package.json。                                     |
| `meta?`        | `PathPattern`                                  | `—`    | 元数据文件（.ts / .json）路径或 glob，需唯一匹配；默认回退 src/meta.ts、meta.json、package.json。 |
| `entry?`       | `PathPattern`                                  | `—`    | API 或 CLI 入口文件路径或 glob，需唯一匹配；默认从 exports / bin / src/index.* 推导。             |
| `cli?`         | `PathPattern`                                  | `—`    | CLI 入口路径或 glob，可多个；多个入口合并命令并检查重名；默认回退 entry / bin。                   |
| `source?`      | `PathPattern`                                  | `—`    | API / 组件 / TSDoc 源码路径或 glob；默认读取 src/** 下的源码文件。                                |
| `types?`       | `PathPattern`                                  | `—`    | 类型声明路径或 glob，优先级高于 source；默认可选且自动从源码识别。                                |
| `examples?`    | `LocalizedPaths`                               | `—`    | 示例源码；支持 locale 后缀约定或按语言分别配置；默认 examples/*.vue。                             |
| `gallery?`     | `LocalizedPaths`                               | `—`    | 概览画廊示例，按语言配置单个 Vue 文件；默认 gallery/GalleryDemo*.vue。                            |
| `content?`     | `LocalizedPaths`                               | `—`    | 文档正文；多文件按匹配顺序拼接，首段作为描述；默认 content/{locale}.md。                          |
| `i18n?`        | `LocalizedPaths`                               | `—`    | 组件 / 库 i18n JSON；多文件按顺序合并，允许暂时缺少某语言文件；默认 src/i18n/{locale}.json。      |
| `cliLocales?`  | `LocalizedPaths`                               | `—`    | CLI 文案 JSON；多文件按顺序合并，允许暂时缺少某语言文件；默认 locales/{locale}.json。             |
| `templates?`   | `{ readme?: PathPattern; page?: PathPattern }` | `—`    | README 与非组件页面的 EJS 模板路径；默认不启用模板。                                              |

#### `DocsPackageOutput`

包级 README 输出配置。

| 字段      | 类型                   | 默认值 | 说明                                                                                                                 |
| --------- | ---------------------- | ------ | -------------------------------------------------------------------------------------------------------------------- |
| `root?`   | `string`               | `—`    | 所有相对输出路径的基准目录，默认包目录。                                                                             |
| `readme?` | `LocalizedOutputPaths` | `—`    | 按语言配置 README 路径（字符串需含 {locale}）或 `{ 'zh-CN': ..., 'en-US': ... }`；默认 README.md / README.zh-CN.md。 |

#### `ReadmeBanner`

README 顶部横幅图片配置。

| 字段     | 类型     | 默认值 | 说明                   |
| -------- | -------- | ------ | ---------------------- |
| `light?` | `string` | `—`    | 浅色模式图片 URL。     |
| `dark?`  | `string` | `—`    | 深色模式图片 URL。     |
| `alt?`   | `string` | `—`    | 图片替代文本。         |
| `width?` | `number` | `—`    | 横幅显示宽度（像素）。 |

#### `CliArgDoc`

静态声明的 CLI 位置参数文档。

| 字段          | 类型            | 默认值 | 说明                 |
| ------------- | --------------- | ------ | -------------------- |
| `name`        | `string`        | `—`    | 参数名。             |
| `required?`   | `boolean`       | `—`    | 是否必填。           |
| `variadic?`   | `boolean`       | `—`    | 是否可变参数。       |
| `description` | `LocalizedText` | `—`    | 参数说明（本地化）。 |

#### `CliOptionDoc`

静态声明的 CLI 选项文档。

| 字段          | 类型                                | 默认值 | 说明                      |
| ------------- | ----------------------------------- | ------ | ------------------------- |
| `name`        | `string`                            | `—`    | 选项名（如 `--only`）。   |
| `alias?`      | `string`                            | `—`    | 短选项别名（如 `-o`）。   |
| `type?`       | `'string' \| 'boolean' \| 'number'` | `—`    | 值类型，缺省视为 string。 |
| `default?`    | `string`                            | `—`    | 默认值文本。              |
| `required?`   | `boolean`                           | `—`    | 是否必填。                |
| `description` | `LocalizedText`                     | `—`    | 选项说明（本地化）。      |

#### `CliExampleDoc`

静态声明的 CLI 示例文档。

| 字段    | 类型            | 默认值 | 说明                         |
| ------- | --------------- | ------ | ---------------------------- |
| `key`   | `string`        | `—`    | 示例标识（用于排序与关联）。 |
| `title` | `LocalizedText` | `—`    | 示例标题（本地化）。         |
| `code`  | `string`        | `—`    | 示例命令或代码。             |
| `lang?` | `string`        | `—`    | 代码块语言，默认 sh。        |

#### `CliCommandDoc`

静态声明的 CLI 命令文档。

| 字段        | 类型              | 默认值 | 说明                                   |
| ----------- | ----------------- | ------ | -------------------------------------- |
| `name`      | `string`          | `—`    | 命令名。                               |
| `aliases?`  | `string[]`        | `—`    | 命令别名列表。                         |
| `summary`   | `LocalizedText`   | `—`    | 命令简述（本地化）。                   |
| `usage?`    | `string`          | `—`    | 用法字符串，默认 `uilo-press <name>`。 |
| `args?`     | `CliArgDoc[]`     | `—`    | 位置参数列表。                         |
| `options?`  | `CliOptionDoc[]`  | `—`    | 选项列表。                             |
| `examples?` | `CliExampleDoc[]` | `—`    | 示例列表。                             |

#### `DocsPackageConfig`

单个包的文档配置。

| 字段             | 类型                         | 默认值 | 说明                                                                   |
| ---------------- | ---------------------------- | ------ | ---------------------------------------------------------------------- |
| `title?`         | `LocalizedText`              | `—`    | 国际化展示名称。                                                       |
| `summary?`       | `LocalizedText`              | `—`    | 功能简述。                                                             |
| `whenToUse?`     | `LocalizedText`              | `—`    | 何时使用。                                                             |
| `kind`           | `DocKind`                    | `—`    | 文档类型。                                                             |
| `name?`          | `string`                     | `—`    | 展示名称，默认取 package.json 的 name。                                |
| `slug?`          | `string`                     | `—`    | URL slug，默认取包名去掉作用域前缀。                                   |
| `siteId?`        | `Exclude<DocSiteId, 'root'>` | `—`    | 归属站点，用于生成 README 中的文档链接。                               |
| `sitePath?`      | `string`                     | `—`    | 站点内路径；配置后覆盖默认 `components/<slug>` 等推导。                |
| `category?`      | `LocalizedText`              | `—`    | 分类标签（本地化），用于分组与导航。                                   |
| `repository?`    | `string`                     | `—`    | 真实仓库链接；省略时取 package.json repository 或 git remote。         |
| `input?`         | `DocsPackageInput`           | `—`    | 文档输入：按角色拆分的配置。                                           |
| `output?`        | `DocsPackageOutput`          | `—`    | README 输出：按角色拆分的配置。                                        |
| `examplesOrder?` | `string[]`                   | `—`    | 示例排序列表，按 key 显式排列。                                        |
| `flushExamples?` | `boolean`                    | `—`    | 是否将生成的示例代码块标记为 flush。                                   |
| `readmeBanner?`  | `ReadmeBanner \| string`     | `—`    | README 顶部横幅图片配置，可传图片路径字符串或对象。                    |
| `readmeApi?`     | `'inline' \| 'collapsible'`  | `—`    | README 中 API 参考展示方式，默认 inline；collapsible 用 details 折叠。 |
| `commands?`      | `CliCommandDoc[]`            | `—`    | 静态声明的 CLI 命令文档（无需解析源码时使用）。                        |

#### `DocsSiteEntrySource`

站点输入条目来源。

| 字段      | 类型          | 默认值 | 说明                                                    |
| --------- | ------------- | ------ | ------------------------------------------------------- |
| `dir`     | `PathPattern` | `—`    | 包目录路径或 glob（例如 `packages/*`、`modules/foo`）。 |
| `group`   | `string`      | `—`    | 站点分组 / 分类 key。                                   |
| `ignore?` | `PathPattern` | `—`    | 该条目排除的路径或 glob。                               |

#### `DocsSiteInput`

站点输入配置：显式条目来源与基准目录。

| 字段      | 类型                    | 默认值 | 说明                                                   |
| --------- | ----------------------- | ------ | ------------------------------------------------------ |
| `root?`   | `string`                | `—`    | 条目路径基准目录，默认站点根目录。                     |
| `entries` | `DocsSiteEntrySource[]` | `—`    | 显式条目来源；仅加载匹配到的包目录，不假设子目录层级。 |

#### `DocsSiteOutput`

站点输出配置：页面与各类产物分开配置。

| 字段        | 类型     | 默认值 | 说明                                                                  |
| ----------- | -------- | ------ | --------------------------------------------------------------------- |
| `root?`     | `string` | `—`    | 输出根目录，默认 ../docs。                                            |
| `pages?`    | `string` | `—`    | 生成页面目录，默认 {root}。                                           |
| `sidebar?`  | `string` | `—`    | sidebar 输出文件，默认 {root}/.vitepress/sidebar.json。               |
| `nav?`      | `string` | `—`    | 插件 addNav 收集到的导航栏输出文件，默认 {root}/.vitepress/nav.json。 |
| `manifest?` | `string` | `—`    | manifest 输出文件，默认 {root}/.uilo-docs/manifest.json。             |
| `missing?`  | `string` | `—`    | i18n 缺失报告，默认 {root}/i18n-missing.json。                        |
| `llms?`     | `string` | `—`    | LLM 索引输出文件，默认 {root}/public/llms.txt。                       |
| `llmsFull?` | `string` | `—`    | LLM 全文输出文件，默认 {root}/public/llms-full.txt。                  |

#### `DocsPluginLike`

站点插件最小描述；插件对象必须包含唯一 name。

| 字段     | 类型     | 默认值 | 说明                       |
| -------- | -------- | ------ | -------------------------- |
| `name`   | `string` | `—`    | 插件名称。                 |
| `order?` | `number` | `—`    | 执行顺序，数值越小越靠前。 |

#### `DocsSiteOverviewConfig`

站点总览页配置。

| 字段     | 类型                  | 默认值 | 说明                                        |
| -------- | --------------------- | ------ | ------------------------------------------- |
| `style?` | `'list' \| 'gallery'` | `—`    | 总览样式，list 为列表，gallery 为组件画廊。 |
| `path?`  | `string`              | `—`    | 站点内访问路径，默认 docs。                 |
| `title?` | `LocalizedText`       | `—`    | 总览页面标题（本地化）。                    |
| `label?` | `LocalizedText`       | `—`    | 导航标签（本地化）。                        |
| `intro?` | `LocalizedText`       | `—`    | 导语（本地化）。                            |

#### `DocsThemePageCode`

站点主题页代码块配置。

| 字段   | 类型     | 默认值 | 说明         |
| ------ | -------- | ------ | ------------ |
| `lang` | `string` | `—`    | 代码块语言。 |
| `text` | `string` | `—`    | 代码块内容。 |

#### `DocsThemePageSection`

站点主题页章节配置。

| 字段    | 类型                  | 默认值 | 说明                   |
| ------- | --------------------- | ------ | ---------------------- |
| `title` | `string`              | `—`    | 章节标题。             |
| `body`  | `string`              | `—`    | 章节正文（Markdown）。 |
| `code?` | `DocsThemePageCode[]` | `—`    | 章节附带的代码块。     |
| `note?` | `string`              | `—`    | 章节底部提示。         |

#### `DocsThemePage`

站点主题页配置。

| 字段       | 类型                     | 默认值 | 说明       |
| ---------- | ------------------------ | ------ | ---------- |
| `title`    | `string`                 | `—`    | 页面标题。 |
| `lead`     | `string`                 | `—`    | 页面导语。 |
| `overview` | `string`                 | `—`    | 概览说明。 |
| `sections` | `DocsThemePageSection[]` | `—`    | 章节列表。 |

#### `DocsSiteAreaConfig`

站点一级分区配置。

| 字段              | 类型                            | 默认值 | 说明                             |
| ----------------- | ------------------------------- | ------ | -------------------------------- |
| `id`              | `string`                        | `—`    | 分区唯一标识。                   |
| `path`            | `string`                        | `—`    | 站点内分区路径（可包含子目录）。 |
| `title`           | `LocalizedText`                 | `—`    | 分区标题（本地化）。             |
| `label?`          | `LocalizedText`                 | `—`    | 导航标签（本地化）。             |
| `intro?`          | `LocalizedText`                 | `—`    | 分区导语（本地化）。             |
| `kinds?`          | `DocKind[]`                     | `—`    | 进入该分区的文档类型列表。       |
| `slugs?`          | `string[]`                      | `—`    | 进入该分区的 slug 列表。         |
| `groupOverrides?` | `Record<string, LocalizedText>` | `—`    | 覆盖分区内分组标签（本地化）。   |

#### `DocsSiteNavItem`

站点导航项（按语言组织后合并进 output.nav）。

| 字段     | 类型                | 默认值 | 说明       |
| -------- | ------------------- | ------ | ---------- |
| `text`   | `string`            | `—`    | 显示文本。 |
| `link?`  | `string`            | `—`    | 链接地址。 |
| `items?` | `DocsSiteNavItem[]` | `—`    | 子导航项。 |

#### `DocsSiteLlmsLink`

站点 LLM / Agent 资源入口链接。

| 字段           | 类型            | 默认值 | 说明                                                 |
| -------------- | --------------- | ------ | ---------------------------------------------------- |
| `title`        | `LocalizedText` | `—`    | 链接标题（本地化）。                                 |
| `url`          | `string`        | `—`    | 站内逻辑路径（按语言与站点拼成绝对 URL）或绝对 URL。 |
| `description?` | `LocalizedText` | `—`    | 链接说明（本地化），可选。                           |

#### `DocsSiteLlmsSection`

站点 LLM / Agent 资源入口分组。

| 字段    | 类型                 | 默认值 | 说明                 |
| ------- | -------------------- | ------ | -------------------- |
| `title` | `LocalizedText`      | `—`    | 分组标题（本地化）。 |
| `links` | `DocsSiteLlmsLink[]` | `—`    | 分组下的链接列表。   |

#### `DocsSiteLlmsConfig`

站点级 LLM / Agent 入口配置。

| 字段        | 类型                    | 默认值 | 说明                                                |
| ----------- | ----------------------- | ------ | --------------------------------------------------- |
| `sections?` | `DocsSiteLlmsSection[]` | `—`    | 写入 `llms.txt` 与 `llms-full.txt` 顶部的资源分组。 |

#### `DocsSiteConfig`

聚合站点配置：输入条目来源、产物路径与站点导航扩展。

| 字段           | 类型                                                                | 默认值 | 说明                                                                        |
| -------------- | ------------------------------------------------------------------- | ------ | --------------------------------------------------------------------------- |
| `readmes?`     | `boolean`                                                           | `—`    | 生成文档时同时为各条目写入 README。                                         |
| `siteId`       | `DocSiteId`                                                         | `—`    | 站点标识。                                                                  |
| `title?`       | `LocalizedText`                                                     | `—`    | 站点标题（本地化）。                                                        |
| `description?` | `LocalizedText`                                                     | `—`    | 站点描述（本地化）。                                                        |
| `input?`       | `DocsSiteInput`                                                     | `—`    | 站点输入条目与路径基准。                                                    |
| `output?`      | `DocsSiteOutput`                                                    | `—`    | 生成内容输出路径。                                                          |
| `ignore?`      | `PathPattern`                                                       | `—`    | 生成时忽略的路径或 glob（单个或数组）。                                     |
| `components?`  | `'local' \| 'theme'`                                                | `—`    | 文档方法：local 使用本地组件，theme 由 docs-theme 提供。                    |
| `routes?`      | `Partial<Record<DocKind, string>>`                                  | `—`    | 文档类型到站点路由的映射，默认 components/packages/cli/guide。              |
| `categories?`  | `Record<string, { label: Record<string, string>; order?: number }>` | `—`    | 分类 key 到本地化标签与排序的对象。                                         |
| `overview?`    | `DocsSiteOverviewConfig`                                            | `—`    | 站点总览页配置。                                                            |
| `areas?`       | `DocsSiteAreaConfig[]`                                              | `—`    | 一级分区配置列表。                                                          |
| `themePage?`   | `Record<string, DocsThemePage>`                                     | `—`    | 站点主题页（按语言 key，例如 zh-CN / en-US）。                              |
| `templates?`   | `{ overview?: string; theme?: string }`                             | `—`    | 站点级模板扩展：overview / theme 覆盖总览页与主题页（由核心生成器消费）。   |
| `plugins?`     | `DocsPluginLike[]`                                                  | `—`    | 站点插件列表。                                                              |
| `nav?`         | `Record<string, DocsSiteNavItem[]>`                                 | `—`    | 站点导航扩展，按语言追加到 `docs.site.output.nav`。                         |
| `sidebar?`     | `Record<string, unknown>`                                           | `—`    | 站点侧栏扩展，递归合并进 `docs.site.output.sidebar`（数组追加、对象合并）。 |
| `llms?`        | `DocsSiteLlmsConfig`                                                | `—`    | 站点级 LLM / Agent 资源入口，写入 llms 索引与全文顶部。                     |

#### `RulesConfigLike`

兼容的规则配置结构。

| 字段                | 类型                   | 默认值 | 说明                                                                                                                                                      |
| ------------------- | ---------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `always`            | `string[]`             | `—`    | 必读选择器：文档 ID 或仓库内路径。                                                                                                                        |
| `limit?`            | `number`               | `—`    | 规则文档正文预算（UTF-8 字节），省略默认 16384；只统计生成说明、必读门禁与 inline 正文；按需索引不计入但仍随入口占上下文。                                |
| `minimalBootstrap?` | `boolean`              | `—`    | 最小引导保护，默认 true：构建前为 Git 跟踪的最小引导输出设置 skip-worktree 并启用最小引导提交保护；false 时关闭自动设置、清除已有标记并同步关闭提交保护。 |
| `outputs?`          | `RuleDocumentTarget[]` | `—`    | 由规则构建器生成的规则文档；省略时默认 `['AGENTS.md']`。                                                                                                  |
| `sources?`          | `RuleSource[]`         | `—`    | 文档源；省略时使用内置默认源。                                                                                                                            |

#### `CliI18nConfig`

CLI 文案语言与目录配置。

| 字段       | 类型       | 默认值 | 说明                     |
| ---------- | ---------- | ------ | ------------------------ |
| `source?`  | `string`   | `—`    | 源语言，默认 zh-CN。     |
| `default?` | `string`   | `—`    | 默认语言，默认 en-US。   |
| `locales?` | `string[]` | `—`    | 支持的语言列表。         |
| `dir?`     | `string`   | `—`    | 文案目录，默认 locales。 |

#### `UiloCliConfig`

`uilo.config` 的 CLI 配置段。

| 字段    | 类型            | 默认值 | 说明                 |
| ------- | --------------- | ------ | -------------------- |
| `i18n?` | `CliI18nConfig` | `—`    | CLI 消息本地化配置。 |

#### `DocsConfig`

文档生成根配置：包级与聚合站点配置的统一入口。

| 字段       | 类型                | 默认值 | 说明                                     |
| ---------- | ------------------- | ------ | ---------------------------------------- |
| `package?` | `DocsPackageConfig` | `—`    | 当前包的文档类型、输入输出与站点归属。   |
| `site?`    | `DocsSiteConfig`    | `—`    | 聚合站点的条目来源、输出路径与站点配置。 |

#### `UiloConfig`

`uilo.config.*` 根配置。

| 字段       | 类型                      | 默认值 | 说明               |
| ---------- | ------------------------- | ------ | ------------------ |
| `rules?`   | `RulesConfigLike`         | `—`    | 工程规则配置。     |
| `cli?`     | `UiloCliConfig`           | `—`    | CLI 相关配置。     |
| `docs?`    | `DocsConfig`              | `—`    | 文档生成配置。     |
| `release?` | `Record<string, unknown>` | `—`    | 发布流程扩展配置。 |

#### `DocsSiteDefinition`

文档站定义：标识、文案、来源与 base 路径。

| 字段      | 类型                     | 默认值 | 说明                                                           |
| --------- | ------------------------ | ------ | -------------------------------------------------------------- |
| `id`      | `DocSiteId`              | `—`    | 站点标识。                                                     |
| `label`   | `Record<string, string>` | `—`    | 各语言站点名称。                                               |
| `origin`  | `string`                 | `—`    | 站点源地址（协议 + 主机）。                                    |
| `base`    | `string`                 | `—`    | 站点部署 base 路径。                                           |
| `listed?` | `boolean`                | `—`    | 是否展示在生态系统站点切换器中；未完成或未开源站点设为 false。 |

#### `LoadedUiloConfig`

配置加载结果。

| 字段       | 类型             | 默认值 | 说明                                  |
| ---------- | ---------------- | ------ | ------------------------------------- |
| `config`   | `UiloConfig`     | `—`    | 解析后的配置对象。                    |
| `file`     | `string \| null` | `—`    | 命中的配置文件路径，未找到时为 null。 |
| `error`    | `string \| null` | `—`    | 加载错误信息。                        |
| `warnings` | `string[]`       | `—`    | 配置告警。                            |

#### `TestConfig`

自定义 Vitest 配置对象（透传 Vite / Vitest 字段）。

```ts
Record<string, unknown>;
```

#### `BaseConfigOptions`

构建与测试配置通用选项。

| 字段             | 类型                                                 | 默认值 | 说明                                                             |
| ---------------- | ---------------------------------------------------- | ------ | ---------------------------------------------------------------- |
| `entry?`         | `string`                                             | `—`    | 库入口，默认当前工作目录下的 src/index.ts。                      |
| `external?`      | `string[]`                                           | `—`    | 额外外部化依赖；基础依赖、运行时依赖与自动注入的依赖会自动合并。 |
| `testInclude?`   | `string[]`                                           | `—`    | 测试匹配，默认 tests/**\/*.test.ts。                             |
| `injectImports?` | `string[]`                                           | `—`    | 入口自动注入的副作用导入；默认由具体配置决定。                   |
| `vite?`          | `UserConfig \| ((config: UserConfig) => UserConfig)` | `—`    | 自定义 Vite 配置；对象会与基础配置合并，函数接收基础配置。       |
| `test?`          | `TestConfig \| ((config: TestConfig) => TestConfig)` | `—`    | 自定义 Vitest 配置；对象会与基础配置合并，函数接收基础配置。     |

#### `ComponentConfigOptions`

组件库构建与测试选项。

```ts
BaseConfigOptions;
```

#### `LibraryConfigOptions`

函数库构建与测试选项。

```ts
BaseConfigOptions;
```

#### `TokensConfigOptions`

tokens 样式库构建与测试选项。

```ts
BaseConfigOptions;
```

#### `VitestConfigOptions`

独立 Vitest 配置选项。

| 字段            | 类型                                                 | 默认值 | 说明                                                         |
| --------------- | ---------------------------------------------------- | ------ | ------------------------------------------------------------ |
| `testInclude?`  | `string[]`                                           | `—`    | 测试匹配，默认 tests/**\/*.test.ts。                         |
| `test?`         | `TestConfig \| ((config: TestConfig) => TestConfig)` | `—`    | 自定义 Vitest 配置；对象会与基础配置合并，函数接收基础配置。 |
| `optimizeDeps?` | `UserConfig['optimizeDeps']`                         | `—`    | 额外预构建依赖，会与默认值合并。                             |
| `plugins?`      | `PluginOption[]`                                     | `—`    | 额外插件，追加在默认 Vue 插件之后。                          |
| `vite?`         | `UserConfig \| ((config: UserConfig) => UserConfig)` | `—`    | 自定义 Vite 配置；对象会与基础配置合并，函数接收基础配置。   |

#### `E2EConfigOptions`

| 字段                | 类型     | 默认值 | 说明                                     |
| ------------------- | -------- | ------ | ---------------------------------------- |
| `port?`             | `number` | `—`    | 预览服务端口。                           |
| `webServerTimeout?` | `number` | `—`    | 启动测试构建与预览服务的超时时间（秒）。 |
