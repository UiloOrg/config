# @uilo/cli-config

Uilo 前端组件共享构建与测试配置，以及统一 CI 命令 `uilo-ci`。

## 使用

```ts
// vite.config.ts
import { defineComponentConfig } from '@uilo/cli-config';

export default defineComponentConfig();
```

```bash
# 组件仓统一 CI：依次执行存在的 format:check / lint / typecheck / test / test:rules / docs:build
pnpm run ci
```

## 约定

- 组件默认入口 `src/index.ts`，只外部化 `vue`，输出单一 ESM 文件。
- 测试默认 `tests/**/*.test.ts`、Vitest Browser Mode（Playwright Chromium）；使用方需安装 `@vitest/browser` 与 `playwright`。
- `uilo-ci` 跳过当前包不存在的步骤，不重复实现子仓 CI 脚本。
