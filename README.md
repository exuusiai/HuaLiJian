# 画里见 · HuaLiJian

孩子在《星月夜》里沿着笔触画风，点亮星星，再用解锁的星夜笔刷画自己的生活。画完可以听听艺术家的观察，把作品收进绘本，或挂进展厅。

![画里见项目封面](cover.png)

[Gitee 仓库](https://gitee.com/Adnachiel409/HuaLiJian) · [GitHub 仓库](https://github.com/exuusiai/HuaLiJian) · [快速验收](docs/review.md) · [功能地图](.agents/skills/verify-museum/references/features/README.md) · [代码来源与第三方许可](THIRD_PARTY_NOTICES.md) · [MIT](LICENSE)

## 快速运行

使用 **Node.js 24、npm 11** 和横屏桌面浏览器。开发验证使用 Node.js 24.21.0 和 npm 11.19.0。如果已下载源码，在包含 `package.json` 的根目录从 `npm ci` 开始。

```sh
git clone https://github.com/exuusiai/HuaLiJian.git
cd HuaLiJian
npm ci
npm run build
npm start
```

打开[本机首页](http://127.0.0.1:18758/index.html)，按 Ctrl+C 可停止服务。安装依赖需要访问 npm，日常体验无需密钥。遇到端口占用可按[验收说明](docs/review.md)另选端口。

构建后也可双击 `dist/小小美术馆-Demo.html` 离线体验。应用和启动文件沿用开发名「小小美术馆」。本机版和文件版各自保存进度，请在同一浏览器、同一入口继续。

## 从卧室开始

| 点击 | 可以体验什么 |
| --- | --- |
| 床 · 鉴赏 | 进入「点亮星月夜」，依次描线、点亮星月、给小镇上色。首次通关解锁梵高、星夜笔刷和星芒、弯月、旋风三件素材。 |
| 收藏箱 · 收藏 | 查看普通笔刷和艺术家笔刷，点头像了解画家，再把笔带进画室。 |
| 画架 · 创作 | 在空中画室用鼠标或触屏绘画，选择开启相机后也能用手势。纸上画室可试风格、邀请已解锁的艺术家品鉴。 |
| 地上的书 · 绘本 | 收录自己的画，编辑页面，翻页阅读，导出独立绘本。 |
| 墙上的画 · 展厅 | 选择作品挂入画框，离开再回来找自己的画。 |

当前可玩关卡为《星月夜》。18 位艺术家均有头像，当前通关后可邀请梵高。笔刷效果、风格预览和演示评审默认在本地运行。

## 代码导航

| 内容 | 入口 |
| --- | --- |
| 卧室、页面跳转、关卡和进度 | [应用说明](src/web/README.md) · [路由](src/web/app.js) · [关卡名册](src/web/catalog.js) · [《星月夜》](src/web/starry/) |
| 空中画室、我的绘本、漫游画廊 | [三个组件的源码和构建方式](components/README.md) · [接入主应用](src/web/integrations/) |
| 评审、聊天和作品读写 | [本机服务](src/server/) · [应用 API](src/server/museum-api.mjs) · [聊天接口](src/server/聊天接入.md) |
| 回执、接口和体验检查 | [契约测试](tests/contracts/) · [浏览器验证](tests/verify/) · [组件测试](components/tests/) · [跨页验收](.agents/skills/verify-museum/references/features/multi-surface-journeys.md) |
| 离线打包 | [组件打包](components/build.mjs) · [应用打包](src/web/pack.mjs) · [依赖锁](package-lock.json) |

## 数据与可选服务

默认服务只监听 `127.0.0.1`。进度和草稿使用浏览器存储，本机版展厅还使用 `~/.little-museum/gallery/`。相机只在主动开启时申请权限。换浏览器、端口或清理数据前请先导出想保留的作品。

独立聊天页供成人使用自编内容联调。需要时把[空白配置](.env.example)复制为 `.env`，填入对应密钥，选择下列一条命令运行并打开终端打印的页面。外部请求可能产生费用，请勿传入儿童个人信息或提交密钥。

```sh
# 中国移动 MoMA，使用 MOMA_API_KEY
node --env-file=.env src/server/chat-server.mjs --moma
# DeepSeek，使用 DEEPSEEK_API_KEY
node --env-file=.env src/server/chat-server.mjs --live
```

## 核验

先完成构建。`npm test` 执行单元、契约和组件测试。`npm run doctor` 用临时目录重新打包，核对源码、离线产物、功能地图和头像。`npm run verify` 还会启动无头 Chrome 做跨页操作，默认需要本机安装 Chrome。详见[逐项验收](docs/review.md)。

在 Git 仓库里执行 `npm run check:release` 可核对提交内容。发布后用 `npm run check:public` 匿名检查两端的默认分支与提交号。详见[仓库维护](docs/publishing.md)。

## 许可

画里见团队创作的代码和随项目发布的原创素材使用 [MIT 许可证](LICENSE)。第三方字体、运行库、手势模型和作品图像保留各自的权利与声明，详见[来源清单](THIRD_PARTY_NOTICES.md)。
