# 运行与验收

[回到首页](../README.md) · [功能地图](../.agents/skills/verify-museum/references/features/README.md) · [验收标准](../.agents/skills/verify-museum/SKILL.md)

## 从干净目录开始

先执行 `npm ci` 和 `npm run build`。安装依赖需要访问 npm，构建和默认体验使用本机资源。macOS 上也可在构建后双击[启动脚本](../启动小小美术馆.command)。

| 操作 | 命令 | 应看到的结果 |
| --- | --- | --- |
| 终版离线演示 | 直接打开根目录 `index.html` | 无需构建或启动服务器，直接在桌面 Chrome / Edge 横屏体验终版「感见 SenseSee」 |
| 本机演示 | `npm start` | 终端输出首页地址。[健康检查](http://127.0.0.1:18758/api/health)显示本地服务状态 |
| 开发版离线演示 | 打开 `dist/小小美术馆-Demo.html` | 不启动服务器即可进入卧室 |
| 检查构建 | `npm run doctor` | 当前源码与打包内容匹配 |
| 单元和契约检查 | `npm test` | 关卡、交互、评审和接口检查均可查看结果 |
| 浏览器验收 | `npm run verify` | 按当前验收器输出核对结果和证据 |
| 只验一个区域 | `node tests/verify/verify.mjs book` | 只检查绘本相关路径，其他区域名见功能地图 |

如果 18758 已用于另一个开发版本，先关闭自己的旧服务，或用 `node src/server/chat-server.mjs --port=18759` 单独运行。换端口会打开一套独立的浏览器存档。

## 五个入口

| 卧室里的物件 | 先试什么 | 如何确认 |
| --- | --- | --- |
| 床 | 打开鉴赏，进入梵高关卡，画一段后退出 | 回到同一关，检查笔迹和起点 |
| 收藏箱 | 点艺术家头像，阅读用笔提示 | 首次通关后可用对应工具，重开保留权限 |
| 画架 | 直接画一笔，切换类别，再撤销和重做 | 核对画面，换页再回来查草稿 |
| 书 | 收录作品，添加文字，翻页 | 重开同一本书，核对页码、作品和文字 |
| 墙上挂画 | 选一张作品挂上 | 重开展厅时仍能定位原画，同图重复挂不会多占一个画框 |

## 代码位置对照

| 仓库内容 | 仓库目录 / 文件 |
| --- | --- |
| 参赛终版交付物 | [终版单文件演示](../index.html) · [七页路演 PDF](../deck.pdf) |
| 静态部署版与公开宣传页 | [deploy](../deploy/README.md)（`sensesee-web/` 与 `showcase/`） |
| 主应用页面、卧室与关卡衔接 | [src/web](../src/web/) |
| 本机接口、评审与聊天联调 | [src/server](../src/server/) |
| 组件接入层 | [src/web/integrations](../src/web/integrations/) |
| 三个独立工作区组件源码 | [components](../components/) |
| 契约与扩展测试 | [tests/contracts](../tests/contracts/) |
| 浏览器自动化验收与基准工具 | [tests/verify](../tests/verify/) |

## 复核边界

- 只用测试作品操作，浏览器测试使用独立资料目录。打开相机需要主动授权，普通绘画无需相机。
- 看见提示后，继续核对写入、重开回读和撤销结果。浏览器测试不能代替真机手势识别检查。
- 演示使用本地规则。可选的在线文字联调见[聊天接入](../src/server/聊天接入.md)，凭证只放在本机。
- 修改构建输入后，重新运行 `npm run build`，再进行检查。提交时忽略 `dist/`、`node_modules/`、生成的模块和测试录制。
