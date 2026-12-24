# Cloudflare Pages 与 EdgeOne 部署维护

## 架构

| | Cloudflare Pages | EdgeOne Makers |
| --- | --- | --- |
| 站点产物 | `npm run build:pages` → `dist-pages/` | `npm run build` → `dist/` |
| 页面 | `/`、`/thanks`、`/privacy` 均为 Pages 静态 HTML | Makers 托管 Vue 页面 |
| 下载 | 页面直连上游官方附件；旧 `/download/…` 由 Pages `_redirects` 返回 302 | Edge Function 读取 Makers 的 `DOWNLOADS` KV 后返回 302 |
| 更新 | Git 集成随网站仓库推送构建；也可用 Direct Upload 配合 GitHub Actions 每 15 分钟刷新 | Makers 每天北京时间 02:00 同步本平台 KV |

Pages 不部署 Functions、`_worker.js` 或 KV 绑定。浏览器不查询 Release API，也不需要额外请求下载清单。Windows 仍先打开 `/thanks?channel=…&lang=…&start=1`，感谢页从自身 HTML 中取得链接并在 iframe 中启动下载，不经本站下载接口。macOS 按钮直接打开官方附件。构建将版本号和下载地址从同一份 Release 快照写入 HTML，主按钮显示推荐渠道的版本，下拉菜单显示各渠道的版本。

## 首次部署到 Pages

如果使用 **Connect to Git**，选择 `main` 为生产分支，框架预设选 Vue，构建命令覆写为 `npm run build:pages`，输出目录为 `dist-pages`，根目录留空，设置 `NODE_VERSION=24.11.0`。网站仓库推送会触发构建，不需要配置 Actions API Token；上游管理器单独发布 Release 不会触发构建。

如果需要由 GitHub Actions 定时刷新，按以下步骤使用 Direct Upload：

1. 在 Cloudflare **Workers & Pages → Create application → Pages** 新建 **Direct Upload** 项目，生产分支设为 `main`。以下以 `oc2-mod-manager-web` 为项目名，实际以控制台为准。
2. 从仓库根目录执行首发，先不设置 `PAGES_SITE_URL`：

   ```sh
   npm ci
   npm test
   npx wrangler whoami
   npm run build:pages
   npm run deploy:pages -- --project-name oc2-mod-manager-web
   ```

   如尚未登录，先执行 `npx wrangler login`。`deploy:pages` 使用根目录 `wrangler.jsonc`；旧 Worker 的域名、KV 和 Cron 单独保存在 `wrangler.worker.jsonc` 中。首次构建请求 Release 来生成地址；拉取失败的渠道使用内置的已验证初始地址。
3. 用实际的 `*.pages.dev` 生产地址验收首页、Windows 感谢页，以及三渠道的安装包下载。可检查 `/_release-state.json` 返回 200；该文件只包含公开附件信息和构建指纹，供下一次构建保留上一次有效地址，前端不加载它。
4. 预览验证后，再迁移正式域名 `oc2modmanager.ch3ng.top`：先移除旧 Worker 上占用该域名的 **Custom Domain / Route**，再在 Pages 项目 **Custom domains** 添加同一域名，等待 DNS 和证书生效。不要只手工改 CNAME。确认正式域名正常后，若不再使用旧 Worker，在控制台停用旧 Cron 和 Cloudflare Git 构建，避免它继续运行或重新抢占域名。保留旧 Worker 可作为回滚，但旧 `workers.dev` 地址不自动迁移。

