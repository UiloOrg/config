# @uilo/cli-config

Uilo 前端组件共享构建与测试配置，以及统一 CI 命令 `uilo-ci`。

## 使用

```ts
// 组件：Vue 组件、样式与 tokens 注入
import { defineComponentConfig } from '@uilo/cli-config';

export default defineComponentConfig();
```

```ts
// 函数 / hooks 库
import { defineLibraryConfig } from '@uilo/cli-config';

export default defineLibraryConfig();
```

```ts
// tokens / 样式库
import { defineTokensConfig } from '@uilo/cli-config';

export default defineTokensConfig();
```

```ts
// 仅保留独立 vitest.config.ts 的子仓
import { defineVitestConfig } from '@uilo/cli-config';

export default defineVitestConfig();
```

```bash
# 组件仓统一 CI：依次执行存在的 format:check / lint / typecheck / test / test:rules / docs:build
pnpm run ci
```

## 统一约定

- 组件默认入口 `src/index.ts`，输出单一 ESM 文件。
- `vue`、`dependencies`、`peerDependencies` 全部外部化并保留 `import`；`@uilo/*` 作为内部运行时依赖始终外部化。
- 组件入口默认注入 `@uilo/kit-style/style.css`；入口已有同款导入时跳过。注入项同时加入 external，不会打进组件产物。
- 测试默认 `tests/**/*.test.ts`、Vitest Browser Mode（Playwright Chromium）；使用方需安装 `@vitest/browser` 与 `playwright`。
- `uilo-ci` 跳过当前包不存在的步骤，不重复实现子仓 CI 脚本。

## 自定义配置

`defineComponentConfig`、`defineLibraryConfig`、`defineTokensConfig` 都支持：

- `entry`：覆盖入口。
- `external`：追加外部依赖；基础依赖、运行时依赖与自动注入项会自动合并。
- `injectImports`：覆盖入口注入列表，传 `[]` 关闭。
- `vite`：对象与基础 Vite 配置合并，或传函数接管。
- `test`：对象与基础 Vitest 配置合并，或传函数接管。

`defineVitestConfig` 额外支持 `optimizeDeps` 与 `plugins`。
