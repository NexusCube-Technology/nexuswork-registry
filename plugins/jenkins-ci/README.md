## Jenkins

在实体详情的 **「外部联动」** 卡片中接入 Jenkins，交互方式与 GitLab 流水线保持一致，零多余侧栏菜单，适用于研发、运维、数据等任意工作空间。

### 核心能力

1. **绑定与继承**：在父实体（或任意实体）抽屉搜索并绑定 1 个或多个 Jenkins Job（支持多层 Folder 与多资源胶囊切换），子实体通过 `InheritedLinks` 自动继承。
2. **按分支自动隔离，多任务并行不串台**：
   - 支持 **Multibranch Pipeline**，按实体分支属性精准定位分支子任务；
   - 支持 **单 Job 参数化构建 / Git 构建**，按构建参数与 `lastBuiltRevision` 分支自动筛选属于当前实体的构建记录。
3. **失败日志清洗脱敏**：构建失败时自动提取 `consoleText` 尾部关键报错（去除 ANSI 码并脱敏密钥），在抽屉「失败日志」Tab 展示并通过 `prompt_context` 自动注入给 AI。
4. **参数化构建与自动追踪**：自动识别普通 `/build` 与参数化 `/buildWithParameters`，兼容 API Token 免 CSRF 与密码自动换取 `Jenkins-Crumb`；构建进行中自动触发前端 10 秒轮询追踪。
5. **通用门禁与分权 MCP**：提供 `jenkins.last_build_success`（支持 `jobPattern` 过滤）与 `jenkins.no_running_build` 两条门禁，以及 3 个只读 + 1 个受控写 MCP 工具（默认禁 AI 触发，开启后也受生产 Job 正则黑名单硬拦截）。
