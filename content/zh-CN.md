Uilo 工程配置统一入口：集中提供 Vite/Vitest、ESLint/Stylelint/Prettier、tsconfig、规则域与配置组合能力；`uilo-ci` / `uilo-rules` CLI 已拆分为独立包。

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

`rules` 段支持 `always`、`resident`、`outputs`（`AGENTS.md` / `CLAUDE.md`，省略默认 `['AGENTS.md']`）与可选 `skills` 分组；由 `@uilo/cli-rules` 的 `uilo-rules build` 构建规则文档。

`skills` 是可选附加扩展：每项为 `{ name, glob, exclude? }` 或 glob 字符串简写，一个 glob 独立分组，只生成 Skill 索引而不内联、复制或分发 Skill。`glob` / `exclude` 为仓库根相对模式（禁止绝对路径、`..` 与软链逃逸）。

```json
{
  "rules": {
    "always": [],
    "resident": [],
    "outputs": ["AGENTS.md", "CLAUDE.md"],
    "skills": [
      { "name": "项目 Skill", "glob": "skills/*", "exclude": ["skills/archive/**"] },
      { "name": "Kit Skill", "glob": "packages/kit/skills/*" }
    ]
  }
}
```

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

文档站构建使用 `@uilo/config/docs-site` 的 [`defineDocsSiteConfig`](#definedocssiteconfig)、[`docsSites`](#type-DocsSiteDefinition)、[`siteUrl`](#siteurl)、[`docsMarkdownConfig`](#docsmarkdownconfig)、[`docsLocaleThemeConfig`](#docslocalethemeconfig) 等；文档生成 CLI 由 [`@uilo/cli-docs`](/zh-CN/packages/cli-docs) 提供。

## 命令

CI 编排命令 `uilo-ci` 由 `@uilo/cli-ci` 提供；规则文档构建命令 `uilo-rules` 由 `@uilo/cli-rules` 提供。本包只负责配置与类型入口，不再内置这两个 CLI。
