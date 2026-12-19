## 禅道协同与无感同步插件（官方正式版）

直连禅道官方 **REST API v1（`/api.php/v1/`）**，无需在禅道服务端安装任何额外插件，原生兼容 **禅道 15.x ~ 23.x 开源版 / 企业版 / 旗舰版**。交互逻辑与 Jira 插件完全同构，零额外学习成本。

### 核心能力

1. **零侧边栏噪音的两档接入**：
   - 默认关闭自动同步，可在任意实体详情抽屉「外部联动」按需搜索绑定禅道需求（`story:ID`）、任务（`task:ID`）或缺陷（`bug:ID`），或一键反向创建到禅道；
   - 开启自动同步后，按选定的禅道产品/项目与范围过滤（进行中与待开始执行 / 仅进行中执行 / 全部未关闭事项），后台增量镜像到原生看板。
2. **双边 100% 动态实体类型映射**：
   - 点击「测试 / 刷新元数据」自动并发拉取禅道的产品、项目、执行与 6 类纯类型源（`Product / Project / Execution / Story / Task / Bug`）及常用字段；
   - 右侧动态读取当前 NexusWork 工作空间实体定义，融合为唯一一张纯类型映射表；已在抽屉绑定的实体实例自动幂等复用，不重复创建。
3. **多上级自动挂载、执行改排切边与 HTML 富文本清洗**：
   - 自动重建 `Project → Execution(迭代)`、`Execution → Story/Task/Bug` 及 `Story → Task/Bug` 关系边；禅道调整所属执行时自动平滑切换迭代边，不破坏 AI 租约与已有交付物；
   - 自动将禅道需求描述、验收标准与 Bug 复现步骤中的 HTML 清洗脱敏为干净 Markdown。
4. **4 条不死锁工作流门禁**：
   - 研发前推荐：`zentao.story_reviewed`（拦截未评审 `draft`/`reviewing` 或需求变更待确认 `changed` 态）；
   - 上线前推荐：`zentao.no_active_p1_bugs`（无未解决 S1/S2 严重缺陷）、`zentao.linked_bugs_resolved`（放行 `resolved` 已解决待 QA 验收与 `closed`，彻底避免上线死锁）；
   - 上线后归档收口推荐：`zentao.all_linked_closed`（关联需求/任务/缺陷全部已 `closed`）。
5. **AI 业务上下文自动注入与终态硬红线**：
   - 认领事项自动注入清洗脱敏后的需求规格、变更提醒与 Bug 复现步骤；
   - 开放 4 个只读 MCP 工具（`list_products_and_executions`、`list_execution_items`、`get_story`、`get_bug`）与 2 个受控写工具（`resolve_bug`、`finish_task`），且**代码级永久禁止 AI 直接 `close` 关闭任何需求或缺陷**。
