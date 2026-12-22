# 静态部署快照与公开宣传页

[回到首页](../README.md) · [验收说明](../docs/review.md) · [代码来源与第三方许可](../THIRD_PARTY_NOTICES.md)

本目录保存用于静态托管的已发布产物，与根目录的[终版单文件演示](../index.html)互补：

| 目录 | 用途 | 核心文件 |
| --- | --- | --- |
| [sensesee-web/](sensesee-web/) | 面向 `https://sensesee.site` 的静态 Web 部署版。将终版单文件拆分为轻量化入口、外置媒体资源和按需加载模块，便于浏览器缓存与快速首屏打开。 | [入口页](sensesee-web/index.html)（约 163 KB，模块脚本带 `?v=2` 缓存破坏参数）· `assets/`（字体、头像、插画与音频）· `modules/`（`air.js`、`book.js`、`gallery.js`、`night.js`，其中 `gallery.js` 已含 macOS 漫游画廊 GPU 瓦片与工坊白屏修复） |
| [showcase/](showcase/) | 感见 SenseSee 公开项目宣传页。包含首屏「第七个夜晚」互动星夜画布、六个夜晚对比、六大体验介绍、端侧技术与隐私说明、2 分钟演示视频，以及跳转在线体验与开源仓库的入口。 | [宣传页](showcase/index.html) · [交互脚本](showcase/app.js) · [样式表](showcase/styles.css) · [空中画室独立试玩](showcase/demo/air-studio.html) · `assets/`（演示视频 `demo.mp4`、封面、插画与 Ma Shan Zheng 字体子集及 [OFL 授权](showcase/assets/OFL.txt)） |

## 维护说明

- 日常功能修改应在 [src/web/](../src/web/)、[src/server/](../src/server/) 和 [components/](../components/) 中完成并通过 `npm run build`、`npm run verify` 验证，再视需要更新此处的静态部署快照。
- 仓库根目录的 [.gitleaksignore](../.gitleaksignore) 记录了 `sensesee-web/modules/air.js` 与 `showcase/demo/air-studio.html` 内嵌 MediaPipe WASM/模型二进制 Base64 片段的密钥扫描误报白名单（已人工核验）。