官方参考：[Direct Upload 与 CI](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/) · [Pages 自定义域名](https://developers.cloudflare.com/pages/configuration/custom-domains/)

## 配置每 15 分钟更新

在 GitHub 仓库 **Settings → Secrets and variables → Actions** 设置：

| 类型 | 名称 | 值 |
| --- | --- | --- |
| Variable | `PAGES_PROJECT_NAME` | 实际 Pages 项目名 |
| Variable | `PAGES_SITE_URL` | 首发成功的 `https://<实际子域名>.pages.dev` 生产 URL，不用预览 URL |
| Variable | `CLOUDFLARE_ACCOUNT_ID` | 项目所在账户 ID |
| Secret | `CLOUDFLARE_API_TOKEN` | 该账户的 `Cloudflare Pages: Edit` Token |

`.github/workflows/pages.yml` 在 `main` 推送、UTC 每小时 `07/22/37/52` 分和 **Actions → Cloudflare Pages → Run workflow** 时构建。三种触发使用同一入口；手动运行可刷新附件，不需要开放 HTTP 接口。工作流从生产 Pages 读取上次有效状态；读取失败或状态非法时停止，不用旧兜底覆盖线上。每个渠道的上游故障不会覆盖那个渠道最后一次有效地址。新产物与生产指纹一致则不上传，Cloudflare Pages 继续使用上一版缓存。

15 分钟是计划间隔，GitHub Actions 高负载时可能延迟或漏跑；私有仓库的托管 runner 需留意 Actions 分钟额度（每月约 2,900 次定时执行）。公网 Pages 访问不占 Workers 请求额度，后台构建用 GitHub Actions，不消耗 Pages 的 Git 构建名额。若公开仓库长期没有活动，也要留意 GitHub 对计划任务的自动停用。

官方参考：[GitHub Actions schedule](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) · [Pages 静态缓存](https://developers.cloudflare.com/pages/configuration/serving-pages/) · [Pages 计费](https://developers.cloudflare.com/pages/functions/pricing/)

### 渠道配置和上游凭据

`DOWNLOAD_CHANNEL_ORDER_ZH_CN`（默认 `gitee,gitcode,github`）和 `DOWNLOAD_CHANNEL_ORDER_DEFAULT`（默认 `github,gitcode,gitee`）可作为 GitHub Actions Variables 传给 Pages 构建。两者都必须是三个渠道的完整排列。简中推荐只在可用的同版本渠道中按配置排序；其他语言用默认顺序。旧的静态 `/download/<目标>/latest` 链接无法按语言匹配，使用默认推荐；网页按钮仍按用户语言选址。显式渠道链接继续对应各自渠道。

GitHub 和 Gitee 使用公开 API，可选 Actions Secrets `RELEASE_GITHUB_TOKEN`、`RELEASE_GITEE_TOKEN`（构建环境变量为 `GITHUB_TOKEN`、`GITEE_TOKEN`）。GitCode 只使用官方 V5 `releases/latest` 接口获取正式版 tag 和附件，不请求网页接口；如果遇到匿名限流，可以在 Pages 的构建环境中配置 `GITCODE_TOKEN`，或给 Actions 配置 `RELEASE_GITCODE_TOKEN`。只授予最小读取权限，不把 Token 写进仓库、HTML 或下载链接。GitCode 请求或校验失败时，日志记录失败阶段和原因，下载继续使用已有快照（未配置 `PAGES_SITE_URL` 的 Pages 构建使用内置初始快照）。

## EdgeOne Makers

Makers 仍使用 `edgeone.json`、`edge-functions/` 和普通 `npm run build`。导入仓库后将命名空间绑定为 `DOWNLOADS`；预览环境如要使用独立快照，需要在对应环境绑定。首页和感谢页不读 KV；点击下载时读取 EdgeOne 的 `downloads_v1`，无记录时使用内置快照。

Makers 每天北京时间 02:00 向 `/api/cron/sync` 发送 POST，函数有 23 小时冷却。EdgeOne 自行读取上游并更新自己的 KV，不依赖 Cloudflare Pages、GitHub Actions 或 Cloudflare Worker。若需要调整 EdgeOne 的渠道排序和上游 Token，在 EdgeOne 环境配置中单独修改。

## 本地验收和旧 Worker 回滚

```sh
npm test
npm run build:pages
npm run dev:pages
```

Pages 预览地址是 `http://127.0.0.1:8788`。在另一个 PowerShell 中运行浏览器验收：

```powershell
$env:SITE_MODE = 'pages'
npm run verify:ui
Remove-Item Env:SITE_MODE
```

设置 `SITE_URL` 可复用同一个验收到 `*.pages.dev` 或正式域名。浏览器测试会用测试附件替换官方安装包，不执行安装程序。截图和数据在 `artifacts/`。

原 Worker 的配置（现为 `wrangler.worker.jsonc`）和部署命令保留为回滚入口；`npm run build`、`npm run dev:worker`、`npm run check:deploy` 仍可用于本地验收。`npm run deploy` 会重新部署旧 Worker 及其正式域名路由，迁移到 Pages 后不要把它用作日常发布命令。需要回滚域名时，先解除 Pages 自定义域名，再恢复旧 Worker 路由。
