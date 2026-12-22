# 代码、素材和工具来源

[感见 SenseSee](README.md)的团队原创部分按根目录的 [MIT 许可证](LICENSE)发布。外部作品、模型、字体和依赖各自保留原有权利与许可。

## 团队完成的工作

- 团队设计了从鉴赏到创作、再到绘本和展厅的流程，开发卧室入口、《星月夜》交互、通关回执、收藏和笔刷联动、作品保存、评审演示及本机接口。验证工具按真实写入和重开结果检查这些流程。
- 空中画室、我的绘本、漫游画廊和示例作品由团队制作。三个组件此前分别在 ChatGPT Sites 上制作和保存，[组件说明](components/README.md)列出各自的页面、源码入口和本地构建方式。集成层处理共用进度、作品传递和界面衔接。
- 仓库保存了可独立构建的源码、资源和测试，以及根目录的参赛终版交付物（[单文件演示](index.html)、[路演 PDF](deck.pdf)）与静态部署快照（[Web 在线版](deploy/sensesee-web/)、[公开宣传页](deploy/showcase/)）。最初的工作目录没有 Git 历史，首次导入以实际整理完成的快照为准。以前的试验包和个人工作文件未放入仓库。

## 应用内资源

| 资源 | 用途和来源 | 许可或说明 |
| --- | --- | --- |
| 标题字 Ma Shan Zheng | [应用字体文件](src/web/assets/title.woff2)（及宣传页子集 [title-ui.woff2](deploy/showcase/assets/title-ui.woff2)），取自 `@fontsource/ma-shan-zheng` | © 2018 The MaShanZheng Project Authors，[SIL OFL 1.1](src/web/assets/OFL.txt)（宣传页副本见 [OFL.txt](deploy/showcase/assets/OFL.txt)） |
| 星月夜 | 文森特·梵高，1889 年。随团队提供的关卡引入，见 [关卡媒体](src/web/starry/media.js)和[馆藏资料](https://www.moma.org/collection/works/79802) | 馆藏链接用于识别原作。团队的代码许可不改变原画及其复制图像的权利归属。 |
| 插画、头像、演示视频和示例作品 | [封面](cover.png)、[卧室](src/web/assets/bedroom.png)、[艺术家头像](src/web/assets/portraits/)、三个组件内的示例，以及[宣传页素材与演示视频](deploy/showcase/assets/) | 团队提供。封面为感见 SenseSee 的参赛海报，卧室插画保留了 OpenAI GPT-Image 的内容来源标记。 |
| Preact 10.29.8 | 漫游画廊界面，© 2015-present Jason Miller | [MIT 原文](licenses/Preact-MIT.txt) |
| fflate 0.8.2 | 组件离线资源解压，© 2023 Arjun Barrett | [MIT 原文](licenses/fflate-MIT.txt) |
| TensorFlow.js、手势检测与 WebAssembly 后端 | [手势工作线程](components/airpaint-studio/hand-worker.js)内含 [TensorFlow.js](https://github.com/tensorflow/tfjs) 与 [hand-pose-detection](https://github.com/tensorflow/tfjs-models/tree/master/hand-pose-detection) 的打包代码 | 保留文件中 Google 与 TensorFlow Authors 的版权声明，附 [Apache 2.0](licenses/Apache-2.0.txt) |

手势识别使用 MediaPipe Hands 的 Lite 检测和关键点模型。组件将权重封装进离线工作线程，对应模型条目为 [detector-lite](https://tfhub.dev/mediapipe/tfjs-model/handpose_3d/detector/lite/1) 与 [landmark-lite](https://tfhub.dev/mediapipe/tfjs-model/handpose_3d/landmark/lite/1)。演示通过本机处理画面，无需向模型站点下载权重。

## 开发、测试和外部服务

- 团队使用 ChatGPT 和 Codex 辅助实现组件接入、编写代码和测试、整理文档与验证发布版。Gemini 协助撰写了《星月夜》的引导文案，文字保存在本地。运行应用无需连接这些开发工具。
- [依赖锁](package-lock.json)记录 esbuild、@napi-rs/canvas、fast-check、Playwright 等构建测试工具的版本和来源。第三方 npm 包的许可随各自的软件包提供。
- 角色台词是创作引导和模拟评审。普通演示使用本地规则，独立联调可按需使用[中国移动 MoMA 适配器](src/server/moma.mjs)或 [DeepSeek 接口](src/server/review.mjs)。服务的实际模型、请求格式及启用方式见[联调文档](src/server/聊天接入.md)和[空白配置](.env.example)。
- 测试使用示例作品和程序生成的输入。个人存档、相机录像、接口密钥和联调记录均不随代码发布。
