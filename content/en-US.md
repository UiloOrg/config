The single entry for Uilo project configuration: Vite/Vitest, ESLint/Stylelint/Prettier, tsconfig, rule domains and config composition; `uilo-ci` and `uilo-rules` CLIs live in separate packages.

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

The `rules` section supports `always` (document ID or path), `outputs` (`AGENTS.md` / `CLAUDE.md`, defaulting to `['AGENTS.md']`) and optional `sources`; rule documents are built by `uilo-rules build` from `@uilo/cli-rules`.

`sources` is generic document-source config: each item is `{ name, desc?, glob, exclude?, inline? }` and does not distinguish rules / Skills; `name` groups and optional `desc` overrides the default usage guidance; `inline: true` inlines the whole group, while a string array selects a subset by document ID / repository-relative or absolute `.md` path / glob; inlined documents stay out of the index and the rest join the on-demand index grouped by `name`. `glob` / `exclude` accept repository-relative or repository-contained absolute patterns (`..` and escaping the repository are rejected). Omitting `sources` uses built-in defaults (project note, public rules, project rules, local note, local rules).

Built-in defaults (used when `sources` is omitted): project note (`AGENTS.project.md` inline), public rules (`docs/agents/**/*.md`), project rules (`docs/agents.project/**/*.md`), local note (`AGENTS.local.md` inline) and local rules (`docs/agents.local/**/*.md`). `@uilo/config/rules` exports defaults as `defaultRules` (regular projects) and `defaultRulesRepo` (rule source repository); customize defaults with `composeConfig(defaultRules, ...)` plus `ops` (`append` / `removeBy` / `map`, etc.) or `customize`. Writing `sources` without basing on the defaults fully replaces them.

```ts
import { composeConfig, ops, append, removeBy } from '@uilo/config';
import { defaultRules } from '@uilo/config/rules';

rules: composeConfig(defaultRules, {
  always: ['core/规则体系'],
  sources: ops(
    removeBy('name', '本地规则'),
    append({ name: '项目 Skill', glob: 'skills/*/SKILL.md' }),
  ),
});
```

```json
{
  "rules": {
    "always": ["core/规则体系"],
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

- [`DocsConfig`](/packages/config#type-DocsConfig)
- [`DocsPackageConfig`](/packages/config#type-DocsPackageConfig)
- [`DocsSiteConfig`](/packages/config#type-DocsSiteConfig)
- [`DocsPackageInput`](/packages/config#type-DocsPackageInput) / [`DocsPackageOutput`](/packages/config#type-DocsPackageOutput)
- [`DocsSiteInput`](/packages/config#type-DocsSiteInput) / [`DocsSiteOutput`](/packages/config#type-DocsSiteOutput)

Use `@uilo/config/docs-site` for VitePress helpers such as [`defineDocsSiteConfig`](#definedocssiteconfig), [`docsSites`](#type-DocsSiteDefinition), [`siteUrl`](#siteurl), [`docsMarkdownConfig`](#docsmarkdownconfig), [`docsLocaleThemeConfig`](#docslocalethemeconfig) and navigation; the [`@uilo/cli-docs`](/cli/cli-docs) package provides the docs generator CLI.

## Commands

`uilo-ci` is provided by `@uilo/cli-ci`; the rule document builder command `uilo-rules` is provided by `@uilo/cli-rules`. This package provides configuration and types only.
