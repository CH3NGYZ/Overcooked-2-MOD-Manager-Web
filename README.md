# OC2 MOD Manager · 官方下载网站

《胡闹厨房2》MOD 管理器的官方下载页。Vue 3 + TypeScript + Vite，支持 Cloudflare Workers Static Assets 与 EdgeOne Makers；Cloudflare Worker 提供安装包跳转和定时版本同步。

**官方网站：[oc2modmanager.ch3ng.top](https://oc2modmanager.ch3ng.top/?lang=zh-CN)**

Cloudflare 默认地址：[oc2-mod-manager-web.ch3ng.workers.dev](https://oc2-mod-manager-web.ch3ng.workers.dev)。

- 使用管理器的真实总览截图，适配桌面与手机。
- 支持简体中文、繁体中文、English、日本語、한국어；默认读取浏览器语言，手动选择会保留。
- 自动识别 Windows / macOS，Mac 分别提供 Apple Silicon 和 Intel 安装包，也可手动切换系统。
- 简体中文默认 Gitee，其余语言默认 GitHub；每个下载按钮均有 Gitee / GitCode / GitHub 渠道菜单。
- Windows 下载先打开五语感谢页，再从所选渠道启动安装包下载；页面提供 Edge 下载提示和手动重试。也可在首页直接前往 Microsoft Store。macOS 仍直接下载。
- 页面不显示版本号，也不在加载时查询 KV。点击下载后由对应平台从自己的 KV 读取最新快照并跳转；Cloudflare 每 15 分钟更新，EdgeOne 每天独立更新。
- 保留各渠道最后一次有效版本；临时同步失败仍可下载，管理器启动后自行检测更新。
- 页脚提供五语[隐私政策](https://oc2modmanager.ch3ng.top/privacy?lang=zh-CN)，声明管理器不会上传任何个人文件，用户主动上传地图的情况除外；列明作者 Azhe是阿哲 及联系邮箱。

管理器项目：[CH3NGYZ/Overcooked-2-MOD-Manager](https://github.com/CH3NGYZ/Overcooked-2-MOD-Manager)。网站源码与管理器独立维护。

## 本地运行

需要 Node.js **24.11.0 或更高版本**、npm。代码和测试直接使用 Node 的原生 TypeScript 支持。

```sh
npm ci
npm test
npm run build
npm run dev:worker
```

打开 `http://127.0.0.1:8787`，可验证完整 Worker、静态资源和本地 KV。此模式不会读写生产 KV。

开发 Vue 界面时，保持 Worker 运行，再另开终端执行 `npm run dev`，获得 Vite 热更新。下载请求代理到本地 Worker；运行时环境变量和 HTML 注入以 Worker 页面为准。

## 部署

```sh
npx wrangler whoami
npm run deploy
```

Worker 名称为 `oc2-mod-manager-web`，`DOWNLOADS` KV 已创建并在配置中固定 namespace ID。仓库内置已核验的 `2.1.1` 下载快照，生产 KV 为空也能立即提供下载。

要通过 GitHub 自动部署，在 Cloudflare 的 **Workers & Pages** 中把本仓库连接到该 **Worker**，生产分支选 `main`，构建命令 `npm run build`，部署命令 `npx wrangler deploy`。这是 Workers 项目，不是只上传 `dist` 的静态 Pages 项目；仅部署静态文件会缺失版本同步和下载接口。

EdgeOne Makers 使用仓库内的 `edgeone.json` 和 `edge-functions/` 路由。将 KV 命名空间绑定为 `DOWNLOADS` 后，由 Makers 自己的每日定时任务读取 Release 并更新 EdgeOne KV，与 Cloudflare KV 相互独立。

完整设置、两个平台的 KV 绑定与同步、渠道变量、可选 API Token、自定义域名与故障排查见 [部署与维护](docs/deployment.md)。

## 验证

```sh
npm ci
npm test
npm run build
npm run check:deploy
```

保持本地 Worker 运行后，可执行：

```sh
npm run verify:worker -- --sync
npm run verify:ui
```

浏览器验收使用 Playwright Chromium；未安装 Chromium 时尝试本机 Edge，也可运行 `npx playwright install chromium`。覆盖五语 × 六种宽度、Windows 感谢页与商店入口、Mac 双架构、移动设备、语言偏好、菜单键盘操作与可访问性。自动化验证 Worker 跳转后用测试附件触发浏览器下载，不运行安装包。截图和测量数据位于不入库的 `artifacts/`。

设置 `SITE_URL` 可验收线上站点；`--sync` 仅允许访问本地 Wrangler 的定时器测试入口，不对外暴露强制同步接口。

## 代码结构

| 目录 | 职责 |
| --- | --- |
| `src/components/` | 首页、隐私政策、产品截图、功能、FAQ、导航和页脚 |
| `src/components/download/` | 系统选择、双架构下载、渠道菜单与焦点交互 |
| `src/composables/useLocale.ts` | 浏览器语言、手动偏好和页面元信息 |
| `shared/messages/` | 按文案领域集中维护五语；同一 key 的译文放在一起 |
| `shared/downloads.ts` | 前后端共用的目标、渠道、版本选择和排序规则 |
| `shared/sources.ts` | 官方仓库、附件名及下载地址白名单 |
| `shared/initial-downloads.ts` | 首次部署及 KV 失败时使用的内置快照 |
| `worker/` | 路由、HTML 数据注入、上游适配、KV 与 Cron |
| `edge-functions/` | EdgeOne Makers 下载路由、绑定 KV 和每日同步 |
| `tests/` | Node 原生测试，覆盖规则与 Worker 真实处理函数 |
| `scripts/` | 本地 / 线上浏览器与 Worker 验收 |

视觉约定见 [设计说明](docs/design.md)。
