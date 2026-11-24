# Teyvat Roaming · 提瓦特漫游

[English](README.en.md) · [简体中文](README.md) · [Download v1.20.14](https://github.com/weixinlll/dshcard-genshin/releases/tag/v1.20.14)

**A duel by Starfell Lake. A letter years overdue. A journey shaped by the promises you keep.**

Teyvat Roaming is a fan-made Genshin Impact adventure for the DSH Tavern stage. Klee can invite you to a match, an Adventurers’ Guild commission can come up mid-journey, and a strange sheet of blue paper can set a five-act story in motion. Follow the mystery across Teyvat or spend the day dueling, guiding a Seelie home, and getting to know your companions.

The game is written in Simplified Chinese. This guide covers installation, compatibility, and what to play first.

![Klee and Paimon at Starfell Lake with actions below the stage dialogue](docs/images/stage.webp)

## What to play

| Feature | Where to find it | What you can do |
| --- | --- | --- |
| **The Seventh Receipt** | End-of-round choices or **Journey & Invitations** | Follow the blue letter from Starfell Lake to The Cat’s Tail, Stone Gate, and the House of Daena. Two pivotal choices lead to four endings. Evidence can come from events you’ve already completed. |
| **Genius Invokation table** | Klee’s invitation, the top-bar card icon, or `B` | Pick standard or tutorial rules, set your difficulty, roll dice, and swap your opening hand. Read opponent intent and check costs before committing to a move. Browse the card archive mid-match. |
| **Duelist Stories** | **Travel Journal** | Browse portrait cards by region or search by name. The 169 duelists each have two playable routes, with different match conditions and victory scenes. |
| **Commissions and Seelies** | End-of-round choices or **Journey & Invitations** | Take a commission with a companion, investigate on site, or fight in the field. Solve linked lantern puzzles to guide Seelies home and earn cards you can add to your deck. |
| **Map and Character Archive** | Top-bar icons or `M` / `E` | Find waypoints, residents, bosses, and local events. Mark places to revisit and browse portraits, expressions, illustrations, and bundled voice clips. |

## What ships with v1.20.14

These counts are from the full card archive. Portrait assets, outfit entries, and expression illustrations are counted separately. Audio is grouped by where it is used.

| Category | Included in the full card | Where you’ll see or hear it |
| --- | --- | --- |
| **Character profiles and portraits** | **279** character and creature profiles, **171** with stage portraits. **434** outfit entries, **325** with stage art | The stage updates its cast to match the location, companions, and story. Browse outfits in the Character Archive. |
| **Avatars, expressions, and CG** | **1,061** distinct avatar and expression images, **1,249** expression-book images, and **494** CGs with story categories | Characters change expressions during dialogue. Editable scene conditions determine which CGs can appear automatically. |
| **Backgrounds and maps** | **601** scene backgrounds, **8** travel regions, **270** locations, and **330** offline detail tiles | Zoom in for terrain, find waypoints, residents, bosses, and local events, or place your own markers. |
| **Music** | **311** tracks | Hear music change with locations and scenes. |
| **Voice and sound** | **555** voice archive clips, **165** travel scene audio clips, and **16** stage and battle sound effects | Preview bundled character recordings and hear story cues, moves, and match results. Live generated narration requires Fish Audio configuration. |
| **World book** | **578** entries covering **279** profiles, **270** locations, **8** regions, **15** mechanics, **4** story entries, **1** encyclopedia entry, and **1** gameplay entry | Gives dialogue context about characters, locations, elemental mechanics, and the journey. |
| **Stories and challenges** | **3** opening scenes, a **5**-act main quest with **4** endings, **169** duelists with **338** routes, and **3** Seelie courts with **6** routes | Learn the table with Klee, turn duelist stories into clues for the main quest, or guide a Seelie home and bring its reward card into your deck. |

### How a journey plays out

- **Act on the conversation.** When Klee invites you to play, take the invitation straight from the dialogue to the card table. Main story scenes and commissions can also open from the round you are reading and return you to that conversation when you leave.
- **Follow choices through.** Gather clues from completed encounters and make decisions that shape the main quest. Commissions and Seelie encounters have their own dialogue and scenery, with completed events recorded in your history.
- **Read the table before acting.** Choose rules and difficulty, confirm your elemental dice, and check skill costs, move previews, and opponent intent. Open the card archive for a closer look and return to the same match.
- **Explore at your own pace.** Find waypoints and encounters on the map, then see the stage update when you arrive. Browse character profiles, expressions, and voice clips between scenes.


## Screenshots

### The card table

Opponent intent, elemental dice, skills, and your hand share one board. The screenshot shows the tutorial match entered through Klee’s invitation.

![A live Genius Invokation match showing the two active characters, cards, and dice](docs/images/battle.webp)

### Main story and commissions on stage

| The Seventh Receipt | Local commission |
| :---: | :---: |
| ![Main story dialogue and investigation choices at Starfell Lake](docs/images/main-story.webp) | ![Klee presents a local commission with options to accept it or return to dialogue](docs/images/commission.webp) |

### Travel map and duelist journal

| Waypoints and local events | Duelist story cards |
| :---: | :---: |
| ![Teyvat map with place markers and destination details](docs/images/map.webp) | ![Duelist Stories gallery with regional filters and character cards](docs/images/rivals.webp) |

[Character Archive](docs/images/characters.webp) · [Voice archive](docs/images/voices.webp) · [Seelie puzzle](docs/images/seelie.webp) · [Portrait stage on mobile](docs/images/stage-mobile.webp)

## Install or update

1. **New players** download `teyvat-roaming-v1.20.14-full.dshcard` (about 824 MiB) from the Release page and import it into the DSH Tavern character library. It bundles the card, its plugin, and all four asset packs.
2. **Updating from v1.20.13**. Select your existing card and use **Update** with `teyvat-roaming-v1.20.14-update.dshcard` (about 36 MiB). It reuses the installed asset packs. If Tavern reports missing packs, use the full download through **Update** on the same card.
3. **Start playing**. Open the card and enter the stage. Choose an opening scene or use the top-bar card-table shortcut. The authored scenes and local gameplay are ready to play. Free-form chat uses the model configured in your Tavern.
4. **Find stage actions**. Read to the end of the current exchange, then look by **Generate Choices** and **Free Input**. Available actions depend on location, companions, and progress. The commission scene has a toggle for its end-of-round shortcut.

The card supports stage pages and full-screen plugin panels on DSH Tavern 3.4.0. **Inline round actions and native stage scenes** require a host that consumes `roundAction` and accepts temporary plugin scenes. This release supplies a Windows compatibility patch for host revision `d0ba384`. On a standard host, use **Journey & Invitations** and the card table from the top bar. [Release downloads](https://github.com/weixinlll/dshcard-genshin/releases/tag/v1.20.14) · [DSH Tavern](https://github.com/flizzywine/dsh-tavern)

### Troubleshooting

- **Plugin panel unavailable**. Open the card details and check that its bundled plugin is enabled. After updating, quit DSH NEXT fully, reopen it, and resume from history.
- **Only Free Input appears**. Check stage compatibility first. With a compatible host, available actions also depend on your location, progress, and commission shortcut preference. You can browse the current activities under **Journey & Invitations**.
- **Voice playback**. Bundled clips are available in the voice archive. Live narrative speech uses a configured Fish Audio service.

## Source and development

| Path | Purpose |
| --- | --- |
| `plugin/index.mjs` | Tavern handlers, stage actions, and narrative settlement |
| `plugin/journey.mjs` | Travel, commissions, parties, battles, and save state |
| `plugin/letters.mjs`, `plugin/rival-episodes.mjs` | Main quest and duelist stories |
| `plugin/client.js`, `table-fx.mjs`, `table-audio.mjs` | Stage panels and audiovisual feedback |
| `scripts/bundle-client.mjs` | Development client build |

Use Node.js 22 or later.

```sh
git clone https://github.com/noetypes/silly-teyvat-dist.git ../silly-teyvat-dist
git -C ../silly-teyvat-dist checkout b8beca7f67a80b96942ab9d7ac5b522ef9898958
npm ci
npm run build:client -- ../silly-teyvat-dist
```

The development build writes `dist/client.js`. The full card archive contains generated rules, catalogs, packaged audio indexes, and other runtime assets under `plugins/teyvat/`. Include your card and Tavern versions, steps, and screenshots in bug reports. [Issue tracker](https://github.com/weixinlll/dshcard-genshin/issues)

## Credits and licenses

Adapted from Silly Teyvat for DSH Tavern. Teyvat Roaming is an unofficial fan project. Genshin Impact characters, imagery, music, and voices belong to their respective rights holders. Asset credits are included with the card. [Silly Teyvat](https://github.com/noetypes/silly-teyvat-dist) · [AGPL-3.0](LICENSE) · [Silly Teyvat MIT notice](LICENSE.silly-teyvat.txt)
