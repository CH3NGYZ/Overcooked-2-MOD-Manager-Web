# Cloudflare 与 EdgeOne 部署与维护

## 架构

```text
浏览器 ── GET / ───────────────────────────── 静态页面
浏览器 ── /download/目标/渠道 ── 当前平台函数 ── 读当前平台 KV ── 302 ── 官方安装包
Cloudflare Cron（15 分钟） ───── Worker ── 官方 Release 元数据 ── 写 Cloudflare KV
EdgeOne schedule（每天） ─ Edge Function ── 官方 Release 元数据 ── 写 EdgeOne KV
```

首页、切换语言和展开渠道菜单不读取 KV，也不查询上游 Release API。用户点击下载后，平台函数才读取该平台 KV 并返回官方附件的 302 跳转。

下载目标固定为 `windows-x64`、`macos-arm64`、`macos-x64`，渠道固定为 `gitee`、`gitcode`、`github`。下载接口只接受这些组合，只跳转到 `shared/sources.ts` 登记的官方仓库附件，不接受任意 URL。

Cloudflare KV key 是 `downloads:v1`；EdgeOne KV key 是 `downloads_v1`，使用 EdgeOne 支持的字母、数字和下划线。两个命名空间各自保存快照，不跨平台复制。GitHub 稳定 Release 是最新版基准；推荐按钮优先选择同版本的可用渠道。三个安装包不完整、预发布、HTML 验证页或非法地址不会替换有效快照。

GitHub API 不可用时，服务端会读取官方 `/releases/latest` 跳转来确定稳定 tag，再从该 Release 的公开附件列表提取真实安装包地址；仍须三个安装包完整且通过同一地址校验。这个回退不需要 API Token，也不把 Token 传到网页。Gitee API 不可用时，服务端会尝试 GitHub 当前 tag 的 Gitee 官方 Release 页面 JSON，同样不传 Token。GitCode 读取官方 AtomGit API，下载可能使用 `atomgit.com` 或 `gitcode.com`，界面统一标为 GitCode。

## 首次使用 Wrangler 部署

在仓库根目录执行：

```sh
npm ci
npx wrangler login
npx wrangler whoami
npm test
npm run deploy
```

已经登录时无需再次 `login`。正式网站为 <https://oc2modmanager.ch3ng.top>，Cloudflare 默认地址为 <https://oc2-mod-manager-web.ch3ng.workers.dev>。生产自定义域名路由和 KV namespace ID 已固定在 `wrangler.jsonc`，后续部署保留同一域名与 namespace。namespace ID 不是密钥。

如果复制项目到另一个 Cloudflare 账号，先移除或替换 `routes` 中的域名，再移除配置里的 namespace ID，让 Wrangler 自动创建本账号的资源；再把部署结果中的新 ID 填回配置。不要误用其他账号的 namespace ID。

`wrangler.jsonc` 已配置静态资源绑定 `ASSETS`、KV 绑定 `DOWNLOADS` 和 `*/15 * * * *` 定时任务。首页和下载接口优先执行 Worker，图片和 Vite 资源直接走 Static Assets。

首次访问可立即使用内置 `2.1.1` 快照；Cron 首次执行后写入当前版本。新 Cron 的分发可能需要约 15 分钟，不依赖访问者触发同步，也不需要访客等待同步完成。

## 连接 GitHub 自动部署

1. 打开 Cloudflare **Workers & Pages → oc2-mod-manager-web → Settings → Builds**，连接 `CH3NGYZ/Overcooked-2-MOD-Manager-Web`。若从创建应用入口进入，选择 **Workers / Import a repository**，不要选择只托管静态文件的 Pages。
2. 根目录选仓库根，生产分支选 `main`。
3. 构建命令：`npm run build`。
4. 部署命令：`npx wrangler deploy`。安装依赖使用仓库提交的 `package-lock.json`。
5. 在构建环境变量中设置 `NODE_VERSION=24.13.0`，或更新的 Node 24 版本。运行时变量在 Worker 的 **Variables & Secrets** 中配置，不是前端 `VITE_*` 变量。
6. 保留已有 `DOWNLOADS` namespace ID。先查看预览，再触发生产构建；后续 `main` 提交会按 Cloudflare 的 Git 集成部署。

Wrangler 直接部署已可独立上线；连接 GitHub 是后续自动构建方式，不能把“源码已推送”和“Cloudflare 已连接 Git”混为同一状态。

## EdgeOne Makers

项目根目录的 `edgeone.json` 配置 `npm ci`、`npm run build`、`dist`、Node.js `24.11.0` 和每日定时同步。在 Makers 导入同一 Git 仓库后，创建 KV 命名空间，并在生产项目的 **KV 存储** 中绑定为 `DOWNLOADS`。EdgeOne Functions 按绑定变量名直接访问 KV 全局变量，代码中的 `edge-functions/env.ts` 使用 `DOWNLOADS` 全局绑定，传入的 `env.DOWNLOADS` 只作为本地测试回退。预览环境若绑定独立命名空间，需要等该环境自己的定时任务写入快照。

页面加载不会读取 KV，也不会把版本号写进 HTML。点击主下载按钮会请求 `/download/<目标>/latest`，EdgeOne Function 从自己的 `DOWNLOADS` KV 读取快照、按语言选择最新可用渠道，再跳转到官方安装包。渠道菜单里的每个渠道也会在点击时从同一个 KV 读取对应地址。

