# @uilo/config

[English](https://github.com/UiloOrg/config/blob/main/README.md) | 简体中文

> 自动生成，请修改包内 `content/zh-CN.md` 后运行 `pnpm docs:gen`。

Uilo 工程配置唯一入口：构建/测试、ESLint/Stylelint/Prettier/tsconfig、规则域、组合能力与 `uilo-ci`；`uilo-rules` 由独立包 `@uilo/cli-rules` 提供。

- 分类：工具
- 起始版本：0.2.0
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

```bash
pnpm run ci        # uilo-ci：编排当前仓已有检查
```

规则校验命令 `uilo-rules` 由 `@uilo/cli-rules` 提供。

## API

### 函数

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
| `options?` | `ComponentConfigOptions` | `{}`   | —    |

**返回值**：`UserConfig`

#### `defineLibraryConfig`

```ts
defineLibraryConfig(options?: LibraryConfigOptions): UserConfig
```

函数与 hooks 的统一测试配置；构建由子仓 tsc 或 Vite 自行选择。

| 参数       | 类型                   | 默认值 | 说明 |
| ---------- | ---------------------- | ------ | ---- |
| `options?` | `LibraryConfigOptions` | `{}`   | —    |

**返回值**：`UserConfig`

#### `defineTokensConfig`

```ts
defineTokensConfig(options?: TokensConfigOptions): UserConfig
```

tokens 样式库的统一 Vite 构建与测试配置。

| 参数       | 类型                  | 默认值 | 说明 |
| ---------- | --------------------- | ------ | ---- |
| `options?` | `TokensConfigOptions` | `{}`   | —    |

**返回值**：`UserConfig`

#### `defineVitestConfig`

```ts
defineVitestConfig(options?: VitestConfigOptions): UserConfig
```

独立 Vitest 配置，供保留 vitest.config.ts 的子仓使用。

| 参数       | 类型                  | 默认值 | 说明 |
| ---------- | --------------------- | ------ | ---- |
| `options?` | `VitestConfigOptions` | `{}`   | —    |

**返回值**：`UserConfig`

### 类型定义

#### `TestConfig`

Vitest 配置片段。

```ts
Record<string, unknown>;
```

#### `BaseConfigOptions`

构建配置的公共选项。

| 字段             | 类型                                                 | 默认值 | 说明                                                             |
| ---------------- | ---------------------------------------------------- | ------ | ---------------------------------------------------------------- |
| `entry?`         | `string`                                             | `—`    | 库入口，默认当前工作目录下的 src/index.ts。                      |
| `external?`      | `string[]`                                           | `—`    | 额外外部化依赖；基础依赖、运行时依赖与自动注入的依赖会自动合并。 |
| `testInclude?`   | `string[]`                                           | `—`    | 测试匹配，默认 tests/**\/*.test.ts。                             |
| `injectImports?` | `string[]`                                           | `—`    | 入口自动注入的副作用导入；默认由具体配置决定。                   |
| `vite?`          | `UserConfig \| ((config: UserConfig) => UserConfig)` | `—`    | 自定义 Vite 配置；对象会与基础配置合并，函数接收基础配置。       |
| `test?`          | `TestConfig \| ((config: TestConfig) => TestConfig)` | `—`    | 自定义 Vitest 配置；对象会与基础配置合并，函数接收基础配置。     |

#### `ComponentConfigOptions`

组件构建配置。

```ts
BaseConfigOptions;
```

#### `LibraryConfigOptions`

函数与 hooks 库配置。

```ts
BaseConfigOptions;
```

#### `TokensConfigOptions`

tokens 样式库配置。

```ts
BaseConfigOptions;
```

#### `VitestConfigOptions`

独立 Vitest 配置。

| 字段            | 类型                                                 | 默认值 | 说明                                                         |
| --------------- | ---------------------------------------------------- | ------ | ------------------------------------------------------------ |
| `testInclude?`  | `string[]`                                           | `—`    | 测试匹配，默认 tests/**\/*.test.ts。                         |
| `test?`         | `TestConfig \| ((config: TestConfig) => TestConfig)` | `—`    | 自定义 Vitest 配置；对象会与基础配置合并，函数接收基础配置。 |
| `optimizeDeps?` | `UserConfig['optimizeDeps']`                         | `—`    | 额外预构建依赖，会与默认值合并。                             |
| `plugins?`      | `PluginOption[]`                                     | `—`    | 额外插件，追加在默认 Vue 插件之后。                          |
| `vite?`         | `UserConfig \| ((config: UserConfig) => UserConfig)` | `—`    | 自定义 Vite 配置；对象会与基础配置合并，函数接收基础配置。   |
