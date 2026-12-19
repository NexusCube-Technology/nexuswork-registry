## Sentry 线上异常与告警协同插件（官方正式版）

同时原生兼容 **Sentry Cloud (`https://sentry.io`)** 与企业内网 **Self-Hosted Sentry**，零多余侧栏页面，直接嵌入标准缺陷/发布看板、实体抽屉「外部联动」「上下文指令」与流转门禁弹窗。

### 核心能力

1. **降噪自动转单 + 1 Issue = 1 卡片 + 回归唤醒**：
   - 默认按需在缺陷抽屉搜索绑定 Sentry 异常；开启自动转单后，仅命中监控环境（如 `production`）、最低级别（`error/fatal`）与影响用户门槛的高优报错才自动建单（`fatal` 崩溃豁免直通）；
   - 同一报错爆发再多次也只更新原卡片（量级档位 `syncHash` 防写放大）；已修复问题在新版本 `regressed` 回归时自动推送高优唤醒通知。
2. **双边动态实体类型映射**：
   - 支持将 `Sentry Issue` 动态映射到当前空间的任意实体（研发空间映射为「缺陷」、SRE 空间映射为「线上故障单」），并按需映射级别优先级与字段。
3. **抽屉脱敏堆栈诊断 + AI 5 层 Prompt 自动注入**：
   - 在实体抽屉「外部联动」查看累计事件、影响用户、发版版本、脱敏 Top 堆栈帧与 Breadcrumbs；AI 认领缺陷时自动在「上下文指令」获得完整脱敏堆栈上下文。
4. **3 条不死锁工作流放量与验收门禁**：
   - `sentry.no_new_fatal_issues`（近窗口无新增未解 `fatal` 崩溃）
   - `sentry.linked_issues_resolved`（放行 `resolved` 与 `resolvedInNextRelease`，彻底避免发布死锁）
   - `sentry.error_rate_below_threshold`（近窗口未解决高频事件低于上限）
5. **分权 MCP 工具与安全硬红线**：
   - 开放 3 个只读工具（`search_issues` / `get_issue_latest_event` / `get_release_health`）与 1 个受控写工具（`resolve_issue_in_next_release`），**代码级永久禁止 AI 静默忽略线上故障**。
