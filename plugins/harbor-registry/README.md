# Harbor（NexusWork 官方开源插件）

> 面向 **NexusWork** 人机协同研发平台的官方开源 Harbor 容器镜像插件（`harbor_registry`），零改动平台源码、100% 领域无关，统一收口于实体详情抽屉的 **「外部联动」** 卡片。

## 核心能力

1. **仓库级绑定与自动继承**：在任意父实体（如项目）的「外部联动 → Harbor」中搜索并多选绑定 1 个或多个 Harbor 仓库（兼容多层嵌套仓库路径 `project/team/service`），子实体通过 `InheritedLinks` 自动继承，并通过原生多资源胶囊切换。
2. **插件设置可配置镜像 Tag 匹配策略**：支持 6 种模式适配不同团队 CI 规范：
   - `auto`（默认）：自动综合匹配（Commit Hash → 版本号 → 分支名）
   - `commit_sha`：按 Commit Hash 匹配（原生兼容内置 GitLab 插件回写的多仓 `发布基线SHA` 格式及镜像 OCI `org.opencontainers.image.revision` 注解）
   - `branch`：按分支名归一化（`/` → `-` / `_`）匹配
   - `version`：按版本号精确或前缀匹配
   - `template`：按自定义模板（如 `dev-{{short_sha}}`、`{{branch_slug}}-{{short_sha}}`、`v{{version}}*`）匹配
   - `pin_only`：仅以抽屉内「关联指定镜像」手动钉选结果为准
3. **一键手动关联指定镜像**：任意模式下均可在抽屉内点击 **「关联指定镜像」** 选择仓库中的具体 Tag，通过平台原生 `AttributeUpdates` 增量写回当前实体属性（支持多仓库共存，优先级高于自动匹配）。
4. **客观透明的镜像事实与只读安全扫描参考**：
   - 主视图「镜像与 Tag」展示完整镜像引用、短 Digest、体积、架构、推送时间与扫描概览徽标（扫描进行中自动开启前端 10 秒轮询）；
   - 「安全扫描」分组纯只读列出 CVE 报告供评估参考，**绝不在业务需求 Prompt 中诱导 AI 擅自修改基础镜像**；5 层 Prompt 仅注入客观的镜像坐标与交付事实。
5. **通用 Go-Cordis 门禁与只读优先 MCP 工具**：
   - 主门禁 `harbor.artifact_exists`（关联镜像已推仓就绪）；
   - 可选门禁 `harbor.scan_passed`（供强合规团队按需在指定流转节点启用）；
   - MCP 工具：`list_artifacts`（只读）、`get_artifact_detail`（只读）、`trigger_scan`（默认关闭，绝不提供删除镜像等破坏性写操作）；
   - 原生支持 Harbor `PUSH_ARTIFACT` / `SCANNING_COMPLETED` / `SCANNING_FAILED` Webhook（兼容 Default 与 CloudEvents 双格式）。

## 快速部署

### 方式一：通过 NexusWork 开源社区市场一键安装（推荐）
在 NexusWork **管理中心 → 插件中心 → 插件市场** 中找到 **Harbor**，点击一键安装，填入 Harbor 地址与最小权限 Robot Account 即可。

### 方式二：容器运行（Podman / Docker）
```bash
podman run -d --name nexuswork-plugin-harbor -p 8080:8080 \
  ghcr.io/nexuscube-technology/nexuswork-plugin-harbor:1.0.0
```

## 本地开发与测试

```bash
go vet ./...
go test -race -count=1 ./...
go run ./cmd/harbor-plugin
```
