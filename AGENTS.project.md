# @uilo/cli-config — 子项目规则

> 共用规则与加载顺序：`docs/agents/AGENTS.md`；独立规则：`docs/agents.project/`。
> 本文件只写差异与强制项，不复制通用规则。

## 差异

- 定位：组件共享构建/测试配置与 `uilo-ci`。
- 命令：`pnpm install`、`pnpm build`、`pnpm typecheck`、`pnpm test`、`pnpm lint`

## 强制读取

- `docs/agents/core/规则体系.md`（必读：规则分层、读取顺序、归属判定）
- `docs/agents/core/架构与仓库.md`
- `docs/agents/release/发布与更新.md`
- `docs/agents/core/代码规范.md`
- `docs/agents/testing/测试框架.md`

## 强制红线

- `uilo-ci` 只编排子仓已有命令，不复制各仓 CI 逻辑。
- 修改 `defineComponentConfig` 必须同步组件仓构建验证与测试。
