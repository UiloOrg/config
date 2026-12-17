# Project Config @uilo/config

English | [简体中文](https://github.com/UiloOrg/config/blob/main/README.zh-CN.md)

> Auto-generated. Edit `content/zh-CN.md` in this package, then run `pnpm docs:gen`.

Unified project configuration for build, test, linting, tsconfig, rule domains and composition.

**When to use**：Use when adding or changing toolchain and shared configuration for a Uilo project.

- Category: Project Config
- Since: 0.2.14
- Repository: [UiloOrg/config](https://github.com/UiloOrg/config)
- Documentation: [uiloorg.github.io/cli/packages/config](https://uiloorg.github.io/cli/packages/config)

## Install

```bash
pnpm add @uilo/config
```

## Usage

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

```ts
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

## Composition

```ts
import { composeConfig, ops, append, remove, replace } from '@uilo/config';

export default composeConfig(lintConfig, {
  ignores: ops(remove('coverage/**'), append('tests/artifacts/**')),
  rules: { 'no-console': 'off' },
  external: replace('vue'),
});
```

- Plain objects deep merge; arrays append by default, while `ops(...)` runs `append` / `prepend` / `replace` / `remove` / `filter` / `map` / `unique` in order.
- Nested functions replace values; use `customize(fn)` to rewrite them.
- Plugins, class instances, RegExp, Date, Map, Set and circular references are replaced atomically, not merged.

## Domains

`root`, `component`, `functions`, `cli`, `hub`, `shell`, `platform`, `aggregator`.

## Commands

The `uilo-ci` command is provided by `@uilo/cli-ci`; the `uilo-rules` command is provided by `@uilo/cli-rules`.

## API

### Functions

#### `defineConfig`

```ts
defineConfig<T>(config: T): T
```

| Parameter | Type | Default | Description |
| --------- | ---- | ------- | ----------- |
| `config`  | `T`  | —       | —           |

**Returns**：`T`

#### `composeConfig`

```ts
composeConfig<T>(base: T, patches: Patch<T>[]): T
```

| Parameter | Type         | Default | Description |
| --------- | ------------ | ------- | ----------- |
| `base`    | `T`          | —       | —           |
| `patches` | `Patch<T>[]` | —       | —           |

**Returns**：`T`

#### `append`

```ts
append<T>(values: T[]): ArrayOp<T>
```

| Parameter | Type  | Default | Description |
| --------- | ----- | ------- | ----------- |
| `values`  | `T[]` | —       | —           |

**Returns**：`ArrayOp<T>`

#### `prepend`

```ts
prepend<T>(values: T[]): ArrayOp<T>
```

| Parameter | Type  | Default | Description |
| --------- | ----- | ------- | ----------- |
| `values`  | `T[]` | —       | —           |

**Returns**：`ArrayOp<T>`

#### `replace`

```ts
replace<T>(values: T[]): ArrayOp<T>
```

| Parameter | Type  | Default | Description |
| --------- | ----- | ------- | ----------- |
| `values`  | `T[]` | —       | —           |

**Returns**：`ArrayOp<T>`

#### `remove`

```ts
remove<T>(values: T[]): ArrayOp<T>
```

| Parameter | Type  | Default | Description |
| --------- | ----- | ------- | ----------- |
| `values`  | `T[]` | —       | —           |

**Returns**：`ArrayOp<T>`

#### `removeBy`

```ts
removeBy<T>(key: keyof T, value: unknown): ArrayOp<T>
```

| Parameter | Type      | Default | Description |
| --------- | --------- | ------- | ----------- |
| `key`     | `keyof T` | —       | —           |
| `value`   | `unknown` | —       | —           |

**Returns**：`ArrayOp<T>`

#### `filter`

```ts
filter<T>(predicate: (value: T) => boolean): ArrayOp<T>
```

| Parameter   | Type                    | Default | Description |
| ----------- | ----------------------- | ------- | ----------- |
| `predicate` | `(value: T) => boolean` | —       | —           |

**Returns**：`ArrayOp<T>`

#### `map`

```ts
map<T>(transform: (value: T) => T): ArrayOp<T>
```

| Parameter   | Type              | Default | Description |
| ----------- | ----------------- | ------- | ----------- |
| `transform` | `(value: T) => T` | —       | —           |

**Returns**：`ArrayOp<T>`

#### `unique`

```ts
unique<T>(): ArrayOp<T>
```

**Returns**：`ArrayOp<T>`

#### `ops`

```ts
ops<T>(operations: ArrayOp<T>[]): ArrayPatch<T>
```

| Parameter    | Type           | Default | Description |
| ------------ | -------------- | ------- | ----------- |
| `operations` | `ArrayOp<T>[]` | —       | —           |

**Returns**：`ArrayPatch<T>`

#### `replaceValue`

```ts
replaceValue<T>(value: T): ValuePatch<T>
```

| Parameter | Type | Default | Description |
| --------- | ---- | ------- | ----------- |
| `value`   | `T`  | —       | —           |

**Returns**：`ValuePatch<T>`

#### `removeKey`

```ts
removeKey<T>(keys: (keyof T | string)[]): ObjectPatch<T>
```

| Parameter | Type                    | Default | Description |
| --------- | ----------------------- | ------- | ----------- |
| `keys`    | `(keyof T \| string)[]` | —       | —           |

**Returns**：`ObjectPatch<T>`

#### `customize`

```ts
customize<T>(recipe: (current: T) => T): Customize<T>
```

| Parameter | Type                | Default | Description |
| --------- | ------------------- | ------- | ----------- |
| `recipe`  | `(current: T) => T` | —       | —           |

**Returns**：`Customize<T>`

#### `docsSiteLink`

```ts
docsSiteLink(siteId: DocSiteId, locale?: string): string
```

| Parameter | Type        | Default | Description |
| --------- | ----------- | ------- | ----------- |
| `siteId`  | `DocSiteId` | —       | —           |
| `locale?` | `string`    | —       | —           |

**Returns**：`string`

#### `docsMarkdownConfig`

```ts
docsMarkdownConfig(overrides?: Record<string, unknown>): Record<string, unknown>
```

| Parameter    | Type                      | Default | Description |
| ------------ | ------------------------- | ------- | ----------- |
| `overrides?` | `Record<string, unknown>` | —       | —           |

**Returns**：`Record<string, unknown>`

#### `docsLocaleThemeConfig`

```ts
docsLocaleThemeConfig(locale?: string, overrides?: Record<string, unknown>): Record<string, unknown>
```

| Parameter    | Type                      | Default | Description |
| ------------ | ------------------------- | ------- | ----------- |
| `locale?`    | `string`                  | —       | —           |
| `overrides?` | `Record<string, unknown>` | —       | —           |

**Returns**：`Record<string, unknown>`

#### `docsSiteSwitcher`

```ts
docsSiteSwitcher(siteId: DocSiteId, locale: string): DocsNavItem
```

| Parameter | Type        | Default | Description |
| --------- | ----------- | ------- | ----------- |
| `siteId`  | `DocSiteId` | —       | —           |
| `locale`  | `string`    | —       | —           |

**Returns**：`DocsNavItem`

#### `defineDocsSiteConfig`

```ts
defineDocsSiteConfig(options: DocsSiteConfigOptions): DocsSiteConfigResult
```

| Parameter | Type                    | Default | Description |
| --------- | ----------------------- | ------- | ----------- |
| `options` | `DocsSiteConfigOptions` | —       | —           |

**Returns**：`DocsSiteConfigResult`

#### `defineUiloConfig`

```ts
defineUiloConfig<T extends UiloConfig>(config: T): T
```

| Parameter | Type | Default | Description |
| --------- | ---- | ------- | ----------- |
| `config`  | `T`  | —       | —           |

**Returns**：`T`

#### `findUiloConfig`

```ts
findUiloConfig(root: string): string | null
```

| Parameter | Type     | Default | Description |
| --------- | -------- | ------- | ----------- |
| `root`    | `string` | —       | —           |

**Returns**：`string | null`

#### `loadUiloConfig`

```ts
loadUiloConfig(root: string, options?: { fresh?: boolean }): LoadedUiloConfig
```

| Parameter  | Type                  | Default | Description |
| ---------- | --------------------- | ------- | ----------- |
| `root`     | `string`              | —       | —           |
| `options?` | `{ fresh?: boolean }` | —       | —           |

**Returns**：`LoadedUiloConfig`

#### `clearUiloConfigCache`

```ts
clearUiloConfigCache(root?: string): void
```

| Parameter | Type     | Default | Description |
| --------- | -------- | ------- | ----------- |
| `root?`   | `string` | —       | —           |

**Returns**：`void`

#### `validateUiloConfig`

```ts
validateUiloConfig(config: UiloConfig): string[]
```

| Parameter | Type         | Default | Description |
| --------- | ------------ | ------- | ----------- |
| `config`  | `UiloConfig` | —       | —           |

**Returns**：`string[]`

#### `getDocsSite`

```ts
getDocsSite(siteId: DocSiteId, overrides?: Partial<DocsSiteDefinition>): DocsSiteDefinition
```

| Parameter    | Type                          | Default | Description |
| ------------ | ----------------------------- | ------- | ----------- |
| `siteId`     | `DocSiteId`                   | —       | —           |
| `overrides?` | `Partial<DocsSiteDefinition>` | —       | —           |

**Returns**：`DocsSiteDefinition`

#### `siteUrl`

```ts
siteUrl(siteId: DocSiteId, pathName?: string, locale?: string, overrides?: Partial<DocsSiteDefinition>): string
```

| Parameter    | Type                          | Default | Description |
| ------------ | ----------------------------- | ------- | ----------- |
| `siteId`     | `DocSiteId`                   | —       | —           |
| `pathName?`  | `string`                      | —       | —           |
| `locale?`    | `string`                      | —       | —           |
| `overrides?` | `Partial<DocsSiteDefinition>` | —       | —           |

**Returns**：`string`

#### `componentSelfAlias`

```ts
componentSelfAlias(): Record<string, string>
```

**Returns**：`Record<string, string>`

#### `defineComponentConfig`

```ts
defineComponentConfig(options?: ComponentConfigOptions): UserConfig
```

| Parameter  | Type                     | Default | Description |
| ---------- | ------------------------ | ------- | ----------- |
| `options?` | `ComponentConfigOptions` | —       | —           |

**Returns**：`UserConfig`

#### `defineLibraryConfig`

```ts
defineLibraryConfig(options?: LibraryConfigOptions): UserConfig
```

| Parameter  | Type                   | Default | Description |
| ---------- | ---------------------- | ------- | ----------- |
| `options?` | `LibraryConfigOptions` | —       | —           |

**Returns**：`UserConfig`

#### `defineTokensConfig`

```ts
defineTokensConfig(options?: TokensConfigOptions): UserConfig
```

| Parameter  | Type                  | Default | Description |
| ---------- | --------------------- | ------- | ----------- |
| `options?` | `TokensConfigOptions` | —       | —           |

**Returns**：`UserConfig`

#### `defineVitestConfig`

```ts
defineVitestConfig(options?: VitestConfigOptions): UserConfig
```

| Parameter  | Type                  | Default | Description |
| ---------- | --------------------- | ------- | ----------- |
| `options?` | `VitestConfigOptions` | —       | —           |

**Returns**：`UserConfig`

#### `defineRulesConfig`

```ts
defineRulesConfig<T extends RulesConfig>(config: T): T
```

| Parameter | Type | Default | Description |
| --------- | ---- | ------- | ----------- |
| `config`  | `T`  | —       | —           |

**Returns**：`T`

#### `resolveDomain`

```ts
resolveDomain(rel: string): string | null
```

| Parameter | Type     | Default | Description |
| --------- | -------- | ------- | ----------- |
| `rel`     | `string` | —       | —           |

**Returns**：`string | null`

#### `defineNodeTestConfig`

```ts
defineNodeTestConfig(options?: Record<string, unknown>): Record<string, unknown>
```

| Parameter  | Type                      | Default | Description |
| ---------- | ------------------------- | ------- | ----------- |
| `options?` | `Record<string, unknown>` | —       | —           |

**Returns**：`Record<string, unknown>`

#### `defineE2EConfig`

```ts
defineE2EConfig(options?: E2EConfigOptions): Record<string, unknown>
```

| Parameter  | Type               | Default | Description |
| ---------- | ------------------ | ------- | ----------- |
| `options?` | `E2EConfigOptions` | —       | —           |

**Returns**：`Record<string, unknown>`

### Variables

| Variable           | Type                                            | Value | Description |
| ------------------ | ----------------------------------------------- | ----- | ----------- |
| `docsCodeTheme`    | `{ light: 'github-dark'; dark: 'github-dark' }` | —     | —           |
| `docsSearchConfig` | `Record<string, unknown>`                       | —     | —           |
| `DOC_KINDS`        | `DocKind[]`                                     | —     | —           |
| `DOC_SITE_IDS`     | `DocSiteId[]`                                   | —     | —           |
| `docsSites`        | `Record<DocSiteId, DocsSiteDefinition>`         | —     | —           |
| `root`             | `RulesConfig`                                   | —     | —           |
| `component`        | `RulesConfig`                                   | —     | —           |
| `functions`        | `RulesConfig`                                   | —     | —           |
| `cli`              | `RulesConfig`                                   | —     | —           |
| `hub`              | `RulesConfig`                                   | —     | —           |
| `shell`            | `RulesConfig`                                   | —     | —           |
| `platform`         | `RulesConfig`                                   | —     | —           |
| `aggregator`       | `RulesConfig`                                   | —     | —           |
| `domains`          | `Record<string, RulesConfig>`                   | —     | —           |
| `base`             | `object`                                        | —     | —           |
| `frontend`         | `object`                                        | —     | —           |
| `pureDisplay`      | `object`                                        | —     | —           |

### Type definitions

#### `RulesConfig`

| Field      | Type       | Default | Description |
| ---------- | ---------- | ------- | ----------- |
| `always`   | `string[]` | `—`     | —           |
| `resident` | `string[]` | `—`     | —           |

#### `ArrayOp`

| Field     | Type   | Default | Description |
| --------- | ------ | ------- | ----------- |
| `$op`     | `true` | `—`     | —           |
| `values?` | `T[]`  | `—`     | —           |

#### `ArrayPatch`

| Field         | Type           | Default | Description |
| ------------- | -------------- | ------- | ----------- |
| `$arrayPatch` | `true`         | `—`     | —           |
| `operations`  | `ArrayOp<T>[]` | `—`     | —           |

#### `ValuePatch`

| Field         | Type   | Default | Description |
| ------------- | ------ | ------- | ----------- |
| `$valuePatch` | `true` | `—`     | —           |
| `value`       | `T`    | `—`     | —           |

#### `ObjectPatch`

| Field          | Type                    | Default | Description |
| -------------- | ----------------------- | ------- | ----------- |
| `$objectPatch` | `true`                  | `—`     | —           |
| `keys`         | `(keyof T \| string)[]` | `—`     | —           |

#### `Customize`

| Field        | Type                | Default | Description |
| ------------ | ------------------- | ------- | ----------- |
| `$customize` | `true`              | `—`     | —           |
| `recipe`     | `(current: T) => T` | `—`     | —           |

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

| Field    | Type            | Default | Description |
| -------- | --------------- | ------- | ----------- |
| `text`   | `string`        | `—`     | —           |
| `link?`  | `string`        | `—`     | —           |
| `items?` | `DocsNavItem[]` | `—`     | —           |

#### `DocsSiteConfigOptions`

| Field          | Type                            | Default | Description |
| -------------- | ------------------------------- | ------- | ----------- |
| `siteId`       | `DocSiteId`                     | `—`     | —           |
| `title`        | `string`                        | `—`     | —           |
| `description?` | `string`                        | `—`     | —           |
| `nav?`         | `Record<string, DocsNavItem[]>` | `—`     | —           |
| `sidebar?`     | `Record<string, unknown[]>`     | `—`     | —           |
| `themeConfig?` | `Record<string, unknown>`       | `—`     | —           |
| `locales?`     | `Record<string, unknown>`       | `—`     | —           |

#### `DocsSiteConfigResult`

| Field          | Type                      | Default | Description |
| -------------- | ------------------------- | ------- | ----------- |
| `lang`         | `string`                  | `—`     | —           |
| `title`        | `string`                  | `—`     | —           |
| `description?` | `string`                  | `—`     | —           |
| `base`         | `string`                  | `—`     | —           |
| `cleanUrls`    | `boolean`                 | `—`     | —           |
| `srcExclude`   | `string[]`                | `—`     | —           |
| `themeConfig`  | `Record<string, unknown>` | `—`     | —           |
| `locales`      | `Record<string, unknown>` | `—`     | —           |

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

| Field          | Type                                           | Default | Description |
| -------------- | ---------------------------------------------- | ------- | ----------- |
| `root?`        | `string`                                       | `—`     | —           |
| `packageJson?` | `PathPattern`                                  | `—`     | —           |
| `meta?`        | `PathPattern`                                  | `—`     | —           |
| `entry?`       | `PathPattern`                                  | `—`     | —           |
| `cli?`         | `PathPattern`                                  | `—`     | —           |
| `source?`      | `PathPattern`                                  | `—`     | —           |
| `types?`       | `PathPattern`                                  | `—`     | —           |
| `examples?`    | `LocalizedPaths`                               | `—`     | —           |
| `gallery?`     | `LocalizedPaths`                               | `—`     | —           |
| `content?`     | `LocalizedPaths`                               | `—`     | —           |
| `i18n?`        | `LocalizedPaths`                               | `—`     | —           |
| `cliLocales?`  | `LocalizedPaths`                               | `—`     | —           |
| `templates?`   | `{ readme?: PathPattern; page?: PathPattern }` | `—`     | —           |

#### `DocsPackageOutput`

| Field     | Type                   | Default | Description |
| --------- | ---------------------- | ------- | ----------- |
| `root?`   | `string`               | `—`     | —           |
| `readme?` | `LocalizedOutputPaths` | `—`     | —           |

#### `ReadmeBanner`

| Field    | Type     | Default | Description |
| -------- | -------- | ------- | ----------- |
| `light?` | `string` | `—`     | —           |
| `dark?`  | `string` | `—`     | —           |
| `alt?`   | `string` | `—`     | —           |
| `width?` | `number` | `—`     | —           |

#### `CliArgDoc`

| Field         | Type            | Default | Description |
| ------------- | --------------- | ------- | ----------- |
| `name`        | `string`        | `—`     | —           |
| `required?`   | `boolean`       | `—`     | —           |
| `variadic?`   | `boolean`       | `—`     | —           |
| `description` | `LocalizedText` | `—`     | —           |

#### `CliOptionDoc`

| Field         | Type                                | Default | Description |
| ------------- | ----------------------------------- | ------- | ----------- |
| `name`        | `string`                            | `—`     | —           |
| `alias?`      | `string`                            | `—`     | —           |
| `type?`       | `'string' \| 'boolean' \| 'number'` | `—`     | —           |
| `default?`    | `string`                            | `—`     | —           |
| `required?`   | `boolean`                           | `—`     | —           |
| `description` | `LocalizedText`                     | `—`     | —           |

#### `CliExampleDoc`

| Field   | Type            | Default | Description |
| ------- | --------------- | ------- | ----------- |
| `key`   | `string`        | `—`     | —           |
| `title` | `LocalizedText` | `—`     | —           |
| `code`  | `string`        | `—`     | —           |
| `lang?` | `string`        | `—`     | —           |

#### `CliCommandDoc`

| Field       | Type              | Default | Description |
| ----------- | ----------------- | ------- | ----------- |
| `name`      | `string`          | `—`     | —           |
| `aliases?`  | `string[]`        | `—`     | —           |
| `summary`   | `LocalizedText`   | `—`     | —           |
| `usage?`    | `string`          | `—`     | —           |
| `args?`     | `CliArgDoc[]`     | `—`     | —           |
| `options?`  | `CliOptionDoc[]`  | `—`     | —           |
| `examples?` | `CliExampleDoc[]` | `—`     | —           |

#### `DocsPackageConfig`

| Field            | Type                                    | Default | Description |
| ---------------- | --------------------------------------- | ------- | ----------- |
| `title?`         | `LocalizedText`                         | `—`     | —           |
| `summary?`       | `LocalizedText`                         | `—`     | —           |
| `whenToUse?`     | `LocalizedText`                         | `—`     | —           |
| `kind`           | `DocKind`                               | `—`     | —           |
| `name?`          | `string`                                | `—`     | —           |
| `slug?`          | `string`                                | `—`     | —           |
| `siteId?`        | `Exclude<DocSiteId, 'root'>`            | `—`     | —           |
| `sitePath?`      | `string`                                | `—`     | —           |
| `category?`      | `LocalizedText`                         | `—`     | —           |
| `since?`         | `string`                                | `—`     | —           |
| `input?`         | `string \| DocsPackageInput`            | `—`     | —           |
| `output?`        | `string \| DocsPackageOutput`           | `—`     | —           |
| `examplesOrder?` | `string[]`                              | `—`     | —           |
| `flushExamples?` | `boolean`                               | `—`     | —           |
| `readmeBanner?`  | `ReadmeBanner`                          | `—`     | —           |
| `i18n?`          | `{ source: string; locales: string[] }` | `—`     | —           |
| `source?`        | `{ entry?: string; types?: string[] }`  | `—`     | —           |
| `commands?`      | `CliCommandDoc[]`                       | `—`     | —           |
| `templates?`     | `DocsTemplateConfig`                    | `—`     | —           |

#### `DocsTemplateConfig`

| Field     | Type     | Default | Description |
| --------- | -------- | ------- | ----------- |
| `readme?` | `string` | `—`     | —           |
| `page?`   | `string` | `—`     | —           |

#### `DocsSource`

| Field       | Type      | Default | Description |
| ----------- | --------- | ------- | ----------- |
| `dir`       | `string`  | `—`     | —           |
| `group`     | `string`  | `—`     | —           |
| `category?` | `DocKind` | `—`     | —           |

#### `DocsSiteEntrySource`

| Field     | Type          | Default | Description |
| --------- | ------------- | ------- | ----------- |
| `dir`     | `PathPattern` | `—`     | —           |
| `group`   | `string`      | `—`     | —           |
| `ignore?` | `PathPattern` | `—`     | —           |

#### `DocsSiteInput`

| Field     | Type                    | Default | Description |
| --------- | ----------------------- | ------- | ----------- |
| `root?`   | `string`                | `—`     | —           |
| `entries` | `DocsSiteEntrySource[]` | `—`     | —           |

#### `DocsSiteOutput`

| Field       | Type     | Default | Description |
| ----------- | -------- | ------- | ----------- |
| `root?`     | `string` | `—`     | —           |
| `pages?`    | `string` | `—`     | —           |
| `sidebar?`  | `string` | `—`     | —           |
| `manifest?` | `string` | `—`     | —           |
| `missing?`  | `string` | `—`     | —           |

#### `DocsPluginLike`

| Field    | Type     | Default | Description |
| -------- | -------- | ------- | ----------- |
| `name`   | `string` | `—`     | —           |
| `order?` | `number` | `—`     | —           |

#### `DocsSiteOverviewConfig`

| Field    | Type                  | Default | Description |
| -------- | --------------------- | ------- | ----------- |
| `style?` | `'list' \| 'gallery'` | `—`     | —           |
| `path?`  | `string`              | `—`     | —           |
| `title?` | `LocalizedText`       | `—`     | —           |
| `label?` | `LocalizedText`       | `—`     | —           |
| `intro?` | `LocalizedText`       | `—`     | —           |

#### `DocsThemePageCode`

| Field  | Type     | Default | Description |
| ------ | -------- | ------- | ----------- |
| `lang` | `string` | `—`     | —           |
| `text` | `string` | `—`     | —           |

#### `DocsThemePageSection`

| Field   | Type                  | Default | Description |
| ------- | --------------------- | ------- | ----------- |
| `title` | `string`              | `—`     | —           |
| `body`  | `string`              | `—`     | —           |
| `code?` | `DocsThemePageCode[]` | `—`     | —           |
| `note?` | `string`              | `—`     | —           |

#### `DocsThemePage`

| Field      | Type                     | Default | Description |
| ---------- | ------------------------ | ------- | ----------- |
| `title`    | `string`                 | `—`     | —           |
| `lead`     | `string`                 | `—`     | —           |
| `overview` | `string`                 | `—`     | —           |
| `sections` | `DocsThemePageSection[]` | `—`     | —           |

#### `DocsSiteAreaConfig`

| Field             | Type                            | Default | Description |
| ----------------- | ------------------------------- | ------- | ----------- |
| `id`              | `string`                        | `—`     | —           |
| `path`            | `string`                        | `—`     | —           |
| `title`           | `LocalizedText`                 | `—`     | —           |
| `label?`          | `LocalizedText`                 | `—`     | —           |
| `intro?`          | `LocalizedText`                 | `—`     | —           |
| `kinds?`          | `DocKind[]`                     | `—`     | —           |
| `slugs?`          | `string[]`                      | `—`     | —           |
| `groupOverrides?` | `Record<string, LocalizedText>` | `—`     | —           |

#### `DocsSiteConfig`

| Field         | Type                                                                | Default | Description |
| ------------- | ------------------------------------------------------------------- | ------- | ----------- |
| `readmes?`    | `boolean`                                                           | `—`     | —           |
| `siteId`      | `DocSiteId`                                                         | `—`     | —           |
| `input?`      | `DocsSource[] \| DocsSiteInput`                                     | `—`     | —           |
| `output?`     | `string \| DocsSiteOutput`                                          | `—`     | —           |
| `outDir?`     | `string`                                                            | `—`     | —           |
| `sources?`    | `DocsSource[]`                                                      | `—`     | —           |
| `ignore?`     | `string[]`                                                          | `—`     | —           |
| `components?` | `'local' \| 'theme'`                                                | `—`     | —           |
| `routes?`     | `Partial<Record<DocKind, string>>`                                  | `—`     | —           |
| `categories?` | `Record<string, { label: Record<string, string>; order?: number }>` | `—`     | —           |
| `overview?`   | `DocsSiteOverviewConfig`                                            | `—`     | —           |
| `areas?`      | `DocsSiteAreaConfig[]`                                              | `—`     | —           |
| `themePage?`  | `Record<string, DocsThemePage>`                                     | `—`     | —           |
| `templates?`  | `{ overview?: string; theme?: string }`                             | `—`     | —           |
| `plugins?`    | `DocsPluginLike[]`                                                  | `—`     | —           |
| `nav?`        | `unknown[]`                                                         | `—`     | —           |
| `sidebar?`    | `unknown`                                                           | `—`     | —           |

#### `RulesConfigLike`

| Field      | Type       | Default | Description |
| ---------- | ---------- | ------- | ----------- |
| `always`   | `string[]` | `—`     | —           |
| `resident` | `string[]` | `—`     | —           |

#### `CliI18nConfig`

| Field      | Type       | Default | Description |
| ---------- | ---------- | ------- | ----------- |
| `source?`  | `string`   | `—`     | —           |
| `default?` | `string`   | `—`     | —           |
| `locales?` | `string[]` | `—`     | —           |
| `dir?`     | `string`   | `—`     | —           |

#### `UiloCliConfig`

| Field   | Type            | Default | Description |
| ------- | --------------- | ------- | ----------- |
| `i18n?` | `CliI18nConfig` | `—`     | —           |

#### `DocsConfig`

| Field      | Type                | Default | Description |
| ---------- | ------------------- | ------- | ----------- |
| `package?` | `DocsPackageConfig` | `—`     | —           |
| `site?`    | `DocsSiteConfig`    | `—`     | —           |

#### `UiloConfig`

| Field      | Type                      | Default | Description |
| ---------- | ------------------------- | ------- | ----------- |
| `rules?`   | `RulesConfigLike`         | `—`     | —           |
| `cli?`     | `UiloCliConfig`           | `—`     | —           |
| `docs?`    | `DocsConfig`              | `—`     | —           |
| `release?` | `Record<string, unknown>` | `—`     | —           |

#### `DocsSiteDefinition`

| Field    | Type                     | Default | Description |
| -------- | ------------------------ | ------- | ----------- |
| `id`     | `DocSiteId`              | `—`     | —           |
| `label`  | `Record<string, string>` | `—`     | —           |
| `origin` | `string`                 | `—`     | —           |
| `base`   | `string`                 | `—`     | —           |

#### `LoadedUiloConfig`

| Field      | Type             | Default | Description |
| ---------- | ---------------- | ------- | ----------- |
| `config`   | `UiloConfig`     | `—`     | —           |
| `file`     | `string \| null` | `—`     | —           |
| `legacy`   | `boolean`        | `—`     | —           |
| `error`    | `string \| null` | `—`     | —           |
| `warnings` | `string[]`       | `—`     | —           |

#### `TestConfig`

```ts
Record<string, unknown>;
```

#### `BaseConfigOptions`

| Field            | Type                                                 | Default | Description |
| ---------------- | ---------------------------------------------------- | ------- | ----------- |
| `entry?`         | `string`                                             | `—`     | —           |
| `external?`      | `string[]`                                           | `—`     | —           |
| `testInclude?`   | `string[]`                                           | `—`     | —           |
| `injectImports?` | `string[]`                                           | `—`     | —           |
| `vite?`          | `UserConfig \| ((config: UserConfig) => UserConfig)` | `—`     | —           |
| `test?`          | `TestConfig \| ((config: TestConfig) => TestConfig)` | `—`     | —           |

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

| Field           | Type                                                 | Default | Description |
| --------------- | ---------------------------------------------------- | ------- | ----------- |
| `testInclude?`  | `string[]`                                           | `—`     | —           |
| `test?`         | `TestConfig \| ((config: TestConfig) => TestConfig)` | `—`     | —           |
| `optimizeDeps?` | `UserConfig['optimizeDeps']`                         | `—`     | —           |
| `plugins?`      | `PluginOption[]`                                     | `—`     | —           |
| `vite?`         | `UserConfig \| ((config: UserConfig) => UserConfig)` | `—`     | —           |
