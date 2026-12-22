---
name: verify-museum
description: 感见 SenseSee（开发名：小小美术馆）的功能地图、回归验证和性能实测。改动主项目的鉴赏、奖励、收藏、绘画、评审、绘本、展厅、存储、接口或打包时使用。先读功能小页，从真实界面做操作并核对写入与重开，更新地图再交付。
---

# 感见 SenseSee 验收

在仓库根目录执行下列命令。修改前从 [功能地图](references/features/README.md) 选到受影响的小页，读完再动手。
验证脚本及配套测试使用 Node.js 22.13 或更高版本，已用 Node.js 24 验证。第一次使用先运行 `npm ci`。默认用本机 Chrome。
对构建输入有改动时先运行 `npm run build`。不要手改 modules 里的生成物。

## Proof bar

按照 [poteto / verify-atlas 的 Proof bar](https://github.com/poteto/verification-skill-example/blob/main/.cursor/skills/verify-atlas/SKILL.md#proof-bar) 逐条译入。

只拍到页面能打开，不能交差。证据要走一遍正式用户会走的路径，给出连持怀疑态度的复核人也能确认的可见结果。

- 操作运行中的版本，走用户能看见的界面、已注册的快捷键、菜单和正常后端链路。可以在操作以后用 `eval` 读状态，不能靠直接调用内部处理函数来证明功能通过。
- 先跑 `doctor`。旧包录出来的视频不算证据。
- 读 `references/features/` 下对应的文件。遍历改动能影响的每个可达入口、模式、满足开启条件的变体，以及成功、取消、错误、空数据和持久化路径。
- 全面回归时，从上到下走完 `references/features/README.md`，最后走 `multi-surface-journeys.md`。
- 同一段录制必须同时看得到触发动作和稳定后的最终状态。
- 核实副作用，不能只看像素。检查 DOM 属性、剪贴板、网络或 RPC 记录、文件内容，或刷新、切走再回来核对。

## 执行与交付

1. `node tests/verify/verify.mjs doctor` 核对当前源码、组件、单文件包和浏览器。失败先解决，禁止拿旧录像顶替。
2. 重新读对应小页。运行 `node tests/verify/verify.mjs 区域名` 或 `node tests/verify/verify.mjs all`。小页里的人工分支也要逐项核对。隔离测试目录，禁止用真实儿童画作、相机或个人存档做样本。
3. 新发现的缺陷补上能用种子重跑的属性测试，写明改变输入后始终应该成立的条件。涉及性能时按 [实测](references/features/performance.md) 做同条件对照。
4. 记录触发、预期、实际结果、写入位置和重开读数。证据放 `tests/verify/results/` 或指定的 `EVIDENCE` 目录。用 `npx playwright show-trace 文件.zip` 在验证目录查看本地录制。
5. 同步小页里的叫法、入口、验证命令和新坑，核对索引。复跑 `doctor` 和改动影响的检查，最后才向用户汇报。列出实测、证据路径、未覆盖分支与原因。失败或没跑的项不能标成通过。
