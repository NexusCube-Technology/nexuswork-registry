## Jira 协同与无感同步插件（官方正式版）

同时原生兼容 **Jira Cloud（REST v3 + ADF ↔ Markdown 双向转换）** 与 **Jira Server / Data Center（REST v2 + PAT Bearer / Basic Auth）**。

### 核心能力

1. **零侧边栏噪音的两档接入**：
   - 默认关闭自动同步，可在任意实体详情抽屉「外部联动」按需搜索绑定 Jira 工单或反向创建工单；
   - 开启自动同步后，按选定的 Jira 项目与范围过滤（活跃与规划中迭代 / 当前活跃迭代 / 托管标签 / 全部未关闭 / 自定义 JQL），后台增量镜像到原生看板。
2. **双边 100% 动态实体类型映射**：
   - 点击「测试 / 刷新元数据」自动拉取 Jira 的 `Project`、`Sprint`（Scrum 自动发现，Kanban 自动隐藏）、`Fix Version`、全部 `Issue Types`、`Priorities` 与自定义字段（自动翻译 `customfield_xxxxx`）；
   - 右侧动态读取当前 NexusWork 工作空间实体定义，融合为唯一一张「Jira 实体类型 → 当前空间实体类型」映射表；已在抽屉绑定的实体实例自动幂等复用，不重复创建。
3. **多上级自动挂载与迭代改排切边**：
   - 支持同时挂载上级 `Project / Epic` 与所属 `Sprint` 迭代容器（多父级 `CONTAINS`）以及关联发布单（`RELATES_TO`）；Jira 改排 Sprint 时自动切换迭代边，不破坏 AI 租约与已有交付物。
4. **4 条不死锁工作流门禁**：
   - 上线前推荐：`jira.no_unresolved_blockers`（无未关闭阻塞单）、`jira.subtasks_completed`（子任务全部完结）、`jira.linked_issues_ready`（关联单已达可上线就绪态，如 `QA Passed` / `Approved`）；
   - 上线后归档收口推荐：`jira.all_linked_issues_done`（关联单全部关闭）。
5. **AI 业务上下文自动注入与终态硬红线**：
   - 认领事项自动注入脱敏后的 Jira 验收标准、阻塞链、子任务进度与最新讨论；
   - 开放 3 个只读 MCP 工具（`search_issues`、`get_issue`、`list_transitions`）与 2 个受控写工具（`add_comment`、`transition_issue`），且**硬编码永久禁止 AI 直接关闭至 `Done` 终态**。
