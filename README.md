# 提瓦特漫游 · dshcard-genshin

《提瓦特漫游》是给 [DSH Tavern](https://github.com/flizzywine/dsh-tavern) 做的简体中文同人角色卡。在星落湖和可莉打第一局牌，到猫尾酒馆挑战迪奥娜，或者从一张来历不明的蓝纸开始，和伙伴一起追查贯穿数个地区的故事。

**当前版本 v1.20.12**　[下载角色卡](https://github.com/weixinlll/dshcard-genshin/releases/latest) · [安装 DSH Tavern](https://github.com/flizzywine/dsh-tavern#快速开始)

<img src="docs/images/cover.webp" width="300" alt="提瓦特漫游角色卡封面，荧与派蒙在星落湖" />

## 导入就玩

1. 首次安装下载 `teyvat-roaming-v1.20.12-full.dshcard`，在 DSH Tavern 的人物卡管理页导入。随卡插件和四个素材包一并安装。
2. 在《提瓦特漫游》的旅行手册选「进入剧情」或「七圣牌桌」。预写的剧情和牌局可直接游玩，自由对话使用酒馆已配置的模型。
3. 已有旧版时，在人物卡管理页选中原卡，点「更新」，选择 `teyvat-roaming-v1.20.12-update.dshcard`。更新后从游玩历史继续原会话。

本版适配 DSH Tavern 3.4.0 的舞台卡页和面板。原生对白演出、轮末按钮和即时换景需要舞台包支持对应能力。

## 进游戏后玩什么

| 入口 | 可以做什么 |
| --- | --- |
| **进入剧情** | 从星落湖的可莉、猫尾酒馆的迪奥娜、净善宫的纳西妲三段相遇开始。想追长线可问「那张蓝纸，是谁在等回信？」。《第七封回执》有五幕和四种收尾，走到哪一步由实际发生的对话和行动决定。 |
| **旅程与邀约** | 查居民、探索、接委托、赠礼，或从旅行手记追踪约定、同行后记和个人线。 |
| **旅行手记 → 牌手见闻** | 从 169 位牌手中选人赴约。每人有原创故事和两条可玩的路线，赢下一局后可解锁对应结局。 |
| **七圣牌桌** | 选择规则和难度，查看骰子费用、目标和预期效果后出招。完整牌库会显示未收藏的牌和获取途径。 |
| **旅程与邀约 → 引仙灵** | 选一条光路，翻动会联动的石灯。解开机关可获得能编入牌组的行动牌。离开前的灯光状态会保存。 |
| **旅行手册 → 人物志** | 浏览人物立绘、表情、原声和场景插画。剧情语音合成需配置 Fish Audio，留声册里的随卡录音可直接试听。 |

## 实机画面

![星落湖开场，可莉与派蒙同框](docs/images/stage.webp)

**牌手见闻**　从丽莎的故事进入正式牌桌。桌面同时显示对手意图、元素骰、手牌和可用技能。

![书脊里的归还日，丽莎与荧的正式牌桌](docs/images/battle.webp)

**引仙灵**　同一处庭有两条光路。先看各自的提示和奖励，再决定翻哪盏灯。

![旅行插件中的仙灵之庭，显示分支、石灯和路线奖励](docs/images/seelie.webp)

宽屏可以同时保留两位说话者，手机舞台优先展示当前发言者。[查看手机舞台](docs/images/stage-mobile.webp)

## 插件源码

| 路径 | 用途 |
| --- | --- |
| `plugin/index.mjs` | 注册宿主接口，读取当前档，结算信赖、地点和剧情状态 |
| `plugin/journey.mjs` | 旅行、组队、委托、牌桌行动与界面视图 |
| `plugin/letters.mjs`、`threads.mjs`、`invitations.mjs`、`outings.mjs` | 长篇剧情、伙伴故事、邀约及同行后记 |
| `plugin/client.js`、`table-fx.mjs`、`table-audio.mjs` | 旅行面板与牌桌演出 |
| `scripts/bundle-client.mjs` | 将浏览器入口打包为 DSH 可加载的 `client.js` |

仓库保存插件源码。卡片、舞台页面和发布用资源随 Release 里的角色卡分发。解包后可在 `assets/teyvat/credits/fish-voices.json` 查看角色对应的 Fish 音色、试听链接和已查到的中文配音名单。调试插件时可从角色卡 ZIP 的 `plugins/teyvat/` 目录取得运行期的 `catalog.mjs`、`rules.mjs`、`art.mjs`、`openings.mjs` 和 `assets/`。在工作副本中保留这些数据文件，用仓库内的服务端模块覆盖同名文件。源码中的 `plugin/openings.mjs` 是开场写作输入，运行时用卡内已构建的 `openings.mjs`。

如需重新构建客户端，使用 Node.js 22 或更新版本，在仓库根目录执行以下命令。

```sh
git clone https://github.com/noetypes/silly-teyvat-dist.git ../silly-teyvat-dist
git -C ../silly-teyvat-dist checkout b8beca7f67a80b96942ab9d7ac5b522ef9898958
npm ci
npm run build:client -- ../silly-teyvat-dist
```

开发构建写入 `dist/client.js`。发布包中的 `plugins/teyvat/client.js` 额外带有随卡元素骰图片和地图音乐索引。报告问题时可附上卡片版本、DSH Tavern 版本、开场选项和复现步骤。

## 来源

适配自 [Silly Teyvat](https://github.com/noetypes/silly-teyvat-dist) 的玩法与数据，接入 DSH Tavern 的人物、舞台与存档系统。本卡为非官方同人项目，原神角色、图像、声音及音乐归各原权利人所有。第三方素材来源和校验值随卡保留。源码所用许可证见 [AGPL-3.0](LICENSE) 和 [Silly Teyvat MIT 声明](LICENSE.silly-teyvat.txt)。
