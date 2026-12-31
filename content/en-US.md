The single entry for Uilo project configuration: Vite/Vitest, ESLint/Stylelint/Prettier, tsconfig, rule domains and config composition; `uilo-ci` and `uilo-agents-md` CLIs live in separate packages.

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

- [`DocsConfig`](/packages/config#type-DocsConfig)
- [`DocsPackageConfig`](/packages/config#type-DocsPackageConfig)
- [`DocsSiteConfig`](/packages/config#type-DocsSiteConfig)
- [`DocsPackageInput`](/packages/config#type-DocsPackageInput) / [`DocsPackageOutput`](/packages/config#type-DocsPackageOutput)
- [`DocsSiteInput`](/packages/config#type-DocsSiteInput) / [`DocsSiteOutput`](/packages/config#type-DocsSiteOutput)

Use `@uilo/config/docs-site` for VitePress helpers such as [`defineDocsSiteConfig`](#definedocssiteconfig), [`docsSites`](#type-DocsSiteDefinition), [`siteUrl`](#siteurl), [`docsMarkdownConfig`](#docsmarkdownconfig), [`docsLocaleThemeConfig`](#docslocalethemeconfig) and navigation; the [`@uilo/cli-press`](/cli/cli-press) package provides the docs generator CLI.

## Commands

`uilo-ci` is provided by `@uilo/cli-ci`; the rule document builder command `uilo-agents-md` is provided by `@uilo/cli-agents-md`. This package provides configuration and types only.
