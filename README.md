# OC2 MOD Manager · 官方下载网站

《胡闹厨房2》MOD 管理器的官方下载页。Vue 3 + TypeScript + Vite，支持 Cloudflare Pages 和 EdgeOne Makers。

**官方网站：[oc2modmanager.ch3ng.top](https://oc2modmanager.ch3ng.top/?lang=zh-CN)**

- 展示管理器的真实总览截图，适配桌面与手机。
- 支持简体中文、繁体中文、English、日本語、한국어；默认读取浏览器语言，手动选择会保留。
- 自动识别 Windows / macOS，Mac 分别提供 Apple Silicon 和 Intel 安装包，也可手动切换系统。
- 简体中文优先 Gitee，其余语言优先 GitHub；每个下载按钮都有 Gitee / GitCode / GitHub 渠道菜单。
- Windows 下载先打开五语感谢页，再自动下载，可手动重试。也可从首页去 Microsoft Store；macOS 直接下载。
- 页面不显示版本号。Pages 在构建时生成下载地址，浏览器直连官方附件；EdgeOne 在点击时查询本平台 KV。上游临时失败会保留各渠道最后一次有效地址。
- 页脚提供五语[隐私政策](https://oc2modmanager.ch3ng.top/privacy?lang=zh-CN)。

管理器项目：[CH3NGYZ/Overcooked-2-MOD-Manager](https://github.com/CH3NGYZ/Overcooked-2-MOD-Manager)。网站源码与管理器独立维护。

## 本地运行

需要 Node.js **24.11.0 或更高版本**、npm。

```sh
npm ci
npm test
npm run build:pages
npm run dev:pages
```

打开 `http://127.0.0.1:8788`，验证 Pages 的静态首页、隐私页、感谢页、直连下载和兼容旧下载链接的 302。`npm run build:pages` 会读取公开 Release 元数据，不下载安装包。

开发 Vue 界面时仍可用 `npm run dev` 热更新；此模式的 `/download` 代理到另一个终端运行的 `npm run dev:worker`（本地 KV，不接生产）。`npm run build` 只生成普通站点产物 `dist/`，用于 EdgeOne 和旧 Worker，不生成 Pages 下载地址。

## 部署

- **Cloudflare Pages**：以 `dist-pages/` 做 Direct Upload；用 GitHub Actions 每 15 分钟构建，仅在产物变化时上传。不部署 Pages Functions，也不需要 Cloudflare KV。首发后可在 Actions 中手动触发更新。
- **EdgeOne Makers**：使用 `edgeone.json`、`edge-functions/` 和 `dist/`；绑定 `DOWNLOADS` KV 后由 Makers 独立每日同步。
- **原 Cloudflare Worker**：`npm run deploy` 仅用于旧环境或回滚，不是 Pages 发布命令。

完整命令、Actions 变量与密钥、正式域名迁移、渠道配置及浏览器验收见 [部署与维护](docs/deployment.md)。视觉约定见 [设计说明](docs/design.md)。

## 代码结构

| 目录 | 职责 |
| --- | --- |
| `src/` | 首页、隐私页、下载控件、感谢页和多语言交互 |
| `shared/` | 五语文案、下载选择、上游地址校验和初始快照 |
| `scripts/build-pages.ts` | 复用 Release 校验，生成 Pages HTML、下载跳转和构建状态 |
| `wrangler.jsonc` / `wrangler.worker.jsonc` | Pages Direct Upload / 旧 Worker 回滚配置 |
| `worker/` | Release 解析和快照更新；旧 Worker 的路由及 KV |
| `edge-functions/` | Makers 下载路由、KV 与每日同步 |
| `tests/`、`scripts/verify-*.mjs` | 单元测试、本地与线上验收 |
