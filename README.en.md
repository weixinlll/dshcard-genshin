# Teyvat Roaming · 提瓦特漫游

[简体中文](README.md) · [Current release v1.21.35](https://github.com/weixinlll/dshcard-genshin/releases/tag/v1.21.35)

Teyvat Roaming is an unofficial Genshin Impact adventure for the DSH Tavern stage. You arrive in Teyvat as yourself. Follow clues toward major events from the original, explore somewhere else, spend time with local characters, or talk someone into a game of Genius Invokation. Tavern's configured model continues the story, the stage presents it, and confirmed developments can carry into later turns. The play interface and story are in Simplified Chinese.

![v1.21.21 gameplay back at the Cat's Tail after a match with Diona](docs/images/v12121-stage.webp)

## v1.21.35

The story journal, card table, and journey panels load their content automatically. They show progress while loading and offer a retry or a return to the stage on failure. The atlas paints its overview first, loads visible map tiles in batches, and builds the location list when you open search. Free-roaming turns reuse dialogue data already loaded for settlement, and the full card catalogue is cached after the first visit. Resuming a save goes straight to the resume screen.

The Genshin wordmark stays on screen for the full one-second intro. Choose Start to preview the Stormbearer Coast opening or switch to Klee’s scene at Starfell Lake. The coast scene shows Lumine fishing Paimon out of the sea and later setting out for Mondstadt with her. The Statue of the Seven and Whispering Woods are leads you can follow through dialogue. Your name and background are optional. You can also ask to begin a named act or chapter.

The story covers Natlan Act VI, the Paralogism interlude, the prelude and ten acts of Song of the Welkin Moon, and Snezhnaya through Chapter VII Act VI. The stage can use matching illustrations when their characters, location, and depicted actions appear in the scene.

Select a commission marker on the travel map to draft a line of stage dialogue, or ask Katheryne directly about available work. Use free-form dialogue to ask for details, accept a job, investigate on site, and report back. You can also ask about the reward afterward. Match setup and the board fill the stage, and you can bring the result back into the conversation.

## Project design

| Feature | How it plays |
| --- | --- |
| Your own identity | Introduce yourself, observe, offer help, decline, or leave. The Traveler and local characters have their own roles and experiences. |
| Free-form play and an optional main story | Ask for directions, investigate a disturbance, or interview someone who was there. You can also stay in town and spend the evening talking. |
| Dialogue that leads to playable encounters | Agree to a match in conversation, play it at the card table, and take the actual result back into the same game. |
| A stage that follows the scene | Portraits, expressions, backgrounds, music, and illustrations follow characters, locations, and events. |
| Reference pages within the stage | The story journal shows confirmed events. The map helps you find and mark places. The Character Archive holds profiles, outfits, illustrations, and recordings. |

## How the main story fits into free-form play

Both openings give you a scene you can investigate or leave. Write what you say or do directly on the stage. The model uses your location, relevant characters, bundled references, and confirmed events to continue the scene. You decide when to pay, make a promise, leave, or accept an invitation.

The story uses original dialogue and scene writing to connect major events from the original across six regions. Each node has a setting, relevant characters, and a fact that can be established through firsthand experience or a source.

| Chapter | Example story material |
| --- | --- |
| Mondstadt prologue | Directions from Starfell Lake, a disturbance in the woods, and the Stormterror crisis |
| Liyue | The Rite of Descension and its aftermath |
| Inazuma | The Vision Hunt Decree and events around the duel before the throne |
| Sumeru | Dream anomalies, recurring events, and the people investigating them |
| Fontaine | An opera-house case, testimony, rescues, and the prophecy |
| Natlan | The pilgrimage, preparations, and accounts from those who return |

1. **Choose whether to follow a lead.** Ask Klee which road leads to Mondstadt and what landmarks to look for, or start a different conversation.
2. **The turn receives relevant context.** The plugin uses your input, location, and progress to select references and the fact this scene can establish.
3. **Confirmed events enter the journal.** After the turn settles, the plugin checks the reply for what happened. A named eyewitness or their record can also establish an event. Plans and rumors can remain part of the conversation.
4. **Check progress whenever you want.** Open **主线记录** from the toolbar or press `J` on the stage. Where the host can return to the input, **带线索回舞台** brings a sample action back to the composer and preserves an existing draft.

![The story journal after asking for directions, with the next lead and one confirmed event](docs/images/v12121-journal.webp)

## Stage, travel, and card matches

**Stage presentation.** The opening poster fades into the title screen and can be skipped. Portraits, expressions, dialogue bubbles, music, sounds, and CGs depict the current scene. A host with the relevant presentation support can show brief wind, lightning, dream, or water effects at a confirmed story event. Motion effects respect reduced-motion settings.

**Travel and the Character Archive.** The map shows places, waypoints, events, and custom markers. In dialogue, you can describe where you want to go and what you intend to do there. The Character Archive has profiles, outfits, expressions, bundled recordings, and illustrations. Illustrations can have location, cast, and trust conditions. Some also require a matching action in the scene.

**Genius Invokation.** Open the table from the title screen or the stage toolbar, or invite a character in conversation. Once they agree, the end of the turn can offer a match. Choose standard or tutorial rules, confirm your elemental dice, review costs and opponent intent, and play your hand and skills. Hosts that can return to the input show **带着战报回到对白** after settlement. A live-model test arranged and played a match with Diona, then confirmed that the next reply received its actual result.

![Elemental dice confirmation in a v1.21.21 match arranged with Diona through dialogue](docs/images/v12121-table.webp)

**Side stories, invitations, and commissions.** The authored game layer includes The Seventh Receipt, duelist stories, companion invitations, and Guild commissions. Eligible challenges can award cards. In free roaming, players can ask for work, make plans, and help out through dialogue. Dedicated settlement actions depend on the current save, conditions, and host APIs. [v1.20.14 release notes](https://github.com/weixinlll/dshcard-genshin/releases/tag/v1.20.14)

## Runtime, data, and source

| Layer | Responsibility | Files |
| --- | --- | --- |
| Card and world book | Opening, stage pages, and references for people, places, and world mechanics | `card.json` and `dsh.json` in the release |
| Roaming and story | Select turn context, recognize natural leads, check evidence, and update the journal | [roaming.mjs](plugin/roaming.mjs), [roaming-plot.mjs](plugin/roaming-plot.mjs), [campaign-acts.mjs](plugin/campaign-acts.mjs) |
| Bundled plugin | Tavern integration, turn data, stage cues, and match results | [index.mjs](plugin/index.mjs), [client.js](plugin/client.js) |
| Rules and illustration conditions | Travel, deck and match state, commissions, rewards, and CG conditions | [journey.mjs](plugin/journey.mjs), [stage-cg.mjs](plugin/stage-cg.mjs), bundled `plugins/teyvat/rules.mjs` |
| Presentation and packaging | Stage pages, audiovisual feedback, and the distributable card | [roaming-stage-pages.mjs](scripts/roaming-stage-pages.mjs), [table-fx.mjs](table-fx.mjs), [repack-roaming.mjs](scripts/repack-roaming.mjs) |

DSH Tavern provides the model, stage renderer, saves, and asset library. The bundled plugin passes the state for the current turn to the appropriate panel or the next model request. The rules engine settles matches and rewards.

The approximately **723 MiB** release archive contains the card, plugin, and one combined asset pack.

| Packaged content | Count |
| --- | ---: |
| Asset manifest entries | 5,089 |
| Character and creature definitions | 279 |
| Background entries | 601, including 330 offline detail tiles |
| Scene illustration rules | 494 |
| Music entries | 311 |
| Sound and recording entries | 736 |
| World-book entries | 573 |

## Performance and compatibility

The map paints the overview before loading detail tiles. The Character Archive loads the featured portrait first and batches visible thumbnails. End-of-turn stage cues share a single state read. Hosts with direct panel support can open the story journal and card table without an intermediate page.

Local DSHT browser measurements included a first open and a repeat open. Measurements end when the content, map canvas, or featured portrait becomes visible. Results depend on the host, save, and device.

| Interface | Before | After |
| --- | ---: | ---: |
| Story journal | 2.07–3.05 s | About 0.54 s |
| Travel map | 1.72–1.84 s | 0.57–0.74 s |
| Card table | 1.60–2.18 s | 0.67–0.86 s |
| Featured archive portrait | — | 1.17–1.71 s |

An unmodified DSH Tavern 3.4.0 test environment used compatibility pages and passed full import, in-place update, new-game entry, and navigation between the main panels. Full import took about 3 min 22 s and card selection to the title took about 33–44 s. From **进入剧情** to free input took about one second. The two live-model dialogue responses took about 5.9 and 7.7 seconds.

## Install and try it

1. Download `teyvat-roaming-v1.21.35.dshcard` and import it in the DSH Tavern character library. To keep existing saves, select the original card and use **Update** with that same file. [Full download](https://github.com/weixinlll/dshcard-genshin/releases/download/v1.21.35/teyvat-roaming-v1.21.35.dshcard)
2. Start a new game or resume from play history. Open the stage, choose **启程**, select an opening, then choose **开始旅程**. In ordinary chat, press `F12` or use the stage button to return.
3. At the end of an exchange, use **自由输入** and press Enter to send your action. Free-form dialogue uses your configured Tavern model. Live speech uses the host's speech service.

| Situation | What to do |
| --- | --- |
| `J` types into the composer | Use the **主线记录** toolbar button or press `J` after editing. |
| A match invitation does not appear | Ask a character to play in dialogue, or open **七圣牌桌** from the toolbar. |
| An older host omits the table's return button | Press the **七圣牌桌** toolbar button again to return to dialogue. |
| The plugin panel is unavailable | Check that the bundled plugin is enabled in the card details, then reopen the save from history. |

## Development

Use Node.js 22 or later and the matching Silly Teyvat data.

```sh
git clone https://github.com/noetypes/silly-teyvat-dist.git ../silly-teyvat-dist
git -C ../silly-teyvat-dist checkout b8beca7f67a80b96942ab9d7ac5b522ef9898958
npm ci
npm run build:client -- ../silly-teyvat-dist
```

The client build writes `dist/client.js`. The release also includes generated rules, catalogs, music indexes, and runtime data under `plugins/teyvat/`. Repacking requires a supported older full archive and a DSHT work directory containing the ZIP, asset library, and page-validation modules. Use a new output file.

```sh
node scripts/repack-roaming.mjs <base.dshcard> <output.dshcard> <DSHT-root> <silly-teyvat-dist> <wordmark.mp4>
```

When reporting a bug, include the card and host versions, how you opened the save, the relevant input, and screenshots. For a slowdown, mention whether it occurs during game entry, panel navigation, or model generation. [Issue tracker](https://github.com/weixinlll/dshcard-genshin/issues)

## Credits and licenses

Adapted from Silly Teyvat for the DSH Tavern stage. The source is licensed under AGPL-3.0. Genshin Impact characters, imagery, music, and voices belong to their respective rights holders. The card includes asset credits. [Silly Teyvat](https://github.com/noetypes/silly-teyvat-dist) · [DSH Tavern](https://github.com/flizzywine/dsh-tavern) · [AGPL-3.0](LICENSE) · [Silly Teyvat MIT notice](LICENSE.silly-teyvat.txt)