Makers 的定时任务每天北京时间 02:00 调用 `/api/cron/sync`。Edge Function 自己请求 Release 元数据，校验后写入 EdgeOne KV；Cloudflare 的 15 分钟 Cron 独立更新 Cloudflare KV，不需要设置跨平台 Token 或同步 URL。EdgeOne KV 尚无快照时，下载端会使用代码内置的初始快照。同步路由通过 KV 时间戳限制为每 23 小时最多执行一次，为每日定时任务的实际触发偏差留出余量。

## 调整默认渠道

在 Worker **Settings → Variables & Secrets** 添加普通文本变量：

| 变量 | 默认值 | 适用语言 |
| --- | --- | --- |
| `DOWNLOAD_CHANNEL_ORDER_ZH_CN` | `gitee,gitcode,github` | 简体中文 |
| `DOWNLOAD_CHANNEL_ORDER_DEFAULT` | `github,gitcode,gitee` | 繁体中文、英语、日语、韩语 |

两者必须都是三个渠道的完整排列，不能遗漏或重复，大小写与逗号两侧空白会归一化。非法值使用对应默认值，并记录 `downloads_channel_order_invalid`，不在响应中输出配置值。

`keep_vars: true` 保留控制台设置的普通变量；重新部署不会用仓库默认值覆盖它们。按 Cloudflare 的提示发布变量修改后，刷新网页即可生效。切换网页语言会同步切换推荐渠道，无需额外网络请求。

## 可选 API Token

公开仓库默认匿名读取，无须提供 Token。如果后台日志持续显示上游限制，可按需配置 Worker Secret：

```sh
npx wrangler secret put GITHUB_TOKEN
npx wrangler secret put GITEE_TOKEN
npx wrangler secret put GITCODE_TOKEN
```

仅给所需平台最小读取权限。不得把 Token 写进 Git、`wrangler.jsonc`、`VITE_*` 变量、网页 HTML 或下载链接。同步日志只记录渠道、成功状态和版本，不记录请求 URL 或凭据。

## 验证部署

本地：

```sh
npm run build
npm run dev:worker
```

另开终端：

```sh
npm run verify:worker -- --sync
npm run verify:ui
```

线上可在 PowerShell 设置站点地址，再运行只读验收：

```powershell
$env:SITE_URL = 'https://oc2modmanager.ch3ng.top'
npm run verify:worker
npm run verify:ui
Remove-Item Env:SITE_URL
```

Worker 验收检查首页不含版本或快照、页面 bootstrap 不读取 KV、九个固定渠道及三个 latest 下载路由返回官方附件 302、图片和路由；`--sync` 仅触发本地 Wrangler 定时测试入口并确认下载路由仍可用，不宣称线上 Cron 或 KV 写入已验证。单元测试会单独检查 KV 写入。UI 验收覆盖五种语言、56 个视口、渠道下载及可访问性；截图与 JSON 写入本地 `artifacts/`。生产站点不开放 `/__scheduled`，手动同步仅用于本地 Wrangler。

确认后台 Cron 实际运行时，可在 Cloudflare **Observability** 中查看 `downloads_sync_complete`，或读取生产 KV：

```sh
npx wrangler kv key get downloads:v1 --binding DOWNLOADS --remote
```

比较 `updatedAt`、各渠道 `checkedAt` 与版本，区分“成功部署”“Cron 已配置”和“Cron 已实际执行”。不要把本地 KV 的成功当作生产同步成功。

## 自定义域名与故障排查

- 自定义域名：`oc2modmanager.ch3ng.top` 已绑定本站 Worker，配置中的 `routes` 保留该绑定。更换域名时同步更新 `routes`，也可在 Worker **Settings → Domains & Routes** 管理；所有站内链接都是同源相对路径。
- 域名人机验证：启用 Cloudflare 防护时，自动化脚本可能收到带 `cf-mitigated: challenge` 的 403 验证页。此时应区分边缘验证与 Worker 应用错误，真实浏览器正常完成验证后访问；可用默认 `workers.dev` 地址独立验收应用，不把验证页算作首页验收通过。
- 上游临时失败：保留旧快照继续下载。用户安装后由管理器自动检测更新，不需要特别配置 CDN 缓存策略。
- 下载慢：在对应按钮右侧选择其他渠道；Gitee / GitCode 可能展示其自身的验证页面，本站不绕过验证或代理安装包。
- 版本不更新：先查 Cron 日志，再检查三个官方仓库的附件是否完整。某个镜像尚未同步时不会伪造该镜像的新版本地址。
- KV 不可读或内容非法：记录错误，使用内置快照。KV 应只由本 Worker 管理，不手工写入未经校验的下载地址。
- 前端显示但下载 404：确认部署的是完整 Worker，而不是只上传 `dist`；确认 `DOWNLOADS` 和 `ASSETS` 绑定存在。
- 管理器发布包命名或仓库迁移：先更新 `shared/sources.ts` 和对应上游适配、测试，再更新 `shared/initial-downloads.ts` 的兜底快照。

页面截图与说明中的版本属于拍摄时的产品界面；下载按钮上的版本来自当前服务端快照，两者不要求同步更新。
