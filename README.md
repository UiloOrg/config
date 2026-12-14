# @uilo/config

Uilo 工程配置唯一入口：构建/测试、ESLint/Stylelint/Prettier/tsconfig、规则域、组合能力，以及 `uilo-ci` 命令。规则校验命令 `uilo-rules` 由独立包 `@uilo/cli-rules` 提供。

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
// rules.config.mjs
import { component } from '@uilo/config/rules';

export default component;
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

```bash
pnpm run ci        # uilo-ci：编排当前仓已有检查
```

规则校验命令 `uilo-rules` 由 [`@uilo/cli-rules`](../rules/README.md) 提供。
