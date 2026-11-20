# 提瓦特漫游 · dshcard-genshin

《提瓦特漫游》是给 [DSH Tavern](https://github.com/flizzywine/dsh-tavern) 做的简体中文同人角色卡。在星落湖和可莉打第一局牌，到猫尾酒馆挑战迪奥娜，或者从一张来历不明的蓝纸开始，和伙伴一起追查贯穿数个地区的故事。

**当前版本 v1.16.0**　[下载角色卡](https://github.com/weixinlll/dshcard-genshin/releases/latest) · [安装 DSH Tavern](https://github.com/flizzywine/dsh-tavern#快速开始)

<img src="docs/images/cover.webp" width="300" alt="提瓦特漫游角色卡封面，荧与派蒙在星落湖" />

## 导入就玩

1. 到 Releases 下载 `teyvat-roaming-v1.16.0.dshcard`，在 DSH Tavern 的「人物卡库」导入。卡内已打包舞台、配音、地图及旅行插件，保留导入页默认的插件启用选项。
2. 打开《提瓦特漫游》的舞台标题页。先玩牌局就选「开始蒙德序章」，跟着投骰、选技能、确认出招。序章和湖岸护送可以离线玩。想和角色自由对话就选「进入剧情」，使用酒馆里已配置的聊天模型。
3. 想探索、组牌或做同行故事，从聊天输入区旁打开「旅行与打牌」。已有旧版时可在人物卡库原位更新，更新预览里采用随卡新版素材。桌面端出现插件重启提示时，重启后再回到原存档。

本版按 DSH Tavern 3.3.0 的桌面接口验收。卡包约 566 MiB，首次导入会安装四个随卡素材包。

## 进游戏后玩什么

| 入口 | 可以做什么 |
| --- | --- |
| **进入剧情** | 从星落湖的可莉、猫尾酒馆的迪奥娜、净善宫的纳西妲三段相遇开始。想追长线可问「那张蓝纸，是谁在等回信？」。《第七封回执》有五幕和四种收尾，走到哪一步由实际发生的对话和行动决定。 |
| **旅行与打牌 → 旅行 / 伙伴** | 在 270 个地点查居民、探索、接委托、寻牌，邀请伙伴同行或赠礼。从「故事手记」追踪约定、同行后记和个人线。第一次赴约留下的话，在读档后仍可以接着用。 |
| **开始蒙德序章** | 从星落湖练习一路打到猫尾酒馆。点技能先看骰子费用、目标和预计效果，再确认出招。练习后可在旅行插件自由切磋、打野战、组牌。 |
| **旅行与打牌 → 引仙灵** | 选一条光路，翻动三座会联动的石灯。解开机关可获得能编入牌组的行动牌。离开前的灯光状态会保存。 |
| **旅行手册 → 湖岸护送** | 记灯号、选航道、分配灯油，和安柏或凯亚合作。靠岸或搁浅都能把当局经历带回聊天。 |
| **旅行手册 → 衣装与表情** | 对照人物立绘、表情、语音和字幕。275 名人物均已绑定 Fish Audio，117 人默认使用本人中文录音作参考，其他角色使用匹配音色。192 名重点角色各有独立的声音库备选。剧情合成需配置 Fish Audio 服务及 API Key。人物声音页也可以手动切到设备的中文朗读。 |

## 实机画面

![璃月舞台上胡桃与七七同框，胡桃正在说话](docs/images/stage.webp)

**蒙德序章**　出手、受击和生命值变化按交锋顺序播放。画面为荧的风元素爆发，左侧出现本人录音的字幕。敌方反击的出手声和命中声在减少动效模式也会播放。

![荧在蒙德序章打出风元素爆发，命中可莉牌面](docs/images/battle.webp)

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

生成的 `dist/client.js` 对应角色卡中的 `plugins/teyvat/client.js`。报告问题时可附上卡片版本、DSH Tavern 版本、开场选项和复现步骤。

## 来源

适配自 [Silly Teyvat](https://github.com/noetypes/silly-teyvat-dist) 的玩法与数据，接入 DSH Tavern 的人物、舞台与存档系统。本卡为非官方同人项目，原神角色、图像、声音及音乐归各原权利人所有。第三方素材来源和校验值随卡保留。源码所用许可证见 [AGPL-3.0](LICENSE) 和 [Silly Teyvat MIT 声明](LICENSE.silly-teyvat.txt)。
