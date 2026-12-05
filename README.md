# One More Lawn — Web

浏览器版 One More Lawn（Steam appid 5378110，游戏版本 1.0.6）。

- 在线游玩：https://piggywu981.github.io/oml-web/
- 本地预览：`node serve.js . --base /oml-web --port 8080`
  然后打开 http://127.0.0.1:8080/oml-web/

## 说明

站点是游戏的静态解包产物，没有修改任何游戏逻辑。唯一的改动是在 `index.html` /
`editor.html` 注入了一行 `<base href="/oml-web/">`，让使用文档相对路径的
`assets/…` 在项目页子路径下也能正确解析。

支持：单机、音效与电台音乐、本地存档（IndexedDB）、地图编辑器（`editor.html`）。

不支持：Steam 成就同步、云存档、创意工坊 / mod、自定义皮肤、方向盘力反馈、
Steam 联机。缺少这些能力时游戏会自动降级，不会崩溃。

## 部署

仓库根目录就是站点根，已放置 `.nojekyll` 跳过 Jekyll。在仓库
Settings → Pages 选择 “Deploy from a branch”、分支 `main`、目录 `/` 即可。

## 版权

游戏内容版权归原作者所有。本仓库由所有者确认已获发行授权后部署；
如权利人要求，请通过 Issue 联系下线。
