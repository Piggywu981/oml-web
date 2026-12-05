# One More Lawn — Web

浏览器版 One More Lawn（Steam appid 5378110，游戏版本 unknown）。

- 在线游玩：https://piggywu981.github.io/oml-web/
- 本地预览：`node serve.js . --base /oml-web --port 8080`
  然后打开 http://127.0.0.1:8080/oml-web/

## 说明

站点是游戏的静态解包产物，没有修改任何游戏逻辑。唯一的改动是在 `index.html` /
`editor.html` 注入了一行 `<base href="/oml-web/">`，让使用文档相对路径的
`assets/…` 在项目页子路径下也能正确解析。`index.html` 另注入了一段联机面板缩放适配：
游戏里只有这个面板用固定 px，其余 UI 都跟随 `#ui` 字号缩放，小窗口下会显得过大；
注入的规则让它使用与游戏卡片相同的缩放公式。
另外把 `src/net/transport-ws.js` 里的 `ws://` 改成按页面协议选择 `ws://` / `wss://`，
使 https 页面能连公网中继。

支持：单机、音效与电台音乐、本地存档（IndexedDB）、地图编辑器（`editor.html`）。

不支持：Steam 成就同步、云存档、创意工坊 / mod、自定义皮肤、方向盘力反馈。
联机走 WebSocket 中继（当前构建未内置中继地址）。

## 联机

页面会按自身协议自动选择 `ws://` / `wss://`，用 `?relay=中继地址` 指定中继。
本构建没有内置默认中继地址；中继可用 `tools/relay.js` 自行部署。

## 部署

仓库根目录就是站点根，已放置 `.nojekyll` 跳过 Jekyll。在仓库
Settings → Pages 选择 “Deploy from a branch”、分支 `main`、目录 `/` 即可。

## 版权

游戏内容版权归原作者所有。本仓库由所有者确认已获发行授权后部署；
如权利人要求，请通过 Issue 联系下线。
