# 三个工作区

主应用使用下列三套组件。各自的源码和离线资源放在一起，接入主应用的代码放在 [src/web/integrations](../src/web/integrations/)。

| 工作区 | 原始组件入口 | 主应用接入 |
| --- | --- | --- |
| 空中画室 | [画布](airpaint-studio/app.js) · [手势](airpaint-studio/gesture.js) · [笔刷](airpaint-studio/brushes.js) | [草稿与相机](../src/web/integrations/air.js) · [分类选笔](../src/web/integrations/air-tools.js) |
| 我的绘本 | [书架和编辑](little-picturebook-studio/app.js) · [翻页](little-picturebook-studio/flip.js) · [导出](little-picturebook-studio/export.js) | [作品收录](../src/web/integrations/book.js) |
| 漫游画廊 | [挂载入口](citrus-atelier-walk/main.js) · [展厅与创作](citrus-atelier-walk/_next/static/chunks/page-wkUQHVkE.js) · [素材坐标](citrus-atelier-walk/_next/static/chunks/snippets-CDI6GecF.js) | [挂画与定位](../src/web/integrations/gallery.js) |

## 构建顺序

1. 在仓库根目录运行 `npm ci`。依赖版本统一锁在根目录的 `package-lock.json`。
2. `npm run build:components` 执行 [build.mjs](build.mjs)，生成画廊所需的 Preact 入口和 `dist/components/` 下的三个独立 HTML。
3. `npm run build:app` 执行[接入脚本](../src/web/integrations/build.mjs)和[打包脚本](../src/web/pack.mjs)，生成应用模块和整个离线包。
4. 两步构建可合为 `npm run build`。只想检查组件时可运行 `node --test "components/tests/*.test.mjs"`。

组件代码与最终接入版本有差异。例如，画室内的笔刷权限来自主应用的通关记录。请从应用首页复核实际交互。

## 资源与来源

- 团队自制的三个组件最初保存在[空中画室](https://airpaint-studio.yellowflea32.chatgpt.site)、[绘本](https://little-picturebook-studio.yellowflea32.chatgpt.site)和[画廊](https://citrus-atelier-walk.yellowflea32.chatgpt.site)页面中。画廊的 `_next/static/` 是现有源码输入，其中部分变量仍是编译后的短名。
- `hand-worker.js` 包含离线手势模型，绘本 `index.html` 包含示例页。仅在本机从源码生成内嵌资源，运行时无需再访问这些站点。
- 标题字体的 [OFL 授权](../src/web/assets/OFL.txt)随项目保留。打包脚本保留 Preact 和 fflate 的许可声明。第三方资源的来源和许可见[清单](../THIRD_PARTY_NOTICES.md)。
- [测试夹具](tests/fixtures/)仅保留比较画廊点评和抠图结果所需的旧算法片段。历史试玩包不参与构建。
