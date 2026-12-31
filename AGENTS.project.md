# @uilo/config — 子项目规则

> 共用规则与加载顺序：`docs/agents/AGENTS.md`；独立规则：`docs/agents.project/`。
> 本文件只写差异与强制项，不复制通用规则。

## 差异

- 定位：工程配置唯一入口，含构建/测试、lint、规则域与 `composeConfig`；`uilo-ci` CLI 在独立包 `@uilo/cli-ci`，`uilo-agents-md` CLI 在独立包 `@uilo/cli-agents-md`。
- 命令：`pnpm install`、`pnpm build`、`pnpm typecheck`、`pnpm test`、`pnpm lint`

## 强制红线

- 新增配置类型或域先进入本包，再供使用方引用；禁止在子仓复制配置正文。
- 修改构建、lint 或规则配置必须同步本包测试与代表子仓验证。
- 规则默认配置 `defaultRules` 内置共享/本机非规则源（索引 `docs/reference|runbooks|records|archive/index.md` 与 `docs/*.local/index.md`）、默认预算与 `purity`；`公共规则` 源通过 inline 选择器加载 `core/task-execution` 与 `core/knowledge-capture` 并自动从扫描/按需索引排除；`defaultRulesRepo` 仅含规则源；生成索引路径自动排除出扫描。
- CI 编排 CLI 不得放回本包，只能由 `@uilo/cli-ci` 提供；规则文档构建 CLI 不得放回本包，只能由 `@uilo/cli-agents-md` 提供。
- `composeConfig` 只深合并 plain object；插件、函数、RegExp、Map、Set 必须原子替换。
