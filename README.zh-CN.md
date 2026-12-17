# 工程配置入口 @uilo/config

[English](https://github.com/UiloOrg/config/blob/main/README.md) | 简体中文

> 自动生成，请修改包内 `content/zh-CN.md` 后运行 `pnpm docs:gen`。

统一提供构建、测试、代码检查、tsconfig、规则域与组合能力等项目配置。

**何时使用**：新增或调整 Uilo 项目的工具链与共享配置时使用。

- 分类：工程配置
- 起始版本：0.2.14
- 仓库：[UiloOrg/config](https://github.com/UiloOrg/config)
- 文档：[uiloorg.github.io/cli/zh-CN/packages/config](https://uiloorg.github.io/cli/zh-CN/packages/config)

## 安装

```bash
pnpm add @uilo/config
```

## 使用

```ts
// vite.config.ts
import { defineComponentConfig } from '@uilo/config';

export default defineComponentConfig();
```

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

```js
// uilo.config.ts
import { component } from '@uilo/config/rules';

export default { rules: component };
```

```json
// tsconfig.json
{ "extends": "@uilo/config/tsconfig" }
```

```json
// package.json
{ "prettier": "@uilo/config/prettier" }
```

## 组合与定制

```ts
import { composeConfig, ops, append, remove, replace } from '@uilo/config';

export default composeConfig(lintConfig, {
  ignores: ops(remove('coverage/**'), append('tests/artifacts/**')),
  rules: { 'no-console': 'off' },
  external: replace('vue'),
});
```

- plain object 深合并；数组默认追加，`ops(...)` 按顺序执行 `append` / `prepend` / `replace` / `remove` / `filter` / `map` / `unique`。
- 嵌套函数视为值替换，改写用 `customize(fn)`。
- 插件、类实例、RegExp、Date、Map、Set、循环引用原子替换，不深合并。

## 域

`root`、`component`、`functions`、`cli`、`hub`、`shell`、`platform`、`aggregator`。

## 命令

CI 编排命令 `uilo-ci` 由 `@uilo/cli-ci` 提供；规则校验命令 `uilo-rules` 由 `@uilo/cli-rules` 提供。

## API

### 函数

#### `defineConfig`

```ts
defineConfig<T>(config: T): T
```

| 参数     | 类型 | 默认值 | 说明 |
| -------- | ---- | ------ | ---- |
| `config` | `T`  | —      | —    |

**返回值**：`T`

#### `composeConfig`

```ts
composeConfig<T>(base: T, patches: Patch<T>[]): T
```

| 参数      | 类型         | 默认值 | 说明 |
| --------- | ------------ | ------ | ---- |
| `base`    | `T`          | —      | —    |
| `patches` | `Patch<T>[]` | —      | —    |

**返回值**：`T`

#### `append`

```ts
append<T>(values: T[]): ArrayOp<T>
```

| 参数     | 类型  | 默认值 | 说明 |
| -------- | ----- | ------ | ---- |
| `values` | `T[]` | —      | —    |

**返回值**：`ArrayOp<T>`

#### `prepend`

```ts
prepend<T>(values: T[]): ArrayOp<T>
```

| 参数     | 类型  | 默认值 | 说明 |
| -------- | ----- | ------ | ---- |
| `values` | `T[]` | —      | —    |

**返回值**：`ArrayOp<T>`

#### `replace`

```ts
replace<T>(values: T[]): ArrayOp<T>
```

| 参数     | 类型  | 默认值 | 说明 |
| -------- | ----- | ------ | ---- |
| `values` | `T[]` | —      | —    |

**返回值**：`ArrayOp<T>`

#### `remove`

```ts
remove<T>(values: T[]): ArrayOp<T>
```

| 参数     | 类型  | 默认值 | 说明 |
| -------- | ----- | ------ | ---- |
| `values` | `T[]` | —      | —    |

**返回值**：`ArrayOp<T>`

#### `removeBy`

```ts
removeBy<T>(key: keyof T, value: unknown): ArrayOp<T>
```

| 参数    | 类型      | 默认值 | 说明 |
| ------- | --------- | ------ | ---- |
| `key`   | `keyof T` | —      | —    |
| `value` | `unknown` | —      | —    |

**返回值**：`ArrayOp<T>`

#### `filter`

```ts
filter<T>(predicate: (value: T) => boolean): ArrayOp<T>
```

| 参数        | 类型                    | 默认值 | 说明 |
| ----------- | ----------------------- | ------ | ---- |
| `predicate` | `(value: T) => boolean` | —      | —    |

**返回值**：`ArrayOp<T>`

#### `map`

```ts
map<T>(transform: (value: T) => T): ArrayOp<T>
```

| 参数        | 类型              | 默认值 | 说明 |
| ----------- | ----------------- | ------ | ---- |
| `transform` | `(value: T) => T` | —      | —    |

**返回值**：`ArrayOp<T>`

#### `unique`

```ts
unique<T>(): ArrayOp<T>
```

**返回值**：`ArrayOp<T>`

#### `ops`

```ts
ops<T>(operations: ArrayOp<T>[]): ArrayPatch<T>
```

| 参数         | 类型           | 默认值 | 说明 |
| ------------ | -------------- | ------ | ---- |
| `operations` | `ArrayOp<T>[]` | —      | —    |

**返回值**：`ArrayPatch<T>`

#### `replaceValue`

```ts
replaceValue<T>(value: T): ValuePatch<T>
```

| 参数    | 类型 | 默认值 | 说明 |
| ------- | ---- | ------ | ---- |
| `value` | `T`  | —      | —    |

**返回值**：`ValuePatch<T>`

#### `removeKey`

```ts
removeKey<T>(keys: (keyof T | string)[]): ObjectPatch<T>
```

| 参数   | 类型                    | 默认值 | 说明 |
| ------ | ----------------------- | ------ | ---- |
| `keys` | `(keyof T \| string)[]` | —      | —    |

**返回值**：`ObjectPatch<T>`

#### `customize`

```ts
customize<T>(recipe: (current: T) => T): Customize<T>
```

| 参数     | 类型                | 默认值 | 说明 |
| -------- | ------------------- | ------ | ---- |
| `recipe` | `(current: T) => T` | —      | —    |

**返回值**：`Customize<T>`

#### `docsSiteLink`

```ts
docsSiteLink(siteId: DocSiteId, locale?: string): string
```

| 参数      | 类型        | 默认值 | 说明 |
| --------- | ----------- | ------ | ---- |
| `siteId`  | `DocSiteId` | —      | —    |
| `locale?` | `string`    | —      | —    |

**返回值**：`string`

#### `docsMarkdownConfig`

```ts
docsMarkdownConfig(overrides?: Record<string, unknown>): Record<string, unknown>
```

| 参数         | 类型                      | 默认值 | 说明 |
| ------------ | ------------------------- | ------ | ---- |
| `overrides?` | `Record<string, unknown>` | —      | —    |

**返回值**：`Record<string, unknown>`

#### `docsLocaleThemeConfig`

```ts
docsLocaleThemeConfig(locale?: string, overrides?: Record<string, unknown>): Record<string, unknown>
```

| 参数         | 类型                      | 默认值 | 说明 |
| ------------ | ------------------------- | ------ | ---- |
| `locale?`    | `string`                  | —      | —    |
| `overrides?` | `Record<string, unknown>` | —      | —    |

**返回值**：`Record<string, unknown>`

#### `docsSiteSwitcher`

```ts
docsSiteSwitcher(siteId: DocSiteId, locale: string): DocsNavItem
```

| 参数     | 类型        | 默认值 | 说明 |
| -------- | ----------- | ------ | ---- |
| `siteId` | `DocSiteId` | —      | —    |
| `locale` | `string`    | —      | —    |

**返回值**：`DocsNavItem`

#### `defineDocsSiteConfig`

```ts
defineDocsSiteConfig(options: DocsSiteConfigOptions): DocsSiteConfigResult
```

| 参数      | 类型                    | 默认值 | 说明 |
| --------- | ----------------------- | ------ | ---- |
| `options` | `DocsSiteConfigOptions` | —      | —    |

**返回值**：`DocsSiteConfigResult`

#### `defineUiloConfig`

```ts
defineUiloConfig<T extends UiloConfig>(config: T): T
```

| 参数     | 类型 | 默认值 | 说明 |
| -------- | ---- | ------ | ---- |
| `config` | `T`  | —      | —    |

**返回值**：`T`

#### `findUiloConfig`

```ts
findUiloConfig(root: string): string | null
```

| 参数   | 类型     | 默认值 | 说明 |
| ------ | -------- | ------ | ---- |
| `root` | `string` | —      | —    |

**返回值**：`string | null`

#### `loadUiloConfig`

```ts
loadUiloConfig(root: string, options?: { fresh?: boolean }): LoadedUiloConfig
```

| 参数       | 类型                  | 默认值 | 说明 |
| ---------- | --------------------- | ------ | ---- |
| `root`     | `string`              | —      | —    |
| `options?` | `{ fresh?: boolean }` | —      | —    |

**返回值**：`LoadedUiloConfig`

#### `clearUiloConfigCache`

```ts
clearUiloConfigCache(root?: string): void
```

| 参数    | 类型     | 默认值 | 说明 |
| ------- | -------- | ------ | ---- |
| `root?` | `string` | —      | —    |

**返回值**：`void`

#### `validateUiloConfig`

```ts
validateUiloConfig(config: UiloConfig): string[]
```

| 参数     | 类型         | 默认值 | 说明 |
| -------- | ------------ | ------ | ---- |
| `config` | `UiloConfig` | —      | —    |

**返回值**：`string[]`

#### `getDocsSite`

```ts
getDocsSite(siteId: DocSiteId, overrides?: Partial<DocsSiteDefinition>): DocsSiteDefinition
```

| 参数         | 类型                          | 默认值 | 说明 |
| ------------ | ----------------------------- | ------ | ---- |
| `siteId`     | `DocSiteId`                   | —      | —    |
| `overrides?` | `Partial<DocsSiteDefinition>` | —      | —    |

**返回值**：`DocsSiteDefinition`

#### `siteUrl`

```ts
siteUrl(siteId: DocSiteId, pathName?: string, locale?: string, overrides?: Partial<DocsSiteDefinition>): string
```

| 参数         | 类型                          | 默认值 | 说明 |
| ------------ | ----------------------------- | ------ | ---- |
| `siteId`     | `DocSiteId`                   | —      | —    |
| `pathName?`  | `string`                      | —      | —    |
| `locale?`    | `string`                      | —      | —    |
| `overrides?` | `Partial<DocsSiteDefinition>` | —      | —    |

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

| 参数       | 类型                     | 默认值 | 说明 |
| ---------- | ------------------------ | ------ | ---- |
| `options?` | `ComponentConfigOptions` | —      | —    |

**返回值**：`UserConfig`

#### `defineLibraryConfig`

```ts
defineLibraryConfig(options?: LibraryConfigOptions): UserConfig
```

函数与 hooks 的统一测试配置；构建由子仓 tsc 或 Vite 自行选择。

| 参数       | 类型                   | 默认值 | 说明 |
| ---------- | ---------------------- | ------ | ---- |
| `options?` | `LibraryConfigOptions` | —      | —    |

**返回值**：`UserConfig`

#### `defineTokensConfig`

```ts
defineTokensConfig(options?: TokensConfigOptions): UserConfig
```

tokens 样式库的统一 Vite 构建与测试配置。

| 参数       | 类型                  | 默认值 | 说明 |
| ---------- | --------------------- | ------ | ---- |
| `options?` | `TokensConfigOptions` | —      | —    |

**返回值**：`UserConfig`

#### `defineVitestConfig`

```ts
defineVitestConfig(options?: VitestConfigOptions): UserConfig
```

独立 Vitest 配置，供保留 vitest.config.ts 的子仓使用。

| 参数       | 类型                  | 默认值 | 说明 |
| ---------- | --------------------- | ------ | ---- |
| `options?` | `VitestConfigOptions` | —      | —    |

**返回值**：`UserConfig`

#### `defineRulesConfig`

```ts
defineRulesConfig<T extends RulesConfig>(config: T): T
```

| 参数     | 类型 | 默认值 | 说明 |
| -------- | ---- | ------ | ---- |
| `config` | `T`  | —      | —    |

**返回值**：`T`

#### `resolveDomain`

```ts
resolveDomain(rel: string): string | null
```

| 参数  | 类型     | 默认值 | 说明 |
| ----- | -------- | ------ | ---- |
| `rel` | `string` | —      | —    |

**返回值**：`string | null`

#### `defineNodeTestConfig`

```ts
defineNodeTestConfig(options?: Record<string, unknown>): Record<string, unknown>
```

| 参数       | 类型                      | 默认值 | 说明 |
| ---------- | ------------------------- | ------ | ---- |
| `options?` | `Record<string, unknown>` | —      | —    |

**返回值**：`Record<string, unknown>`

#### `defineE2EConfig`

```ts
defineE2EConfig(options?: E2EConfigOptions): Record<string, unknown>
```

| 参数       | 类型               | 默认值 | 说明 |
| ---------- | ------------------ | ------ | ---- |
| `options?` | `E2EConfigOptions` | —      | —    |

**返回值**：`Record<string, unknown>`

### 变量

| 变量               | 类型                                            | 值  | 说明                                                                                                          |
| ------------------ | ----------------------------------------------- | --- | ------------------------------------------------------------------------------------------------------------- |
| `docsCodeTheme`    | `{ light: 'github-dark'; dark: 'github-dark' }` | —   | —                                                                                                             |
| `docsSearchConfig` | `Record<string, unknown>`                       | —   | —                                                                                                             |
| `DOC_KINDS`        | `DocKind[]`                                     | —   | —                                                                                                             |
| `DOC_SITE_IDS`     | `DocSiteId[]`                                   | —   | —                                                                                                             |
| `docsSites`        | `Record<DocSiteId, DocsSiteDefinition>`         | —   | —                                                                                                             |
| `root`             | `RulesConfig`                                   | —   | —                                                                                                             |
| `component`        | `RulesConfig`                                   | —   | —                                                                                                             |
| `functions`        | `RulesConfig`                                   | —   | —                                                                                                             |
| `cli`              | `RulesConfig`                                   | —   | —                                                                                                             |
| `hub`              | `RulesConfig`                                   | —   | —                                                                                                             |
| `shell`            | `RulesConfig`                                   | —   | —                                                                                                             |
| `platform`         | `RulesConfig`                                   | —   | —                                                                                                             |
| `aggregator`       | `RulesConfig`                                   | —   | —                                                                                                             |
| `domains`          | `Record<string, RulesConfig>`                   | —   | —                                                                                                             |
| `base`             | `object`                                        | —   | —                                                                                                             |
| `frontend`         | `object`                                        | —   | —                                                                                                             |
| `pureDisplay`      | `object`                                        | —   | 展示组件纯净性规则段。UI 组件包通过 `@uilo/config/lint/eslint/ui` （base + 本段）接入，避免各包重复维护规则。 |

### 类型定义

#### `RulesConfig`

| 字段       | 类型       | 默认值 | 说明 |
| ---------- | ---------- | ------ | ---- |
| `always`   | `string[]` | `—`    | —    |
| `resident` | `string[]` | `—`    | —    |

#### `ArrayOp`

| 字段      | 类型   | 默认值 | 说明 |
| --------- | ------ | ------ | ---- |
| `$op`     | `true` | `—`    | —    |
| `values?` | `T[]`  | `—`    | —    |

#### `ArrayPatch`

| 字段          | 类型           | 默认值 | 说明 |
| ------------- | -------------- | ------ | ---- |
| `$arrayPatch` | `true`         | `—`    | —    |
| `operations`  | `ArrayOp<T>[]` | `—`    | —    |

#### `ValuePatch`

| 字段          | 类型   | 默认值 | 说明 |
| ------------- | ------ | ------ | ---- |
| `$valuePatch` | `true` | `—`    | —    |
| `value`       | `T`    | `—`    | —    |

#### `ObjectPatch`

| 字段           | 类型                    | 默认值 | 说明 |
| -------------- | ----------------------- | ------ | ---- |
| `$objectPatch` | `true`                  | `—`    | —    |
| `keys`         | `(keyof T \| string)[]` | `—`    | —    |

#### `Customize`

| 字段         | 类型                | 默认值 | 说明 |
| ------------ | ------------------- | ------ | ---- |
| `$customize` | `true`              | `—`    | —    |
| `recipe`     | `(current: T) => T` | `—`    | —    |

#### `Patch`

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

| 字段     | 类型            | 默认值 | 说明 |
| -------- | --------------- | ------ | ---- |
| `text`   | `string`        | `—`    | —    |
| `link?`  | `string`        | `—`    | —    |
| `items?` | `DocsNavItem[]` | `—`    | —    |

#### `DocsSiteConfigOptions`

| 字段           | 类型                            | 默认值 | 说明 |
| -------------- | ------------------------------- | ------ | ---- |
| `siteId`       | `DocSiteId`                     | `—`    | —    |
| `title`        | `string`                        | `—`    | —    |
| `description?` | `string`                        | `—`    | —    |
| `nav?`         | `Record<string, DocsNavItem[]>` | `—`    | —    |
| `sidebar?`     | `Record<string, unknown[]>`     | `—`    | —    |
| `themeConfig?` | `Record<string, unknown>`       | `—`    | —    |
| `locales?`     | `Record<string, unknown>`       | `—`    | —    |

#### `DocsSiteConfigResult`

| 字段           | 类型                      | 默认值 | 说明 |
| -------------- | ------------------------- | ------ | ---- |
| `lang`         | `string`                  | `—`    | —    |
| `title`        | `string`                  | `—`    | —    |
| `description?` | `string`                  | `—`    | —    |
| `base`         | `string`                  | `—`    | —    |
| `cleanUrls`    | `boolean`                 | `—`    | —    |
| `srcExclude`   | `string[]`                | `—`    | —    |
| `themeConfig`  | `Record<string, unknown>` | `—`    | —    |
| `locales`      | `Record<string, unknown>` | `—`    | —    |

#### `DocKind`

```ts
'component' | 'library' | 'cli' | 'guide';
```

#### `DocSiteId`

```ts
'root' | 'kit' | 'cli' | 'runtime' | 'platform';
```

#### `LocalizedText`

```ts
string | { 'zh-CN': string; 'en-US'?: string }
```

#### `PathPattern`

```ts
string | string[]
```

#### `LocalizedPaths`

```ts
PathPattern | Record<string, PathPattern>;
```

#### `LocalizedOutputPaths`

```ts
string | Record<string, string>;
```

#### `DocsPackageInput`

| 字段           | 类型                                           | 默认值 | 说明                                                    |
| -------------- | ---------------------------------------------- | ------ | ------------------------------------------------------- |
| `root?`        | `string`                                       | `—`    | 所有相对路径的基准目录，默认包目录。                    |
| `packageJson?` | `PathPattern`                                  | `—`    | package.json 文件路径或 glob（需唯一匹配）。            |
| `meta?`        | `PathPattern`                                  | `—`    | 元数据文件路径或 glob（需唯一匹配）。                   |
| `entry?`       | `PathPattern`                                  | `—`    | API 或 CLI 入口文件路径或 glob（需唯一匹配）。          |
| `cli?`         | `PathPattern`                                  | `—`    | CLI 入口文件路径或 glob；多个匹配时合并命令并检查重名。 |
| `source?`      | `PathPattern`                                  | `—`    | API / 组件 / TSDoc 源码路径或 glob。                    |
| `types?`       | `PathPattern`                                  | `—`    | 类型声明路径或 glob，优先级高于 source。                |
| `examples?`    | `LocalizedPaths`                               | `—`    | 示例源码；支持 locale 后缀约定或按语言分别配置。        |
| `gallery?`     | `LocalizedPaths`                               | `—`    | 概览画廊示例，按语言配置。                              |
| `content?`     | `LocalizedPaths`                               | `—`    | 文档正文，多文件按顺序拼接；首段作为描述。              |
| `i18n?`        | `LocalizedPaths`                               | `—`    | 组件 / 库 i18n JSON，多文件按顺序合并。                 |
| `cliLocales?`  | `LocalizedPaths`                               | `—`    | CLI 文案 JSON，多文件按顺序合并。                       |
| `templates?`   | `{ readme?: PathPattern; page?: PathPattern }` | `—`    | README 与页面 EJS 模板路径。                            |

#### `DocsPackageOutput`

| 字段      | 类型                   | 默认值 | 说明                                                                            |
| --------- | ---------------------- | ------ | ------------------------------------------------------------------------------- |
| `root?`   | `string`               | `—`    | 所有相对路径的基准目录，默认包目录。                                            |
| `readme?` | `LocalizedOutputPaths` | `—`    | 按语言配置 README 文件路径（字符串需包含 {locale}），或使用 {locale} 语言对象。 |

#### `ReadmeBanner`

| 字段     | 类型     | 默认值 | 说明 |
| -------- | -------- | ------ | ---- |
| `light?` | `string` | `—`    | —    |
| `dark?`  | `string` | `—`    | —    |
| `alt?`   | `string` | `—`    | —    |
| `width?` | `number` | `—`    | —    |

#### `CliArgDoc`

| 字段          | 类型            | 默认值 | 说明 |
| ------------- | --------------- | ------ | ---- |
| `name`        | `string`        | `—`    | —    |
| `required?`   | `boolean`       | `—`    | —    |
| `variadic?`   | `boolean`       | `—`    | —    |
| `description` | `LocalizedText` | `—`    | —    |

#### `CliOptionDoc`

| 字段          | 类型                                | 默认值 | 说明 |
| ------------- | ----------------------------------- | ------ | ---- |
| `name`        | `string`                            | `—`    | —    |
| `alias?`      | `string`                            | `—`    | —    |
| `type?`       | `'string' \| 'boolean' \| 'number'` | `—`    | —    |
| `default?`    | `string`                            | `—`    | —    |
| `required?`   | `boolean`                           | `—`    | —    |
| `description` | `LocalizedText`                     | `—`    | —    |

#### `CliExampleDoc`

| 字段    | 类型            | 默认值 | 说明 |
| ------- | --------------- | ------ | ---- |
| `key`   | `string`        | `—`    | —    |
| `title` | `LocalizedText` | `—`    | —    |
| `code`  | `string`        | `—`    | —    |
| `lang?` | `string`        | `—`    | —    |

#### `CliCommandDoc`

| 字段        | 类型              | 默认值 | 说明 |
| ----------- | ----------------- | ------ | ---- |
| `name`      | `string`          | `—`    | —    |
| `aliases?`  | `string[]`        | `—`    | —    |
| `summary`   | `LocalizedText`   | `—`    | —    |
| `usage?`    | `string`          | `—`    | —    |
| `args?`     | `CliArgDoc[]`     | `—`    | —    |
| `options?`  | `CliOptionDoc[]`  | `—`    | —    |
| `examples?` | `CliExampleDoc[]` | `—`    | —    |

#### `DocsPackageConfig`

| 字段             | 类型                                    | 默认值 | 说明                                                        |
| ---------------- | --------------------------------------- | ------ | ----------------------------------------------------------- |
| `title?`         | `LocalizedText`                         | `—`    | 国际化展示名称。                                            |
| `summary?`       | `LocalizedText`                         | `—`    | 功能简述。                                                  |
| `whenToUse?`     | `LocalizedText`                         | `—`    | 何时使用。                                                  |
| `kind`           | `DocKind`                               | `—`    | —                                                           |
| `name?`          | `string`                                | `—`    | —                                                           |
| `slug?`          | `string`                                | `—`    | —                                                           |
| `siteId?`        | `Exclude<DocSiteId, 'root'>`            | `—`    | —                                                           |
| `sitePath?`      | `string`                                | `—`    | —                                                           |
| `category?`      | `LocalizedText`                         | `—`    | —                                                           |
| `since?`         | `string`                                | `—`    | —                                                           |
| `input?`         | `string \| DocsPackageInput`            | `—`    | 文档输入：路径字符串（作为 root）或按角色拆分的配置。       |
| `output?`        | `string \| DocsPackageOutput`           | `—`    | README 输出：目录字符串（作为 root）或按角色拆分的配置。    |
| `examplesOrder?` | `string[]`                              | `—`    | —                                                           |
| `flushExamples?` | `boolean`                               | `—`    | —                                                           |
| `readmeBanner?`  | `ReadmeBanner`                          | `—`    | —                                                           |
| `i18n?`          | `{ source: string; locales: string[] }` | `—`    | 兼容旧配置：CLI 文案目录；新配置优先使用 input.cliLocales。 |
| `source?`        | `{ entry?: string; types?: string[] }`  | `—`    | 兼容旧配置：API/CLI 入口与声明；新配置优先使用 input。      |
| `commands?`      | `CliCommandDoc[]`                       | `—`    | 静态声明的 CLI 命令文档（无需解析源码时使用）。             |
| `templates?`     | `DocsTemplateConfig`                    | `—`    | 兼容旧配置：模板路径；新配置优先使用 input.templates。      |

#### `DocsTemplateConfig`

| 字段      | 类型     | 默认值 | 说明 |
| --------- | -------- | ------ | ---- |
| `readme?` | `string` | `—`    | —    |
| `page?`   | `string` | `—`    | —    |

#### `DocsSource`

| 字段        | 类型      | 默认值 | 说明 |
| ----------- | --------- | ------ | ---- |
| `dir`       | `string`  | `—`    | —    |
| `group`     | `string`  | `—`    | —    |
| `category?` | `DocKind` | `—`    | —    |

#### `DocsSiteEntrySource`

| 字段      | 类型          | 默认值 | 说明                      |
| --------- | ------------- | ------ | ------------------------- |
| `dir`     | `PathPattern` | `—`    | 包目录路径或 glob。       |
| `group`   | `string`      | `—`    | 站点分组 / 分类 key。     |
| `ignore?` | `PathPattern` | `—`    | 该条目排除的路径或 glob。 |

#### `DocsSiteInput`

| 字段      | 类型                    | 默认值 | 说明                                                   |
| --------- | ----------------------- | ------ | ------------------------------------------------------ |
| `root?`   | `string`                | `—`    | 条目路径基准目录，默认站点根目录。                     |
| `entries` | `DocsSiteEntrySource[]` | `—`    | 显式条目来源；仅加载匹配到的包目录，不假设子目录层级。 |

#### `DocsSiteOutput`

| 字段        | 类型     | 默认值 | 说明                                                      |
| ----------- | -------- | ------ | --------------------------------------------------------- |
| `root?`     | `string` | `—`    | 输出根目录，默认 ../docs。                                |
| `pages?`    | `string` | `—`    | 生成页面目录，默认 {root}。                               |
| `sidebar?`  | `string` | `—`    | sidebar 输出文件，默认 {root}/.vitepress/sidebar.json。   |
| `manifest?` | `string` | `—`    | manifest 输出文件，默认 {root}/.uilo-docs/manifest.json。 |
| `missing?`  | `string` | `—`    | i18n 缺失报告，默认 {root}/i18n-missing.json。            |

#### `DocsPluginLike`

| 字段     | 类型     | 默认值 | 说明 |
| -------- | -------- | ------ | ---- |
| `name`   | `string` | `—`    | —    |
| `order?` | `number` | `—`    | —    |

#### `DocsSiteOverviewConfig`

| 字段     | 类型                  | 默认值 | 说明 |
| -------- | --------------------- | ------ | ---- |
| `style?` | `'list' \| 'gallery'` | `—`    | —    |
| `path?`  | `string`              | `—`    | —    |
| `title?` | `LocalizedText`       | `—`    | —    |
| `label?` | `LocalizedText`       | `—`    | —    |
| `intro?` | `LocalizedText`       | `—`    | —    |

#### `DocsThemePageCode`

| 字段   | 类型     | 默认值 | 说明 |
| ------ | -------- | ------ | ---- |
| `lang` | `string` | `—`    | —    |
| `text` | `string` | `—`    | —    |

#### `DocsThemePageSection`

| 字段    | 类型                  | 默认值 | 说明 |
| ------- | --------------------- | ------ | ---- |
| `title` | `string`              | `—`    | —    |
| `body`  | `string`              | `—`    | —    |
| `code?` | `DocsThemePageCode[]` | `—`    | —    |
| `note?` | `string`              | `—`    | —    |

#### `DocsThemePage`

| 字段       | 类型                     | 默认值 | 说明 |
| ---------- | ------------------------ | ------ | ---- |
| `title`    | `string`                 | `—`    | —    |
| `lead`     | `string`                 | `—`    | —    |
| `overview` | `string`                 | `—`    | —    |
| `sections` | `DocsThemePageSection[]` | `—`    | —    |

#### `DocsSiteAreaConfig`

| 字段              | 类型                            | 默认值 | 说明 |
| ----------------- | ------------------------------- | ------ | ---- |
| `id`              | `string`                        | `—`    | —    |
| `path`            | `string`                        | `—`    | —    |
| `title`           | `LocalizedText`                 | `—`    | —    |
| `label?`          | `LocalizedText`                 | `—`    | —    |
| `intro?`          | `LocalizedText`                 | `—`    | —    |
| `kinds?`          | `DocKind[]`                     | `—`    | —    |
| `slugs?`          | `string[]`                      | `—`    | —    |
| `groupOverrides?` | `Record<string, LocalizedText>` | `—`    | —    |

#### `DocsSiteConfig`

| 字段          | 类型                                                                | 默认值 | 说明                                                       |
| ------------- | ------------------------------------------------------------------- | ------ | ---------------------------------------------------------- |
| `readmes?`    | `boolean`                                                           | `—`    | —                                                          |
| `siteId`      | `DocSiteId`                                                         | `—`    | —                                                          |
| `input?`      | `DocsSource[] \| DocsSiteInput`                                     | `—`    | 输入条目数组（兼容简写）或 { root, entries } 配置。        |
| `output?`     | `string \| DocsSiteOutput`                                          | `—`    | 生成内容输出：根目录字符串或按产物拆分的配置。             |
| `outDir?`     | `string`                                                            | `—`    | 兼容字段：建议使用 output.root。                           |
| `sources?`    | `DocsSource[]`                                                      | `—`    | 兼容字段：支持自动扫描子包；建议新架构使用 input.entries。 |
| `ignore?`     | `string[]`                                                          | `—`    | —                                                          |
| `components?` | `'local' \| 'theme'`                                                | `—`    | 文档方法：local 使用本地组件，theme 由 docs-theme 提供。   |
| `routes?`     | `Partial<Record<DocKind, string>>`                                  | `—`    | —                                                          |
| `categories?` | `Record<string, { label: Record<string, string>; order?: number }>` | `—`    | —                                                          |
| `overview?`   | `DocsSiteOverviewConfig`                                            | `—`    | —                                                          |
| `areas?`      | `DocsSiteAreaConfig[]`                                              | `—`    | —                                                          |
| `themePage?`  | `Record<string, DocsThemePage>`                                     | `—`    | —                                                          |
| `templates?`  | `{ overview?: string; theme?: string }`                             | `—`    | 站点级模板扩展（由站点/插件消费）。                        |
| `plugins?`    | `DocsPluginLike[]`                                                  | `—`    | —                                                          |
| `nav?`        | `unknown[]`                                                         | `—`    | 站点导航/侧栏扩展，透传给站点插件或 VitePress 配置。       |
| `sidebar?`    | `unknown`                                                           | `—`    | —                                                          |

#### `RulesConfigLike`

| 字段       | 类型       | 默认值 | 说明 |
| ---------- | ---------- | ------ | ---- |
| `always`   | `string[]` | `—`    | —    |
| `resident` | `string[]` | `—`    | —    |

#### `CliI18nConfig`

| 字段       | 类型       | 默认值 | 说明 |
| ---------- | ---------- | ------ | ---- |
| `source?`  | `string`   | `—`    | —    |
| `default?` | `string`   | `—`    | —    |
| `locales?` | `string[]` | `—`    | —    |
| `dir?`     | `string`   | `—`    | —    |

#### `UiloCliConfig`

| 字段    | 类型            | 默认值 | 说明 |
| ------- | --------------- | ------ | ---- |
| `i18n?` | `CliI18nConfig` | `—`    | —    |

#### `DocsConfig`

文档生成根配置：包级与聚合站点配置的统一入口。

| 字段       | 类型                | 默认值 | 说明                                     |
| ---------- | ------------------- | ------ | ---------------------------------------- |
| `package?` | `DocsPackageConfig` | `—`    | 当前包的文档类型、输入输出与站点归属。   |
| `site?`    | `DocsSiteConfig`    | `—`    | 聚合站点的条目来源、输出路径与站点配置。 |

#### `UiloConfig`

| 字段       | 类型                      | 默认值 | 说明 |
| ---------- | ------------------------- | ------ | ---- |
| `rules?`   | `RulesConfigLike`         | `—`    | —    |
| `cli?`     | `UiloCliConfig`           | `—`    | —    |
| `docs?`    | `DocsConfig`              | `—`    | —    |
| `release?` | `Record<string, unknown>` | `—`    | —    |

#### `DocsSiteDefinition`

| 字段     | 类型                     | 默认值 | 说明 |
| -------- | ------------------------ | ------ | ---- |
| `id`     | `DocSiteId`              | `—`    | —    |
| `label`  | `Record<string, string>` | `—`    | —    |
| `origin` | `string`                 | `—`    | —    |
| `base`   | `string`                 | `—`    | —    |

#### `LoadedUiloConfig`

| 字段       | 类型             | 默认值 | 说明 |
| ---------- | ---------------- | ------ | ---- |
| `config`   | `UiloConfig`     | `—`    | —    |
| `file`     | `string \| null` | `—`    | —    |
| `legacy`   | `boolean`        | `—`    | —    |
| `error`    | `string \| null` | `—`    | —    |
| `warnings` | `string[]`       | `—`    | —    |

#### `TestConfig`

```ts
Record<string, unknown>;
```

#### `BaseConfigOptions`

| 字段             | 类型                                                 | 默认值 | 说明                                                             |
| ---------------- | ---------------------------------------------------- | ------ | ---------------------------------------------------------------- |
| `entry?`         | `string`                                             | `—`    | 库入口，默认当前工作目录下的 src/index.ts。                      |
| `external?`      | `string[]`                                           | `—`    | 额外外部化依赖；基础依赖、运行时依赖与自动注入的依赖会自动合并。 |
| `testInclude?`   | `string[]`                                           | `—`    | 测试匹配，默认 tests/**\/*.test.ts。                             |
| `injectImports?` | `string[]`                                           | `—`    | 入口自动注入的副作用导入；默认由具体配置决定。                   |
| `vite?`          | `UserConfig \| ((config: UserConfig) => UserConfig)` | `—`    | 自定义 Vite 配置；对象会与基础配置合并，函数接收基础配置。       |
| `test?`          | `TestConfig \| ((config: TestConfig) => TestConfig)` | `—`    | 自定义 Vitest 配置；对象会与基础配置合并，函数接收基础配置。     |

#### `ComponentConfigOptions`

```ts
BaseConfigOptions;
```

#### `LibraryConfigOptions`

```ts
BaseConfigOptions;
```

#### `TokensConfigOptions`

```ts
BaseConfigOptions;
```

#### `VitestConfigOptions`

| 字段            | 类型                                                 | 默认值 | 说明                                                         |
| --------------- | ---------------------------------------------------- | ------ | ------------------------------------------------------------ |
| `testInclude?`  | `string[]`                                           | `—`    | 测试匹配，默认 tests/**\/*.test.ts。                         |
| `test?`         | `TestConfig \| ((config: TestConfig) => TestConfig)` | `—`    | 自定义 Vitest 配置；对象会与基础配置合并，函数接收基础配置。 |
| `optimizeDeps?` | `UserConfig['optimizeDeps']`                         | `—`    | 额外预构建依赖，会与默认值合并。                             |
| `plugins?`      | `PluginOption[]`                                     | `—`    | 额外插件，追加在默认 Vue 插件之后。                          |
| `vite?`         | `UserConfig \| ((config: UserConfig) => UserConfig)` | `—`    | 自定义 Vite 配置；对象会与基础配置合并，函数接收基础配置。   |
