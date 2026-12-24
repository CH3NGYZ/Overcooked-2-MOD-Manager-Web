# 官方下载页设计说明

参考用户提供的网易 UU 远程首页截图（桌面 1859×958）与管理器总览截图（1898×1350），记录于 2026-11-14。仅参考首页层级和留白；产品截图使用 `public/manager-overview.png` 原图。

## 结构与约束

```text
图标 / 产品名          功能介绍  常见问题  GitHub    语言

         专为《胡闹厨房2》设计，使用超便捷。
                产品介绍
        [Microsoft Store] [Windows v版本号 | ▾]
                             下拉：渠道 / 版本
           Windows   macOS   全部版本

          完整的管理器总览截图
              简短图片说明

                  功能介绍
      MOD      地图      多彩名      暖暖设置

                  常见问题
            三个可展开的问题与回答

产品名 / 免费开源                          GitHub / 更新记录
```

- 主要操作始终是下载；Windows、Mac 双架构共享下载组件。
- Microsoft Store 位于 Windows 安装包左侧；空间不足时上下排列，并随 Windows 下载一起显示。Windows 安装包在感谢页启动下载，Edge 提示在桌面右上、窄屏正文下方，不遮挡主要操作。
- 标题按语言和屏幕宽度均衡换行，不强制单行。只有桌面参考图，手机布局是本项目的适配方案。
- 320、390、768、1280、1440、1920px 验证无横向溢出。
- 保留真实截图的完整比例，不裁切、不重绘管理器内容。
- 不使用远端字体、分析脚本或客户端版本查询。
- 菜单支持键盘、Escape、外部点击与失焦关闭；尊重减少动态效果偏好。

## 视觉规格

`~` 表示从截图估计的参考值；下列具体实现值是本项目的设计选择。

| 角色 | 参考推断 | 实现 |
| --- | --- | --- |
| 页面底色 | ~#f7f7f7 | `--color-bg: #f7f8fa` |
| 内容表面 | ~#ffffff | `--color-surface: #ffffff` |
| 标题 / 按钮 | ~#000000 | `--color-ink: #17181b` |
| 次要文字 | ~#686868 | `--color-muted: #646b78` |
| 产品强调色 | ~#ff9d00，来自管理器截图 | `--color-accent: #f4a300` |
| 细边框 | ~#e7e7e7 | `--color-border: #e3e6eb` |
| 字体 | ~无衬线 | Segoe UI Variable / PingFang SC / Microsoft YaHei / system-ui |
| 主标题 | ~72px | 32–68px，粗体，居中 |
| 副标题 | ~28px | 17–21px，居中 |
| 正文 | ~16px | 16px / 1.8 |
| 间距 | ~8px 基准 | 4、8、16、24、32、48、64、96px |
| 导航高度 | ~64px | 桌面 80px，手机 72px |
| 主按钮 | ~248×60px | 最小 248×64px；箭头宽 48px |
| 截图 | ~大幅产品图 | 最大宽 1120px，18px 圆角，轻阴影 |

整体保留参考的居中标题、下载和大图。橙色仅连接管理器品牌和少量交互，不给标题逐字上色。四项功能采用开放网格，避免与管理器截图里的深色卡片争夺注意力。

## 组件职责

| 文件 | 职责 |
| --- | --- |
| `src/App.vue` | 组合页面、提供语言作用域 |
| `src/composables/useLocale.ts` | 语言检测、偏好保存、页面元信息 |
| `src/components/SiteHeader.vue` | 导航及原生语言选择 |
| `src/components/HeroSection.vue` | 标题、说明和下载区排版 |
| `src/components/download/DownloadPanel.vue` | 系统检测、手动切换系统、Microsoft Store 入口 |
| `src/components/download/SplitDownload.vue` | 推荐渠道、下载菜单及焦点生命周期 |
| `src/components/download/DownloadThanks.vue` | Windows 安装包的一次性下载、浏览器提示与手动重试 |
| `src/components/ProductPreview.vue` | 完整截图与图片说明 |
| `src/components/FeatureSection.vue` | 四项功能介绍 |
| `src/components/FaqSection.vue` | 原生 details 问答 |
| `src/components/SiteFooter.vue` | 产品与项目链接 |

12 种语言与管理器一致，名单位于 `shared/locale.ts`。文案按领域位于 `shared/messages/`，同一 key 的所有语言保持在一起。版本和渠道模型由 `shared/` 提供，前端不复制解析规则。
