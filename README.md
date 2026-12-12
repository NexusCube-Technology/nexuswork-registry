# NexusWork 开源社区插件与套装索引仓库（nexuswork-registry）

本仓库采用去中心化 Git-Ops 索引模式，为所有 NexusWork 实例提供**远程能力插件（Plugin）**与**自包含工作空间套装（Workspace Bundle）**的统一发现与分发索引。

## 目录规范

```text
nexuswork-registry/
├── registry.yaml                # 市场元信息
├── plugins/<plugin-key>/        # 远程能力插件条目
│   ├── entry.json               # 索引元信息（必填：key / displayName / version / manifestUrl）
│   ├── manifest.json            # 可选：若 manifest 随本仓库托管，留空 entry.json 的 manifestUrl 即可自动绑定
│   └── README.md                # 可选：插件市场详情抽屉渲染的 Markdown 文档
├── bundles/<bundle-key>/        # 工作空间套装条目
│   ├── bundle.json              # 从 NexusWork 界面一键导出的标准套装 JSON
│   └── README.md                # 可选：套装蓝图介绍文档
├── market-index.json            # 由校验构建工具自动生成的市场索引入口（勿手改）
└── scripts/validate-and-build.mjs
```

## 如何在 NexusWork 中订阅本索引源

1. 打开 NexusWork 管理中心 → **插件中心** → 点击顶栏 **「索引源」** → **「添加索引源」**；
2. 选择 **独立 Git 仓库（GitHub / GitLab）**，填写本仓库地址（`https://github.com/NexusCube-Technology/nexuswork-registry`），分支填 `main`，路径填 `market-index.json`；
3. 点击 **「保存并立即校验同步」** 后，所有插件与工作空间套装会直接融合展示在插件市场中，支持一键阅读 README、校验版本兼容性并安装/升级。

## 如何提交新插件或工作空间套装（PR 流程）

### 提交工作空间套装（推荐）
1. 在你的 NexusWork 中调优好一个工作空间的实体、工作流、系统提示词与交付物规范；
2. 进入 **插件中心 → 发布 / 导入套装 → 从现有空间打包发布**，填写版本、标签与最低兼容版本后，在套装卡片点击 **「导出 JSON」** 拿到标准 `bundle.json`；
3. Fork 本仓库，在 `bundles/<bundle-key>/` 下放入 `bundle.json` 与可选的 `README.md`；
4. 运行校验并重新生成 `market-index.json`：
   ```bash
   # 方式 A：使用本仓库零依赖 Node 脚本（Node 20+）
   node scripts/validate-and-build.mjs

   # 方式 B：使用 NexusWork 官方 CLI
   nexuswork registry-build --dir .
   ```
5. 提交 Pull Request；CI 校验通过并合并后，所有订阅本索引源的实例即可自动发现你的套装。

### 提交远程能力插件
1. 在 `plugins/<plugin-key>/` 下新增 `entry.json`（填写 `key`、`displayName`、`version`、`author`、`category`、`manifestUrl`、`minPlatformVersion`）与 `README.md`；
2. 运行校验构建并提交 Pull Request。
