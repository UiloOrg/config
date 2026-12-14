# @uilo/config

English | [简体中文](https://github.com/UiloOrg/config/blob/main/README.zh-CN.md)

> Auto-generated. Edit `content/zh-CN.md` in this package, then run `pnpm docs:gen`.

The single entry for Uilo engineering configuration: build/test, ESLint/Stylelint/Prettier/tsconfig, rule domains, composition and `uilo-ci`; `uilo-rules` is provided by the separate `@uilo/cli-rules` package.

- Category: Tools
- Since: 0.2.0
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

```bash
pnpm run ci        # uilo-ci: orchestrate the checks already present in this repo
```

The `uilo-rules` command is provided by `@uilo/cli-rules`.

## API

### Functions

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
| `options?` | `ComponentConfigOptions` | `{}`    | —           |

**Returns**：`UserConfig`

#### `defineLibraryConfig`

```ts
defineLibraryConfig(options?: LibraryConfigOptions): UserConfig
```

| Parameter  | Type                   | Default | Description |
| ---------- | ---------------------- | ------- | ----------- |
| `options?` | `LibraryConfigOptions` | `{}`    | —           |

**Returns**：`UserConfig`

#### `defineTokensConfig`

```ts
defineTokensConfig(options?: TokensConfigOptions): UserConfig
```

| Parameter  | Type                  | Default | Description |
| ---------- | --------------------- | ------- | ----------- |
| `options?` | `TokensConfigOptions` | `{}`    | —           |

**Returns**：`UserConfig`

#### `defineVitestConfig`

```ts
defineVitestConfig(options?: VitestConfigOptions): UserConfig
```

| Parameter  | Type                  | Default | Description |
| ---------- | --------------------- | ------- | ----------- |
| `options?` | `VitestConfigOptions` | `{}`    | —           |

**Returns**：`UserConfig`

### Type definitions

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
