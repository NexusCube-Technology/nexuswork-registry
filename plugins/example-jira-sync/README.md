# Jira 工单联动（远程示例插件）

本条目为 NexusWork **远程 HTTP 插件**上架标准示范，展示如何通过独立 Git 索引仓库向全平台分发远程插件。

## 支持能力

- **L2 声明式富组件块**：在实体详情「外部系统联动」卡片内渲染工单状态指标（`metrics`）、关联子任务表格（`table`）与告警提示（`callout`）；
- **工作流门禁（`guard`）**：提供 `jira_issue_resolved` 门禁规则，流转至发布前自动核验关联 Jira Issue 已关闭；
- **多实例与凭据加密**：每个工作空间可绑定多个 Jira 站点，API Token 由 NexusWork 服务端 AES-256-GCM 加密存储。

## 开发自定义插件提示

在你的本地 NexusWork 仓库中，可直接调用项目级 Skill `nexuswork-plugin-dev` 快速生成远程插件服务端与 `manifest.json`，再向本仓库 `plugins/<key>/` 提交 PR 上架。
