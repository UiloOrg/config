# Project Config @uilo/config

English | [简体中文](https://github.com/UiloOrg/config/blob/main/README.zh-CN.md)

Unified project configuration for build, test, linting, tsconfig, rule domains and composition.

**When to use**: Use when adding or changing toolchain and shared configuration for a Uilo project.

- Category: Project Config
- Repository: [UiloOrg/config](https://github.com/UiloOrg/config)
- Documentation: [uiloorg.github.io/cli/packages/config](https://uiloorg.github.io/cli/packages/config)

## Install

```bash
pnpm add @uilo/config
```

## What it solves

- Sub-repositories no longer copy large Vite, ESLint, Stylelint, Prettier and tsconfig blocks; they import one entry instead.
- Config composition uses predictable plain-object merging, with array and post-processing edits expressed through `ops(...)` / `composeConfig`.
- One set of rule domains (component, functions, cli, hub, etc.) is shared by sub-repositories for composition and validation.
- `@uilo/config/docs` and `@uilo/config/docs-site` provide one type/config surface for docs generation and VitePress sites.

## Quick start

### Build and tests

```ts
// vite.config.ts
import { defineComponentConfig } from '@uilo/config';

export default defineComponentConfig();
```

```ts
// Functions / hooks package
import { defineLibraryConfig } from '@uilo/config';

export default defineLibraryConfig();
```

Use [`defineVitestConfig`](#definevitestconfig) for standalone Vitest configs; use `@uilo/config/test/node` and `@uilo/config/test/playwright` ([`defineNodeTestConfig`](#definenodetestconfig) / [`defineE2EConfig`](#definee2econfig)) for Node and Playwright tests.

### Code style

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

### Project rules

```ts
// uilo.config.ts
import { component } from '@uilo/config/rules';

export default { rules: component };
```

The `rules` section supports `always` (document ID or path), `outputs` (`AGENTS.md` / `CLAUDE.md`, defaulting to `['AGENTS.md']`), optional `sources`, and `limit` / `totalLimit` / `indexLimit` / `purity` budgets and checks; optional `locale`, `selectorAliases` and `pathAliases` provide cross-locale selector/path adaptation; rule documents and non-rule generated indexes are built by `uilo-agents-md build` from `@uilo/cli-agents-md`.

`sources` is document-source config: each item is `{ name, desc?, glob, exclude?, inline?, custom?, optional?, index?, relatedRules? }`; declaring `index` makes an external-index non-rule source (it requires `desc` and a repo-relative `.md` `index`, rejects `inline` / `custom`, stays out of the rule index, never participates in `always` and cannot be a `custom` target), and `kind` has been removed; Skills are not special-cased. `name` groups and optional `desc` overrides the default usage guidance; `inline: true` inlines the whole group, while a string array selects a subset by document ID / repository-relative or absolute `.md` path / glob; inlined documents stay out of the index and remaining rule documents join the on-demand index grouped by `name`. Non-rule documents follow Agent Skills frontmatter and declare existing rule IDs via `metadata.relatedRules` (or source-level `relatedRules`); `metadata.updated`, `metadata.source` and `metadata.verify` are optional for records and verification; the builder adds aggregated related pointers under matching rule index entries and writes relations/metadata into each document's separate generated index; every configured `index` path is automatically excluded from scanning, and generated indexes are neither hand-written nor committed. `custom` is a boolean or `{ target?: string }`; `true` targets the built-in public-rules source, while `{ target: 'source-name' }` targets another custom-capable source. It marks a customization layer whose files share the target source's document IDs and prefix their `description` with the customization marker required by the builder; it is mutually exclusive with `inline`; targets with inline selectors sync matching custom docs inline. `glob` / `exclude` accept repository-relative or repository-contained absolute patterns (`..` and escaping the repository are rejected); `optional: true` allows a source to be absent. Omitting `sources` uses built-in defaults (rule sources plus shared/local non-rule sources).

Cross-locale adaptation: default configs use canonical English IDs/paths/globs and never rely on `name` for cross-locale matching. `selectorAliases` maps canonical selectors to actual selectors in the current locale (ID / `.md` path / glob; values may be a string or string array with one-to-many expansion); `pathAliases` maps canonical repository paths to actual paths and applies to `always` / `inline`, source `glob` / `exclude` / `index` and `relatedRules`; `locale` is declarative and never scans other locale directories implicitly. Resolution tries canonical English selectors first, then expands locale aliases and built-in legacy Chinese ID aliases; unmatched `optional` sources are skipped, while non-optional sources fail.

Built-in defaults (used when `sources` is omitted): project note (`AGENTS.project.md` inline), public rules (`docs/agents/**/*.md`), project customization (`docs/agents.custom/**/*.md`, `custom: true`, excluding `private/`), private rules (`docs/agents.custom/private/**/*.md`), project rules (`docs/agents.project/**/*.md`), project rule customization (`docs/agents.project.custom/**/*.md`, targeting the built-in project-rules source), local note (`AGENTS.local.md` inline) and local rules (`docs/agents.local/**/*.md`); shared non-rule sources are project references (`docs/reference/**/*.md`, index `docs/reference/index.md`), runbooks (`docs/runbooks/**/*.md`, index `docs/runbooks/index.md`), project records (`docs/records/**/*.md`, index `docs/records/index.md`) and archive (`docs/archive/**/*.md`, index `docs/archive/index.md`); local non-rule sources are local references (`docs/reference.local/**/*.md`, index `docs/reference.local/index.md`), local runbooks (`docs/runbooks.local/**/*.md`, index `docs/runbooks.local/index.md`) and local records (`docs/records.local/**/*.md`, index `docs/records.local/index.md`). All default sources are optional; local non-rule directories and generated indexes are not committed, shared indexes are gitignored, and generated index paths are automatically excluded from scanning. `@uilo/config/rules` exports defaults as `defaultRules` (regular projects, including default sources and `limit: 16384` / `totalLimit: 32768` / `indexLimit: 120` / `purity: false`) and `defaultRulesRepo` (rule source repository, rule sources only); customize defaults with `composeConfig(defaultRules, ...)` plus `ops` (`append` / `removeBy` / `map`, etc.) or `customize`. Writing `sources` without basing on the defaults fully replaces them. Built-in default source names are localized (Chinese in the default rule set); the labels here describe their roles.

```ts
import { composeConfig, ops, append, removeBy } from '@uilo/config';
import { defaultRules } from '@uilo/config/rules';

rules: composeConfig(defaultRules, {
  always: ['core/document-system'],
  sources: ops(
    removeBy('glob', 'docs/agents.local/**/*.md'),
    append({ name: 'Project Skills', glob: 'skills/*/SKILL.md' }),
  ),
});
```

```json
{
  "rules": {
    "always": ["core/document-system"],
    "outputs": ["AGENTS.md", "CLAUDE.md"],
    "sources": [
      { "name": "Project Notes", "glob": "AGENTS.project.md", "inline": true },
      {
        "name": "Public Rules",
        "glob": "docs/agents/**/*.md",
        "exclude": ["**/README.md", "**/AGENTS.md"]
      },
      {
        "name": "Project Skills",
        "desc": "Read the matching `<id>/SKILL.md` and its resources after judging relevance from its description.",
        "glob": "skills/*/SKILL.md",
        "exclude": ["skills/archive/**"]
      }
    ]
  }
}
```

### Project customization (`rules.custom`)

Public shared rules and project-private differences are connected through `custom`; the default sources already include the following layout, so it works with zero configuration:

```text
docs/agents/<theme>/<topic>.md                  # public rules
docs/agents.custom/<theme>/<topic>.md           # project overrides (same ID as public rules)
docs/agents.custom/private/<theme>/<topic>.md   # private rules without a public baseline
docs/agents.project/<topic>.md                  # project-specific rules
docs/agents.project.custom/<topic>.md           # project-rule overrides (target = built-in project-rules source)
```

- Customization source: `{ name: 'Project Customization', custom: { target: 'Public Rules' }, glob: 'docs/agents.custom/**/*.md', exclude: ['**/README.md', '**/AGENTS.md', 'docs/agents.custom/private/**'], optional: true }`. `custom: true` targets the built-in public-rules source; with custom source names, use explicit `custom: { target: 'source-name' }`.
- A customization file shares the relative path, document ID, and target rule; frontmatter `description` must start with the builder's customization marker followed by the target `description`; only one override per `(target, ID)`; `custom` and `inline` are mutually exclusive; the target source must exist, be non-custom, non-inline, and match at least one document.

```md
---
name: core-security-custom
description: '<customization marker>Use when changing security baselines, authentication or secret storage.'
---
```

- When a custom source has matched entries, the builder emits a mandatory pairing block under the on-demand index keyed by source names (custom source ↔ target source); `always` matches the same ID in both base and custom groups.
- Private rule sources omit `custom` and need neither matching IDs nor the customization marker prefix; the default glob is `docs/agents.custom/private/**/*.md`.
- Recommended commands: `uilo-agents-md build` to generate and `uilo-agents-md check --only rules` to validate; see the “Project customization and integration (`rules.custom`)” section of the `@uilo/cli-agents-md` documentation for full file rules, explicit `sources` config, and error cases.

## Entry point reference

| Scenario             | Entry point                                      | Purpose                                                                                                                               |
| -------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| Build and config     | `@uilo/config`                                   | `defineComponentConfig`, `defineLibraryConfig`, `defineTokensConfig`, `defineVitestConfig`, `componentSelfAlias` and composition APIs |
| Composition only     | `@uilo/config/compose`                           | `defineConfig`, `composeConfig`, `ops`, `customize`, etc.                                                                             |
| Rule domains         | `@uilo/config/rules`                             | `root` / `component` / `functions` / `cli` / `hub` / `shell` / `platform` / `aggregator`                                              |
| Docs config types    | `@uilo/config/docs`                              | `DocsConfig`, `DocsPackageConfig`, `DocsSiteConfig`, `defineUiloConfig`, etc.                                                         |
| Docs site VitePress  | `@uilo/config/docs-site`                         | `defineDocsSiteConfig`, theme, Markdown and navigation helpers                                                                        |
| ESLint               | `@uilo/config/lint/eslint` / `ui` / `cli`        | Component, UI and CLI presets                                                                                                         |
| Stylelint / Prettier | `@uilo/config/lint/stylelint` / `prettier`       | Shared style rules                                                                                                                    |
| lint-staged          | `@uilo/config/lint-staged/*`                     | `base` / `component` / `frontend`                                                                                                     |
| Test helpers         | `@uilo/config/test/node` / `playwright` / `jest` | Node, Playwright and Jest helpers                                                                                                     |

## Composition and customization

```ts
import { composeConfig, ops, append, remove, replace } from '@uilo/config';

export default composeConfig(lintConfig, {
  ignores: ops(remove('coverage/**'), append('tests/artifacts/**')),
  rules: { 'no-console': 'off' },
  external: replace('vue'),
});
```

- Plain objects deep merge; arrays append by default and `ops(...)` runs array operations in order:

| Operation  | Effect                             |
| ---------- | ---------------------------------- |
| `append`   | Append values to the end           |
| `prepend`  | Prepend values to the start        |
| `replace`  | Replace the array with new values  |
| `remove`   | Remove matching items              |
| `removeBy` | Remove object items by field value |
| `filter`   | Filter array items by predicate    |
| `map`      | Map array items                    |
| `unique`   | Deduplicate items                  |

- Nested functions replace values; use `customize(fn)` to rewrite from the current value.
- Plugins, class instances, RegExp, Date, Map, Set and circular references are replaced atomically, not merged.

## Rule domains

| Domain       | Typical use                   |
| ------------ | ----------------------------- |
| `root`       | Repository-level aggregation  |
| `component`  | Component library packages    |
| `functions`  | Functions and hooks packages  |
| `cli`        | CLI and tooling packages      |
| `hub`        | Hub service packages          |
| `shell`      | Desktop shell packages        |
| `platform`   | Platform capability packages  |
| `aggregator` | Aggregation and site packages |

Use `resolveDomain(rel)` to detect a path domain and `defineRulesConfig` to extend rule sets.

## Docs configuration types

`@uilo/config/docs` exposes the root docs type [`DocsConfig`](#type-DocsConfig) with `package` and `site`, together with [`defineUiloConfig`](#defineuiloconfig):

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

See the type tables for fields, defaults and full shapes:

- [`DocsConfig`](https://uiloorg.github.io/cli/packages/config#type-DocsConfig)
- [`DocsPackageConfig`](https://uiloorg.github.io/cli/packages/config#type-DocsPackageConfig)
- [`DocsSiteConfig`](https://uiloorg.github.io/cli/packages/config#type-DocsSiteConfig)
- [`DocsPackageInput`](https://uiloorg.github.io/cli/packages/config#type-DocsPackageInput) / [`DocsPackageOutput`](https://uiloorg.github.io/cli/packages/config#type-DocsPackageOutput)
- [`DocsSiteInput`](https://uiloorg.github.io/cli/packages/config#type-DocsSiteInput) / [`DocsSiteOutput`](https://uiloorg.github.io/cli/packages/config#type-DocsSiteOutput)

Use `@uilo/config/docs-site` for VitePress helpers such as [`defineDocsSiteConfig`](#definedocssiteconfig), [`docsSites`](#type-DocsSiteDefinition), [`siteUrl`](#siteurl), [`docsMarkdownConfig`](#docsmarkdownconfig), [`docsLocaleThemeConfig`](#docslocalethemeconfig) and navigation; the [`@uilo/cli-press`](https://uiloorg.github.io/cli/cli/cli-press) package provides the docs generator CLI.

## Commands

`uilo-ci` is provided by `@uilo/cli-ci`; the rule document builder command `uilo-agents-md` is provided by `@uilo/cli-agents-md`. This package provides configuration and types only.

## API

### Functions

#### `defineConfig`

```ts
defineConfig<T>(config: T): T
```

Define a config with type inference.

| Parameter | Type | Default | Description    |
| --------- | ---- | ------- | -------------- |
| `config`  | `T`  | —       | Config object. |

**Returns**: `T`

#### `composeConfig`

```ts
composeConfig<T>(base: T, patches: Patch<T>[]): T
```

Merge base with patches in order.

| Parameter | Type         | Default | Description               |
| --------- | ------------ | ------- | ------------------------- |
| `base`    | `T`          | —       | Base config.              |
| `patches` | `Patch<T>[]` | —       | Patches applied in order. |

**Returns**: `T`

#### `append`

```ts
append<T>(values: T[]): ArrayOp<T>
```

Append values to an array.

| Parameter | Type  | Default | Description |
| --------- | ----- | ------- | ----------- |
| `values`  | `T[]` | —       | —           |

**Returns**: `ArrayOp<T>`

#### `prepend`

```ts
prepend<T>(values: T[]): ArrayOp<T>
```

Prepend values to an array.

| Parameter | Type  | Default | Description |
| --------- | ----- | ------- | ----------- |
| `values`  | `T[]` | —       | —           |

**Returns**: `ArrayOp<T>`

#### `replace`

```ts
replace<T>(values: T[]): ArrayOp<T>
```

Replace the array with values.

| Parameter | Type  | Default | Description |
| --------- | ----- | ------- | ----------- |
| `values`  | `T[]` | —       | —           |

**Returns**: `ArrayOp<T>`

#### `remove`

```ts
remove<T>(values: T[]): ArrayOp<T>
```

Remove matching array items.

| Parameter | Type  | Default | Description |
| --------- | ----- | ------- | ----------- |
| `values`  | `T[]` | —       | —           |

**Returns**: `ArrayOp<T>`

#### `removeBy`

```ts
removeBy<T>(key: keyof T, value: unknown): ArrayOp<T>
```

Remove array items by field value.

| Parameter | Type      | Default | Description            |
| --------- | --------- | ------- | ---------------------- |
| `key`     | `keyof T` | —       | Field name to match.   |
| `value`   | `unknown` | —       | Field value to remove. |

**Returns**: `ArrayOp<T>`

#### `filter`

```ts
filter<T>(predicate: (value: T) => boolean): ArrayOp<T>
```

Filter array items by predicate.

| Parameter   | Type                    | Default | Description       |
| ----------- | ----------------------- | ------- | ----------------- |
| `predicate` | `(value: T) => boolean` | —       | Filter predicate. |

**Returns**: `ArrayOp<T>`

#### `map`

```ts
map<T>(transform: (value: T) => T): ArrayOp<T>
```

Map array items.

| Parameter   | Type              | Default | Description   |
| ----------- | ----------------- | ------- | ------------- |
| `transform` | `(value: T) => T` | —       | Map function. |

**Returns**: `ArrayOp<T>`

#### `unique`

```ts
unique<T>(): ArrayOp<T>
```

Deduplicate array items.

**Returns**: `ArrayOp<T>`

#### `ops`

```ts
ops<T>(operations: ArrayOp<T>[]): ArrayPatch<T>
```

Combine array operations in order.

| Parameter    | Type           | Default | Description                |
| ------------ | -------------- | ------- | -------------------------- |
| `operations` | `ArrayOp<T>[]` | —       | Array operations in order. |

**Returns**: `ArrayPatch<T>`

#### `replaceValue`

```ts
replaceValue<T>(value: T): ValuePatch<T>
```

Replace a value without deep merging.

| Parameter | Type | Default | Description        |
| --------- | ---- | ------- | ------------------ |
| `value`   | `T`  | —       | Replacement value. |

**Returns**: `ValuePatch<T>`

#### `removeKey`

```ts
removeKey<T>(keys: (keyof T | string)[]): ObjectPatch<T>
```

Remove one or more keys from an object.

| Parameter | Type                    | Default | Description     |
| --------- | ----------------------- | ------- | --------------- |
| `keys`    | `(keyof T \| string)[]` | —       | Keys to remove. |

**Returns**: `ObjectPatch<T>`

#### `customize`

```ts
customize<T>(recipe: (current: T) => T): Customize<T>
```

Rewrite the current value with a recipe.

| Parameter | Type                | Default | Description                                |
| --------- | ------------------- | ------- | ------------------------------------------ |
| `recipe`  | `(current: T) => T` | —       | Function from current value to next value. |

**Returns**: `Customize<T>`

#### `docsSiteLink`

```ts
docsSiteLink(siteId: DocSiteId, locale?: string): string
```

Build the root link for a docs site and locale.

| Parameter | Type        | Default | Description      |
| --------- | ----------- | ------- | ---------------- |
| `siteId`  | `DocSiteId` | —       | Site identifier. |
| `locale?` | `string`    | —       | Target locale.   |

**Returns**: `string`

#### `docsPagePath`

```ts
docsPagePath(relativePath?: string): string
```

Convert a repository-relative Markdown path to a site page path.

| Parameter       | Type     | Default | Description                        |
| --------------- | -------- | ------- | ---------------------------------- |
| `relativePath?` | `string` | —       | Repository-relative Markdown path. |

**Returns**: `string`

#### `docsPageUrl`

```ts
docsPageUrl(siteId: DocSiteId, relativePath?: string): string
```

Build the absolute URL for a docs page, including locale and cleanUrls path.

| Parameter       | Type        | Default | Description                        |
| --------------- | ----------- | ------- | ---------------------------------- |
| `siteId`        | `DocSiteId` | —       | Site identifier.                   |
| `relativePath?` | `string`    | —       | Repository-relative Markdown path. |

**Returns**: `string`

#### `mergeDocsNav`

```ts
mergeDocsNav(base?: Record<string, DocsNavItem[]>, generated?: Record<string, DocsNavItem[]>): Record<string, DocsNavItem[]>
```

Merge base navigation with generated `docs.site.output.nav`, appending per locale.

| Parameter    | Type                            | Default | Description               |
| ------------ | ------------------------------- | ------- | ------------------------- |
| `base?`      | `Record<string, DocsNavItem[]>` | —       | Base navigation map.      |
| `generated?` | `Record<string, DocsNavItem[]>` | —       | Generated navigation map. |

**Returns**: `Record<string, DocsNavItem[]>`

#### `readDocsNav`

```ts
readDocsNav(file: string | URL): Record<string, DocsNavItem[]>
```

Read generated `nav.json`; return an empty object when missing or invalid.

| Parameter | Type            | Default | Description       |
| --------- | --------------- | ------- | ----------------- |
| `file`    | `string \| URL` | —       | File path or URL. |

**Returns**: `Record<string, DocsNavItem[]>`

#### `docsMarkdownConfig`

```ts
docsMarkdownConfig(overrides?: Record<string, unknown>): Record<string, unknown>
```

Build the docs Markdown config.

| Parameter    | Type                      | Default | Description |
| ------------ | ------------------------- | ------- | ----------- |
| `overrides?` | `Record<string, unknown>` | —       | Overrides.  |

**Returns**: `Record<string, unknown>`

#### `docsLocaleThemeConfig`

```ts
docsLocaleThemeConfig(locale?: string, overrides?: Record<string, unknown>): Record<string, unknown>
```

Build VitePress theme config for a locale.

| Parameter    | Type                      | Default | Description             |
| ------------ | ------------------------- | ------- | ----------------------- |
| `locale?`    | `string`                  | —       | Target locale.          |
| `overrides?` | `Record<string, unknown>` | —       | Theme config overrides. |

**Returns**: `Record<string, unknown>`

#### `docsSiteSwitcher`

```ts
docsSiteSwitcher(siteId: DocSiteId, locale: string): DocsNavItem
```

Build a docs site switcher nav item.

| Parameter | Type        | Default | Description              |
| --------- | ----------- | ------- | ------------------------ |
| `siteId`  | `DocSiteId` | —       | Current site identifier. |
| `locale`  | `string`    | —       | Target locale.           |

**Returns**: `DocsNavItem`

#### `defineDocsSiteConfig`

```ts
defineDocsSiteConfig(options: DocsSiteConfigOptions): DocsSiteConfigResult
```

Define a VitePress docs site config.

| Parameter | Type                    | Default | Description        |
| --------- | ----------------------- | ------- | ------------------ |
| `options` | `DocsSiteConfigOptions` | —       | Docs site options. |

**Returns**: `DocsSiteConfigResult`

#### `defineUiloConfig`

```ts
defineUiloConfig<T extends UiloConfig>(config: T): T
```

Define a `uilo.config` object with type inference.

| Parameter | Type | Default | Description    |
| --------- | ---- | ------- | -------------- |
| `config`  | `T`  | —       | Config object. |

**Returns**: `T`

#### `findUiloConfig`

```ts
findUiloConfig(root: string): string | null
```

Find `uilo.config.*` in the given directory without searching parents.

| Parameter | Type     | Default | Description       |
| --------- | -------- | ------- | ----------------- |
| `root`    | `string` | —       | Target directory. |

**Returns**: `string | null`

#### `loadUiloConfig`

```ts
loadUiloConfig(root: string, options?: { fresh?: boolean }): LoadedUiloConfig
```

Load and validate `uilo.config.*` from the given directory with cache and warnings.

| Parameter  | Type                  | Default | Description                           |
| ---------- | --------------------- | ------- | ------------------------------------- |
| `root`     | `string`              | —       | Target directory.                     |
| `options?` | `{ fresh?: boolean }` | —       | Load options; `fresh` bypasses cache. |

**Returns**: `LoadedUiloConfig`

#### `clearUiloConfigCache`

```ts
clearUiloConfigCache(root?: string): void
```

Clear config cache for one root or all roots.

| Parameter | Type     | Default | Description                     |
| --------- | -------- | ------- | ------------------------------- |
| `root?`   | `string` | —       | Target root; omit to clear all. |

**Returns**: `void`

#### `validateUiloConfig`

```ts
validateUiloConfig(config: UiloConfig): string[]
```

Validate `uilo.config` and return error messages.

| Parameter | Type         | Default | Description         |
| --------- | ------------ | ------- | ------------------- |
| `config`  | `UiloConfig` | —       | Config to validate. |

**Returns**: `string[]`

#### `getDocsSite`

```ts
getDocsSite(siteId: DocSiteId, overrides?: Partial<DocsSiteDefinition>): DocsSiteDefinition
```

Read a docs site definition with overrides.

| Parameter    | Type                          | Default | Description         |
| ------------ | ----------------------------- | ------- | ------------------- |
| `siteId`     | `DocSiteId`                   | —       | Site identifier.    |
| `overrides?` | `Partial<DocsSiteDefinition>` | —       | Fields to override. |

**Returns**: `DocsSiteDefinition`

#### `siteUrl`

```ts
siteUrl(siteId: DocSiteId, pathName?: string, locale?: string, overrides?: Partial<DocsSiteDefinition>): string
```

Build a docs site URL.

| Parameter    | Type                          | Default | Description                |
| ------------ | ----------------------------- | ------- | -------------------------- |
| `siteId`     | `DocSiteId`                   | —       | Site identifier.           |
| `pathName?`  | `string`                      | —       | Path within the site.      |
| `locale?`    | `string`                      | —       | Locale, defaults to en-US. |
| `overrides?` | `Partial<DocsSiteDefinition>` | —       | Site definition overrides. |

**Returns**: `string`

#### `componentSelfAlias`

```ts
componentSelfAlias(): Record<string, string>
```

**Returns**: `Record<string, string>`

#### `defineComponentConfig`

```ts
defineComponentConfig(options?: ComponentConfigOptions): UserConfig
```

Shared Vite library build and Vitest config for components.

| Parameter  | Type                     | Default | Description             |
| ---------- | ------------------------ | ------- | ----------------------- |
| `options?` | `ComponentConfigOptions` | —       | Build and test options. |

**Returns**: `UserConfig`

#### `defineLibraryConfig`

```ts
defineLibraryConfig(options?: LibraryConfigOptions): UserConfig
```

Shared test config for libraries and hooks.

| Parameter  | Type                   | Default | Description             |
| ---------- | ---------------------- | ------- | ----------------------- |
| `options?` | `LibraryConfigOptions` | —       | Build and test options. |

**Returns**: `UserConfig`

#### `defineTokensConfig`

```ts
defineTokensConfig(options?: TokensConfigOptions): UserConfig
```

Shared Vite build and test config for tokens packages.

| Parameter  | Type                  | Default | Description             |
| ---------- | --------------------- | ------- | ----------------------- |
| `options?` | `TokensConfigOptions` | —       | Build and test options. |

**Returns**: `UserConfig`

#### `defineVitestConfig`

```ts
defineVitestConfig(options?: VitestConfigOptions): UserConfig
```

Standalone Vitest config for packages keeping vitest.config.ts.

| Parameter  | Type                  | Default | Description     |
| ---------- | --------------------- | ------- | --------------- |
| `options?` | `VitestConfigOptions` | —       | Vitest options. |

**Returns**: `UserConfig`

#### `defineRulesConfig`

```ts
defineRulesConfig<T extends RulesConfig>(config: T): T
```

Define a rules config with type inference.

| Parameter | Type | Default | Description   |
| --------- | ---- | ------- | ------------- |
| `config`  | `T`  | —       | Rules config. |

**Returns**: `T`

#### `resolveDomain`

```ts
resolveDomain(rel: string): string | null
```

Resolve the rule domain for a relative path.

| Parameter | Type     | Default | Description    |
| --------- | -------- | ------- | -------------- |
| `rel`     | `string` | —       | Relative path. |

**Returns**: `string | null`

#### `defineNodeTestConfig`

```ts
defineNodeTestConfig(options?: Record<string, unknown>): Record<string, unknown>
```

Build Node test config.

| Parameter  | Type                      | Default | Description            |
| ---------- | ------------------------- | ------- | ---------------------- |
| `options?` | `Record<string, unknown>` | —       | Test config overrides. |

**Returns**: `Record<string, unknown>`

#### `defineE2EConfig`

```ts
defineE2EConfig(options?: E2EConfigOptions): Record<string, unknown>
```

Build Playwright E2E config.

| Parameter  | Type               | Default | Description  |
| ---------- | ------------------ | ------- | ------------ |
| `options?` | `E2EConfigOptions` | —       | E2E options. |

**Returns**: `Record<string, unknown>`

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
| `defaultRules`     | `RulesConfig`                                   | —     | —           |
| `defaultRulesRepo` | `RulesConfig`                                   | —     | —           |
| `base`             | `object`                                        | —     | —           |
| `frontend`         | `object`                                        | —     | —           |
| `pureDisplay`      | `object`                                        | —     | —           |

### Type definitions

#### `RuleDocumentTarget`

Supported rule document output targets.

```ts
'AGENTS.md' | 'CLAUDE.md';
```

#### `RuleSource`

Document source configuration.

| Field       | Type                  | Default | Description                                                                                |
| ----------- | --------------------- | ------- | ------------------------------------------------------------------------------------------ |
| `name`      | `string`              | `—`     | Unique group name.                                                                         |
| `desc?`     | `string`              | `—`     | Optional usage guidance.                                                                   |
| `glob`      | `string \| string[]`  | `—`     | Repository-relative or absolute glob.                                                      |
| `exclude?`  | `string \| string[]`  | `—`     | Exclusion globs.                                                                           |
| `inline?`   | `boolean \| string[]` | `—`     | Inline matched files: `true` inlines all; `string[]` selects by glob, path or document ID. |
| `optional?` | `boolean`             | `—`     | Whether the source may match nothing.                                                      |

#### `RulesConfig`

Rules config: required-reading selectors, output targets and document sources.

| Field               | Type                   | Default | Description                                                                                                                                                                                                   |
| ------------------- | ---------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `always`            | `string[]`             | `—`     | Required-reading selectors: document ID or repository path.                                                                                                                                                   |
| `limit?`            | `number`               | `—`     | Rule document body budget in UTF-8 bytes; defaults to 16384; covers the build note, required-reading gate, and inline bodies only; the on-demand index is excluded but still consumes context with the entry. |
| `minimalBootstrap?` | `boolean`              | `—`     | Minimal bootstrap protection, defaults to true.                                                                                                                                                               |
| `outputs?`          | `RuleDocumentTarget[]` | `—`     | Rule documents to build; defaults to `['AGENTS.md']`.                                                                                                                                                         |
| `sources?`          | `RuleSource[]`         | `—`     | Document sources; built-in defaults when omitted.                                                                                                                                                             |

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

#### `DocsLocalizedTextMap`

```ts
Record<string, string>;
```

#### `DocsLocalizedText`

```ts
string | DocsLocalizedTextMap;
```

#### `DocsFooterOptions`

| Field        | Type                | Default | Description |
| ------------ | ------------------- | ------- | ----------- |
| `message?`   | `DocsLocalizedText` | `—`     | —           |
| `copyright?` | `DocsLocalizedText` | `—`     | —           |

#### `DocsEditLinkOptions`

| Field     | Type                | Default | Description |
| --------- | ------------------- | ------- | ----------- |
| `pattern` | `string`            | `—`     | —           |
| `text?`   | `DocsLocalizedText` | `—`     | —           |

#### `DocsShareOptions`

| Field          | Type                | Default | Description |
| -------------- | ------------------- | ------- | ----------- |
| `title?`       | `DocsLocalizedText` | `—`     | —           |
| `description?` | `DocsLocalizedText` | `—`     | —           |
| `image?`       | `DocsLocalizedText` | `—`     | —           |
| `imageAlt?`    | `DocsLocalizedText` | `—`     | —           |
| `imageWidth?`  | `number`            | `—`     | —           |
| `imageHeight?` | `number`            | `—`     | —           |
| `twitterSite?` | `string`            | `—`     | —           |

#### `DocsSiteConfigOptions`

| Field          | Type                                                                                | Default | Description |
| -------------- | ----------------------------------------------------------------------------------- | ------- | ----------- |
| `siteId`       | `DocSiteId`                                                                         | `—`     | —           |
| `title`        | `string`                                                                            | `—`     | —           |
| `description?` | `DocsLocalizedText`                                                                 | `—`     | —           |
| `nav?`         | `Record<string, DocsNavItem[]>`                                                     | `—`     | —           |
| `sidebar?`     | `Record<string, Record<string, unknown[]>>`                                         | `—`     | —           |
| `themeConfig?` | `Record<string, unknown>`                                                           | `—`     | —           |
| `locales?`     | `Record<string, Record<string, unknown>>`                                           | `—`     | —           |
| `editLink?`    | `DocsEditLinkOptions \| false \| null \| ((locale: string) => DocsEditLinkOptions)` | `—`     | —           |
| `footer?`      | `DocsLocalizedText \| DocsFooterOptions`                                            | `—`     | —           |
| `logo?`        | `Record<string, unknown>`                                                           | `—`     | —           |
| `favicon?`     | `string`                                                                            | `—`     | —           |
| `head?`        | `unknown[]`                                                                         | `—`     | —           |
| `headExtra?`   | `unknown[]`                                                                         | `—`     | —           |
| `markdown?`    | `Record<string, unknown>`                                                           | `—`     | —           |
| `srcExclude?`  | `string[]`                                                                          | `—`     | —           |
| `share?`       | `boolean \| DocsShareOptions`                                                       | `—`     | —           |

#### `DocsSiteConfigResult`

| Field          | Type                      | Default | Description |
| -------------- | ------------------------- | ------- | ----------- |
| `lang`         | `string`                  | `—`     | —           |
| `title`        | `string`                  | `—`     | —           |
| `description?` | `string`                  | `—`     | —           |
| `base`         | `string`                  | `—`     | —           |
| `cleanUrls`    | `boolean`                 | `—`     | —           |
| `head`         | `unknown[]`               | `—`     | —           |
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

#### `LocalizedPathMap`

```ts
Record<string, PathPattern>;
```

#### `LocalizedPaths`

```ts
PathPattern | LocalizedPathMap;
```

#### `LocalizedOutputMap`

```ts
Record<string, string>;
```

#### `LocalizedOutputPaths`

```ts
string | LocalizedOutputMap;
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

| Field            | Type                         | Default | Description |
| ---------------- | ---------------------------- | ------- | ----------- |
| `title?`         | `LocalizedText`              | `—`     | —           |
| `summary?`       | `LocalizedText`              | `—`     | —           |
| `whenToUse?`     | `LocalizedText`              | `—`     | —           |
| `kind`           | `DocKind`                    | `—`     | —           |
| `name?`          | `string`                     | `—`     | —           |
| `slug?`          | `string`                     | `—`     | —           |
| `siteId?`        | `Exclude<DocSiteId, 'root'>` | `—`     | —           |
| `sitePath?`      | `string`                     | `—`     | —           |
| `category?`      | `LocalizedText`              | `—`     | —           |
| `repository?`    | `string`                     | `—`     | —           |
| `input?`         | `DocsPackageInput`           | `—`     | —           |
| `output?`        | `DocsPackageOutput`          | `—`     | —           |
| `examplesOrder?` | `string[]`                   | `—`     | —           |
| `flushExamples?` | `boolean`                    | `—`     | —           |
| `readmeBanner?`  | `ReadmeBanner \| string`     | `—`     | —           |
| `readmeApi?`     | `'inline' \| 'collapsible'`  | `—`     | —           |
| `commands?`      | `CliCommandDoc[]`            | `—`     | —           |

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
| `nav?`      | `string` | `—`     | —           |
| `manifest?` | `string` | `—`     | —           |
| `missing?`  | `string` | `—`     | —           |
| `llms?`     | `string` | `—`     | —           |
| `llmsFull?` | `string` | `—`     | —           |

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

#### `DocsSiteNavItem`

| Field    | Type                | Default | Description |
| -------- | ------------------- | ------- | ----------- |
| `text`   | `string`            | `—`     | —           |
| `link?`  | `string`            | `—`     | —           |
| `items?` | `DocsSiteNavItem[]` | `—`     | —           |

#### `DocsSiteLlmsLink`

| Field          | Type            | Default | Description |
| -------------- | --------------- | ------- | ----------- |
| `title`        | `LocalizedText` | `—`     | —           |
| `url`          | `string`        | `—`     | —           |
| `description?` | `LocalizedText` | `—`     | —           |

#### `DocsSiteLlmsSection`

| Field   | Type                 | Default | Description |
| ------- | -------------------- | ------- | ----------- |
| `title` | `LocalizedText`      | `—`     | —           |
| `links` | `DocsSiteLlmsLink[]` | `—`     | —           |

#### `DocsSiteLlmsConfig`

| Field       | Type                    | Default | Description |
| ----------- | ----------------------- | ------- | ----------- |
| `sections?` | `DocsSiteLlmsSection[]` | `—`     | —           |

#### `DocsSiteConfig`

| Field          | Type                                                                | Default | Description |
| -------------- | ------------------------------------------------------------------- | ------- | ----------- |
| `readmes?`     | `boolean`                                                           | `—`     | —           |
| `siteId`       | `DocSiteId`                                                         | `—`     | —           |
| `title?`       | `LocalizedText`                                                     | `—`     | —           |
| `description?` | `LocalizedText`                                                     | `—`     | —           |
| `input?`       | `DocsSiteInput`                                                     | `—`     | —           |
| `output?`      | `DocsSiteOutput`                                                    | `—`     | —           |
| `ignore?`      | `PathPattern`                                                       | `—`     | —           |
| `components?`  | `'local' \| 'theme'`                                                | `—`     | —           |
| `routes?`      | `Partial<Record<DocKind, string>>`                                  | `—`     | —           |
| `categories?`  | `Record<string, { label: Record<string, string>; order?: number }>` | `—`     | —           |
| `overview?`    | `DocsSiteOverviewConfig`                                            | `—`     | —           |
| `areas?`       | `DocsSiteAreaConfig[]`                                              | `—`     | —           |
| `themePage?`   | `Record<string, DocsThemePage>`                                     | `—`     | —           |
| `templates?`   | `{ overview?: string; theme?: string }`                             | `—`     | —           |
| `plugins?`     | `DocsPluginLike[]`                                                  | `—`     | —           |
| `nav?`         | `Record<string, DocsSiteNavItem[]>`                                 | `—`     | —           |
| `sidebar?`     | `Record<string, unknown>`                                           | `—`     | —           |
| `llms?`        | `DocsSiteLlmsConfig`                                                | `—`     | —           |

#### `RulesConfigLike`

Compatible rules config shape.

| Field               | Type                   | Default | Description                                                                                                                                                                                                   |
| ------------------- | ---------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `always`            | `string[]`             | `—`     | Required-reading selectors: document ID or repository path.                                                                                                                                                   |
| `limit?`            | `number`               | `—`     | Rule document body budget in UTF-8 bytes; defaults to 16384; covers the build note, required-reading gate, and inline bodies only; the on-demand index is excluded but still consumes context with the entry. |
| `minimalBootstrap?` | `boolean`              | `—`     | Minimal bootstrap protection, defaults to true.                                                                                                                                                               |
| `outputs?`          | `RuleDocumentTarget[]` | `—`     | Rule documents to build; defaults to `['AGENTS.md']`.                                                                                                                                                         |
| `sources?`          | `RuleSource[]`         | `—`     | Document sources; built-in defaults when omitted.                                                                                                                                                             |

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

| Field     | Type                     | Default | Description |
| --------- | ------------------------ | ------- | ----------- |
| `id`      | `DocSiteId`              | `—`     | —           |
| `label`   | `Record<string, string>` | `—`     | —           |
| `origin`  | `string`                 | `—`     | —           |
| `base`    | `string`                 | `—`     | —           |
| `listed?` | `boolean`                | `—`     | —           |

#### `LoadedUiloConfig`

| Field      | Type             | Default | Description |
| ---------- | ---------------- | ------- | ----------- |
| `config`   | `UiloConfig`     | `—`     | —           |
| `file`     | `string \| null` | `—`     | —           |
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

#### `E2EConfigOptions`

| Field               | Type     | Default | Description |
| ------------------- | -------- | ------- | ----------- |
| `port?`             | `number` | `—`     | —           |
| `webServerTimeout?` | `number` | `—`     | —           |
