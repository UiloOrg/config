# @uilo/config — 子项目规则

> 共用规则与加载顺序：`docs/agents/AGENTS.md`；独立规则：`docs/agents.project/`。
> 本文件只写差异与强制项，不复制通用规则。

## 差异

- 定位：工程配置唯一入口，含构建/测试、lint、规则域、`composeConfig` 与 `uilo-ci`；`uilo-rules` CLI 在独立包 `@uilo/cli-rules`。
- 命令：`pnpm install`、`pnpm build`、`pnpm typecheck`、`pnpm test`、`pnpm lint`

## 强制红线

- 新增配置类型或域先进入本包，再供使用方引用；禁止在子仓复制配置正文。
- `uilo-ci` 只编排子仓已有命令，不复制各仓 CI 逻辑。
- 修改构建、lint 或规则配置必须同步本包测试与代表子仓验证。
- 规则校验 CLI 不得放回本包，只能由 `@uilo/cli-rules` 提供。
- `composeConfig` 只深合并 plain object；插件、函数、RegExp、Map、Set 必须原子替换。
