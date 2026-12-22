# 感见 SenseSee · 应用与关卡

本目录是感见 SenseSee（开发名：小小美术馆）的前端源码。仓库根目录的 [index.html](../../index.html) 与 [deploy/sensesee-web/](../../deploy/sensesee-web/) 分别提供参赛终版单文件演示与在线静态部署版；如需从源码构建开发版，先在仓库根目录执行 `npm ci` 和 `npm run build`。

双击 `dist/小小美术馆-Demo.html` 使用离线版，或双击[启动小小美术馆.command](../../启动小小美术馆.command)打开[本机版](http://127.0.0.1:18758/index.html)。推荐使用 Node.js 24 运行整个项目。两个入口的浏览器存档相互独立。演示时请沿用同一个入口、浏览器和用户配置。

## 当前开放范围

卧室里的床、画架、书、墙上的画和绿色箱子分别进入鉴赏、创作、绘本、展厅和收藏。右上角调整音量和动画。子页面点小屋回卧室。

| 入口 | 当前可以做什么 |
| --- | --- |
| 鉴赏 | 正式关卡只有梵高《星月夜》。描五笔，点亮三颗星星和一弯月，再给远山、小镇、窗灯选色。自动换段。左上菜单可暂停、离开、续画。 |
| 首次通关 | 居中领到梵高、星夜笔刷、星芒、弯月和旋风。选「去试笔」直接用星夜笔刷。改色、重画或刷新不重复发奖。 |
| 收藏 | 上排艺术家笔刷、下排普通笔刷。点梵高头像能看介绍和用笔方法。未通关可以从详情去鉴赏，解锁后可以把笔带进画室。 |
| 创作 | 空中画室可以手绘或主动开摄像头，按普通、艺术家、素材切换。纸上画室可以一键换风格、比较和保留原稿。 |
| 评审团 | 名册显示 18 位艺术家的原版头像。通关后仅梵高能参与评审。未通关也可以画、收录和展出。其余人物只展示，不能用其笔刷、点评或风格。 |
| 绘本 | 新收录原稿按时间自动加入「我的绘本」一次。手动选画可以再次放入，另有上传、涂鸦、文字、贴纸、加页、阅读和导出。画画、原稿和展出在右上「更多」。只记录作品，不编故事。 |
| 展厅 | 可选画挂上、定位、取下、再创作。画家点评与风格转换遵守同一开放范围。画框满时可另存原稿。 |

蒙德里安仅留在名册。方块笔、对应关卡、几何风格及原来的四个试玩关卡都不在发布清单内。旧作品保留。独立组件和开发用例只作为资料，不会自行加入正式版。

## 存档和接口

- 设置、评审人选和奖励回执放在浏览器本地。关卡草稿、画室草稿及原稿在 `art-studio-local`，书页在 `little-drawing-books`。删除原稿不删除已收录的书页与展厅副本。
- 文件版的展厅用浏览器数据库。本机服务的画框和素材按浏览器分开保存在 `~/.little-museum/gallery`。清理浏览器数据前请导出 PNG 或独立绘本 HTML。
- `GET /api/health` 检查服务。`/api/gallery` 管画框与素材。`POST /api/review` 只收开放的艺术家编号及色彩、位置等统计。默认 `/api/chat` 和独立聊天页关闭。儿童端使用本地文案、模拟评语与本地画布效果，无需模型密钥。
- 只有点开启摄像头后才申请权限。草稿和送评不包含视频。保存含视频的合影到绘本或展厅需再次确认。关掉画室会停止视频。

## 修改和验收

以下命令从仓库根目录执行。只体验应用时，构建完成后可跳过最后一行。

```sh
npm ci
npm run build
npm run verify
```

[验证 Skill](../../.agents/skills/verify-museum/SKILL.md)与[功能地图](../../.agents/skills/verify-museum/references/features/README.md)列出各区域的验收路径。`doctor` 在临时目录重建并比对当前包，`all` 跑契约、属性和用户路径测试。只在测试浏览器里写入模拟数据。性能基准另行运行。

## 代码和素材入口

- [catalog.js](catalog.js) 的 `chapters`、`units` 定义章节和关卡。`artists` 提供姓名和头像，编号与[原始人物图](../../components/citrus-atelier-walk/artists/)一一对应。新增人物不会自动开放画法。标题字体 Ma Shan Zheng 的 [OFL 授权](assets/OFL.txt)随包保留。
- [bedroom.js](bedroom.js) 和 [bedroom.css](bedroom.css) 管卧室与点击区域。[paper.js](paper.js) 和 [paper.css](paper.css) 管标题、纸纹、按钮和横屏排布。
- [starry/unit.js](starry/unit.js) 挂载关卡与素材，[scene.js](starry/scene.js) 管引导、自动切换与读档。[rewards.js](rewards.js) 校验回执，[app.js](app.js) 管路由和发奖，[views.js](views.js) 管选关、收藏、评审名册和奖励窗。
- [museum.js](museum.js) 连接三个工作区。[组件接入](integrations/)从[独立项目](../../components/)读取素材和代码。构建时自动生成 `modules/`，无需手改生成物。[design.js](design.js) 管纸上画室，[critique.js](critique.js) 和 [voices.js](voices.js) 管统计及本地评语。
- 增加正式关卡时，给定独立的 `unitId` 和 `revision`，在 `ArtViews.activities` 注册玩法并在 `catalog.units` 引用它。可以复用原章节，也可以在 `catalog.chapters` 新增一章。参考 `starry/unit.js` 的挂载和清理函数。确认开放范围后再更新 `voices.js`、工作区接入、发布清单断言及功能地图。
