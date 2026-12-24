# OC2 MOD Manager · 官方下载网站

《胡闹厨房2》MOD 管理器的官方下载页。Vue 3 + TypeScript + Vite，支持 Cloudflare Pages 和 EdgeOne Makers。

**官方网站：[oc2modmanager.ch3ng.top](https://oc2modmanager.ch3ng.top/?lang=zh-CN)**

- 展示管理器的真实总览截图，适配桌面与手机。
- 与管理器一致，支持简体中文、繁体中文、英语、日语、韩语、德语、法语、意大利语、西班牙语（西班牙）、俄语、波兰语和葡萄牙语（巴西）。默认读取浏览器语言，手动选择会保留。
- 自动识别 Windows / macOS，Mac 分别提供 Apple Silicon 和 Intel 安装包，也可手动切换系统。
- 简体中文优先 Gitee，其余语言优先 GitHub；每个下载按钮都有 Gitee / GitCode / GitHub 渠道菜单。
- Windows 下载先打开当前语言的感谢页，再自动下载，可手动重试。也可从首页去 Microsoft Store；macOS 直接下载。
- Pages 构建时将各渠道的版本号和下载地址一起写入页面。主按钮显示推荐渠道的版本，下拉菜单显示各渠道自己的版本，浏览器直连官方附件；EdgeOne 仍在点击时查询本平台 KV，不显示版本号。
- 页脚提供 12 种语言的[隐私政策](https://oc2modmanager.ch3ng.top/privacy?lang=zh-CN)。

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

- **Cloudflare Pages**：从 GitHub 导入可在推送后自动构建 `dist-pages/`；若需要定时刷新，也可用 Direct Upload 配合 GitHub Actions。不部署 Pages Functions，也不需要 Cloudflare KV。
- **EdgeOne Makers**：使用 `edgeone.json`、`edge-functions/` 和 `dist/`；绑定 `DOWNLOADS` KV 后由 Makers 独立每日同步。
- **原 Cloudflare Worker**：`npm run deploy` 仅用于旧环境或回滚，不是 Pages 发布命令。

完整命令、Actions 变量与密钥、正式域名迁移、渠道配置及浏览器验收见 [部署与维护](docs/deployment.md)。视觉约定见 [设计说明](docs/design.md)。

## 代码结构

| 目录 | 职责 |
| --- | --- |
| `src/` | 首页、隐私页、下载控件、感谢页和多语言交互 |
| `shared/` | 12 种语言的文案、下载选择、上游地址校验和初始快照 |
| `scripts/build-pages.ts` | 复用 Release 校验，生成 Pages HTML、下载跳转和构建状态 |
| `wrangler.jsonc` / `wrangler.worker.jsonc` | Pages Direct Upload / 旧 Worker 回滚配置 |
| `worker/` | Release 解析和快照更新；旧 Worker 的路由及 KV |
| `edge-functions/` | Makers 下载路由、KV 与每日同步 |
| `tests/`、`scripts/verify-*.mjs` | 单元测试、本地与线上验收 |
