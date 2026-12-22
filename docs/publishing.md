# 维护两个公开仓库

[GitHub](https://github.com/exuusiai/SenseSee) 和 [Gitee](https://gitee.com/Adnachiel409/SenseSee) 的默认分支均使用 `main`。评审核对版本时，保留完整提交号。两个平台独立提交同一份文件会产生不同的提交号，请先在一处提交，再同步这一次提交。

## 发布前

1. 用 `git status --short` 和 `git diff` 确认这次的改动。保留根目录的 `README.md`、`LICENSE`、`cover.png`、`.env.example`、`.gitleaksignore` 以及终版交付物 `index.html`、`deck.pdf`，涉及外部素材或 `deploy/` 静态部署产物时同步更新[来源清单](../THIRD_PARTY_NOTICES.md)。
2. 按[验收说明](review.md)执行 `npm ci`、`npm run build`、`npm run verify`。验收产物只留在本机。
3. 用 `git add` 指定本次准备提交的文件。运行 `git diff --cached --stat` 和 `npm run check:release -- --staged` 检查将要发布的内容，另做密钥扫描。不要上传真实配置、儿童存档、依赖目录、录屏或本地调试记录。
4. 提交后运行 `npm run check:release`。脚本从 Git 中读取最终内容，能发现文件只存在于本地却没有提交、README 链接失效、封面超限等问题。

## 同步一个版本

在本地 `main` 上运行 `git remote -v`。从 GitHub 克隆时，`origin` 指向 GitHub。若缺少第二个远程，可以运行 `git remote add gitee https://gitee.com/Adnachiel409/SenseSee.git`。从 Gitee 克隆时先核对远程名和地址，避免重复配置。

```sh
git push origin main
git push gitee main
npm run check:public
```

命令行推送需要对应平台上的写权限。若 Gitee 仓库由公开 GitHub 地址导入，也可在 Gitee 仓库页面使用同步功能。同步前先确认 Gitee 没有独立提交，遇到分叉请先取回差异、合并并复验，不要强制覆盖。

`npm run check:public` 会对两个公开地址分别禁用 Git 凭据读取默认分支，比较远端 `HEAD`、`main` 和本地提交号。访问网络依然使用本机配置的 HTTPS 或 Git 代理，脚本不会改动 Git 的全局设置。该检查还会提示仓库根目录是否包含 `deck.pdf`。它只检查版本和文件，不能代替实际启动、网页访问和赛事回执核对。

## 赛前留档

按 [BayHack 提交指南](https://bayhack.cn/guide/#submission) 填写 Gitee 仓库主页，核对平台记录的 Git 版本。提交时另行核对公开演示视频及封面。路演文件 `deck.pdf` 与终版单文件 `index.html` 已保存在默认分支根目录，更新后请同步到两端，并在赛事平台确认归档与下载核对。保留回执与视频地址，不要把私人回执放入公开仓库。
