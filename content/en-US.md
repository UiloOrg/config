The single entry for Uilo engineering configuration: build/test, ESLint/Stylelint/Prettier/tsconfig, rule domains, composition and `uilo-ci`; `uilo-rules` is provided by the separate `@uilo/cli-rules` package.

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
