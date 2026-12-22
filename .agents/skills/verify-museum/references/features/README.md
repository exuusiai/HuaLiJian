## Sub-features

- [卧室和选关](home-levels.md) 管五个入口、音量和正式关卡。
- [梵高](starry-night.md) 管描线、点亮、涂色和结束。
- [人物开放范围](access.md) 管 18 张头像、已撤下的入口和旧档。
- [奖励与收藏](collection.md) 管艺术家介绍、笔刷、素材和解锁。
- [空中画室](air.md) 管手指、鼠标、摄像头、工具和草稿。
- [纸上画室与评审](jury.md) 管选人、作画、转化、送评。
- [绘本](book.md) 管收录、编辑、阅读和另存。
- [展厅](gallery.md) 管挂画、换画和取画。
- [存档和接口](storage.md) 管本地数据和本机服务。
- [性能](performance.md) 管用时、内存和代码量。

## How to get to it (user POV)

- 源码构建后，双击 dist 里的「小小美术馆-Demo.html」就是开发离线版；仓库根目录的 `index.html` 与 `deploy/sensesee-web/` 为参赛终版与在线静态部署版。
- 本机服务从同一卧室开始，联网评审和挂画另查接口小页。
- 从上往下走，点每页左上的小屋可以回卧室。
- 单项改动还要看数据会传给哪一页。

## 怎么验证

- 先运行 `node tests/verify/verify.mjs doctor`。
- 整体验收用 `node tests/verify/verify.mjs all`。
- 单项使用小页里的短命令，均在仓库根目录运行。
- 最后核对[跨页面往返](multi-surface-journeys.md)，包括切走和重开。
- all 只跑功能检查。性能对比等需要时单独运行，记录时不要同时开录屏。
- 核对本次的记录时间、包指纹和通过项。

## Gotchas

- 能打开页面只证明加载成功。
- 本地文件和本机服务不共享同一份库存。
- 确认测的是新包，别点到三个独立组件的旧入口。
- 用隔离目录复现失败，测试不能覆盖孩子的存档。
