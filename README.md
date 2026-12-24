# 感见 SenseSee｜AI 画了六个夜晚，第七个留给孩子

![感见 SenseSee，感受美，遇见美。BayHack 2026 教育发展 · 展位 E10](cover.png)

**BayHack 2026 大湾区黑客松 · 软件赛道 · 教育发展 · E10**

**参赛终版**　[在线体验 (sensesee.site)](https://sensesee.site) · [单文件演示](index.html) · [两分钟路演 PDF](deck.pdf) · [公开宣传页](deploy/showcase/index.html)

下载仓库根目录的 `index.html`，使用桌面版 Chrome 或 Edge 横屏打开即可离线体验；也可直接访问 `https://sensesee.site` 在线体验（对应静态部署目录 `deploy/sensesee-web/`）。下方源码构建说明适用于开发版。

[GitHub 仓库](https://github.com/exuusiai/SenseSee) · [Gitee 参赛仓库](https://gitee.com/Adnachiel409/SenseSee) · [快速验收](docs/review.md) · [功能地图](.agents/skills/verify-museum/references/features/README.md) · [代码来源与第三方许可](THIRD_PARTY_NOTICES.md) · [MIT](LICENSE)

> 「AI，你能帮我画几幅不同的夜晚吗？」

屏幕上出现了六个夜晚。有人坐在弯弯的月亮上，也有一头鲸游过粉色的云。

**你会选哪一幅？能说说为什么喜欢它吗？**

当 AI 几秒钟就能画出一个夜晚，孩子还需要怎样的美育？我们想给孩子留一点时间，看看画里的风是怎么吹的，试着用自己的手画一画。也想给那些越积越多的画找个家，让孩子和家人过些日子还能一起翻看。

**感见 SenseSee** 是一款面向 **8–12 岁儿童及家庭** 的美育应用，结合人工智能、计算机视觉与互动体验。孩子可以跟着梵高的笔触走进《星月夜》。等到自己动笔时，风往哪儿吹，就由孩子决定了。

**感受美，创造美，留住美。**

## 从看一幅画到办一场画展

打开应用，你会来到一间卧室。第一次体验，建议先点床上的「鉴赏」，再去画架旁试试刚拿到的笔。

| 在哪里点 | 可以做什么 |
| --- | --- |
| **01　床 · 沉浸式名画鉴赏** | 在《星月夜》里沿着旋涡描出风，点亮星星和月亮，再给远山、小镇和窗灯配色。看看哪一扇窗最亮，哪几条线让天空动了起来。 |
| **02　收藏箱 · 艺术家笔刷与收藏** | 首次通关解锁梵高、星夜笔刷和星芒、弯月、旋风三种素材。点头像了解画家，再带着新笔去画室，轻点一下画出星星，拖动笔尖画出一阵风。 |
| **03　画架 · 空中绘画与手势交互** | 开启摄像头，伸出食指画线，换一支笔给圣诞树挂上花环。显示相机画面时，竖起拇指保持一秒，就能和作品合影。也可以用鼠标或触屏画画。 |
| **04　画室 · 艺术家点评与画风再创作** | 邀请已解锁的虚拟艺术家看看你的作品。在纸上画室试试风格转换，把效果和原稿放在一起看。你想留下哪一版？ |
| **05　墙上的画 · 专属虚拟美术馆** | 挑选作品挂进画框，和家人一起逛自己的画展。下次回来，还能找到上次挂好的画。 |
| **06　地上的书 · 动态绘本与亲子共读** | 把生活里的画作收进绘本，圈选角色、添加动作，写下当天的小故事。可以和家人一起翻读，也能导出独立的绘本文件。 |

### 演示范围

目前开放梵高《星月夜》一关。评审团展示 18 位艺术家的头像，通关后可邀请梵高。部分艺术家讲述、作品点评和画风转换采用预设文案、本地规则与画布效果。手势识别在设备上运行，默认体验无需在线模型或 API 密钥。

开头的六个夜晚来自项目演示与宣传页，应用从卧室开始。终版单文件 `index.html` 与在线部署版 `deploy/sensesee-web/` 已统一使用「感见 SenseSee」标题；开发源码构建产物（`dist/小小美术馆-Demo.html`）与启动脚本（`启动小小美术馆.command`）沿用开发名「小小美术馆」。

## 快速运行

使用 **Node.js 24、npm 11** 和横屏桌面浏览器。开发验证使用 Node.js 24.21.0 和 npm 11.19.0。下面的命令从 GitHub 克隆项目（也可替换为 Gitee 镜像 `https://gitee.com/Adnachiel409/SenseSee.git`），需要先安装 Git。已经下载源码的读者，在包含 `package.json` 的根目录从 `npm ci` 开始。

```sh
git clone https://github.com/exuusiai/SenseSee.git
cd SenseSee
npm ci
npm run build
npm start
```

打开[本机首页](http://127.0.0.1:18758/index.html)，按 Ctrl+C 可停止服务。安装依赖需要访问 npm，日常体验无需密钥。遇到端口占用可按[验收说明](docs/review.md)另选端口。

构建后也可双击 `dist/小小美术馆-Demo.html` 离线体验。本机版和文件版各自保存进度，请在同一浏览器、同一入口继续。

## 代码导航

| 内容 | 入口 |
| --- | --- |
| 参赛交付物与静态部署 | [终版单文件演示](index.html) · [七页路演 PDF](deck.pdf) · [部署说明](deploy/README.md) · [Web 在线版](deploy/sensesee-web/) · [公开宣传页](deploy/showcase/) |
| 卧室、页面跳转、关卡和进度 | [应用说明](src/web/README.md) · [路由](src/web/app.js) · [关卡名册](src/web/catalog.js) · [《星月夜》](src/web/starry/) |
| 空中画室、我的绘本、漫游画廊 | [三个组件的源码和构建方式](components/README.md) · [接入主应用](src/web/integrations/) |
| 评审、聊天和作品读写 | [本机服务](src/server/README.md) · [应用 API](src/server/museum-api.mjs) · [聊天接口](src/server/聊天接入.md) |
| 回执、接口和体验检查 | [契约测试](tests/contracts/) · [浏览器验证](tests/verify/) · [组件测试](components/tests/) · [跨页验收](.agents/skills/verify-museum/references/features/multi-surface-journeys.md) |
| 离线打包与发布校验 | [组件打包](components/build.mjs) · [应用打包](src/web/pack.mjs) · [发布检查](scripts/check-release.mjs) · [依赖锁](package-lock.json) |

## 数据与可选服务

默认服务只监听 `127.0.0.1`。进度和草稿使用浏览器存储，本机版展厅还使用 `~/.little-museum/gallery/`。相机只在主动开启时申请权限。摄像头、手势和合影不需要外部服务。换浏览器、端口或清理数据前请先导出想保留的作品。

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

## 项目贡献者

[@exuusiai](https://github.com/exuusiai) · [@1842690025-hue](https://github.com/1842690025-hue) · [@xushiliu16-art](https://github.com/xushiliu16-art)

## 许可

团队创作的代码和随项目发布的原创素材使用 [MIT 许可证](LICENSE)。第三方字体、运行库、手势模型和作品图像保留各自的权利与声明，详见[来源清单](THIRD_PARTY_NOTICES.md)。

---

**如果请你来画第七个夜晚，你会画什么？**

欢迎来到 BayHack 2026 **E10 展位**，亲手画出你的答案。

**感见 SenseSee** · Feel first, then see. · 感受美，遇见美。
