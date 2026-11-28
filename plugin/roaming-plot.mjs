import {acts} from './campaign-acts.mjs'
import {northernActs} from './northern-plot.mjs'
import {plotCgDirections} from './stage-cg.mjs'

const chapters = {
  mondstadt:'蒙德序章',liyue:'璃月第一章',inazuma:'稻妻第二章',sumeru:'须弥第三章'
}
const alternateRoutes = new Set(['attack-air','attack-shelter','sumeru-track','sumeru-desert-talk'])
const openingLeads = {
  shore:'可莉，从这里去蒙德城该走哪条路？',
  'mondstadt-statue':'我沿派蒙指的路往星落湖的七天神像走，看看队伍在那里发现了什么。',
  'mondstadt-forest':'我沿湖往低语森林走。听见动静时，我先停在能看清林子的位置。',
  scout:'我沿大路继续往蒙德走，看看前面的巡逻骑士是不是需要帮忙。',
  wings:'我去蒙德喷泉广场找安柏，问她带来的风之翼是怎么用的。',
  attack:'我留在蒙德喷泉广场，看看风忽然变大时，附近的人出了什么事。',
  landing:'我回到蒙德喷泉广场，看看谁在清点伤员，有没有我能帮忙的事。',
  knights:'我去西风骑士团总部找琴，告诉她我亲眼看到的事，问她打算从哪里查起。',
  'the-bard':'我去蒙德喷泉广场，想打听有没有人认识和巨龙说话的那位少年。',
  'windrise-farewell':'我想去风起地和温迪聊聊，问他下一站的消息。'
}
const witnessPoints = {
  shore:'可莉、派蒙或路人已经说清从星落湖沿哪个地标走能上通往蒙德的路，就算确认此场。玩家不必当轮离开星落湖，也无须先找齐同行者。',
  'mondstadt-forest':'亲眼看见少年试着安抚巨龙后巨龙离开，或实际查到能证实林中相会的见闻。身份与结晶用途仍待查。',
  scout:'安柏确认通往城门的具体路线或营地情况。可以绕营、帮忙或听她交代之后自己走。',
  wings:'安柏实际展示或说明风之翼，被玩家看见或问清。是否使用由本人决定。',
  attack:'风魔龙已经袭城，并发生了可见的应急行动或收到对应目击证词。只有看到起风，事件尚未确认。',
  landing:'风魔龙已经退开，凯亚当场提出去骑士团总部或由可靠见证人传达他的邀约。',
  knights:'琴或丽莎实际说明城外庙宇与龙灾有关，并让当前人物知道要查哪些地方。',
  'dvalin-freedom':'特瓦林已摆脱侵蚀并能自己行动。听到众人准备出发、见到光效或交战中途都不算。'
}
const additionalWitnesses = {
  shore:['可莉'],
  'mondstadt-forest':['温迪','特瓦林','空','荧'],
  attack:['凯亚','空','荧']
}

// Each entry gives an outsider a way to witness the event and a fact that can
// be established before the next act. The observer never inherits a lead role.
const laterActs = [
  ['fontaine-trial','枫丹第四章','白露与黑潮的序诗','欧庇克莱歌剧院的首案','starter-opera-epiclese','琳妮特',
    '我想在歌剧院看看林尼的演出。出了事的话，我先留在观众席，问剧务能去哪听审。',
    '林尼表演中发生命案，芙宁娜推动指控，那维莱特主持审判。可从舞台装置、通道和在场证词逐步查明真相。林尼的出身并不等同于本案罪证。',
    '目击庭审开始梳理演出事故，并在结论出来后核实林尼为何没有被判有罪。'],
  ['fontaine-rain','枫丹第四章','仿若无因飘落的轻雨','娜维娅追查旧案','starter-opera-epiclese','娜维娅',
    '我去歌剧院侧廊找娜维娅，问她现在最想核实哪一份证词。',
    '娜维娅为父亲的旧案和连环失踪案追查证据。原始胎海之水与溶解现象相关。玛塞勒与瓦谢的关系要经证物和审判逐步建立，旁观者先接触实际证词。',
    '娜维娅或审判亲历者能确认新证据如何改写旧案，且已说清连环案与溶解的实际关联。'],
  ['fontaine-fortress','枫丹第四章','向深水中的晨星','水下的异常','starter-fortress-of-meropide','莱欧斯利',
    '我去梅洛彼得堡的接待处，问自己的身份能到哪里，以及最近发生了什么异常。',
    '莱欧斯利管理梅洛彼得堡。旅行者有独立的调查缘由，达达利亚失联和堡里的传闻须分开。普通访客可查记账、交接或获准的区域，由有权限的人说明其他部分。',
    '从在岗位上的人或可查记录确认达达利亚在堡中的异常去向。'],
  ['fontaine-primordial','枫丹第四章','谕示胎动的终焉之刻','梅洛彼得堡的水位','starter-fortress-of-meropide','莱欧斯利',
    '我去找莱欧斯利，问水位有了什么变化，我能不能帮忙转移附近的人。',
    '原始胎海水迫近，莱欧斯利和克洛琳德在现场应对，那维莱特用自己的力量封住缺口。外来者可以服从撤离安排、协助报信或向亲历者核对后果。',
    '缺口的实际威胁以及谁阻止了水继续涌入都已得到确认。'],
  ['fontaine-poisson','枫丹第四章','罪人舞步旋','白淞镇的灾后名单','starter-poisson','娜维娅',
    '我去白淞镇找娜维娅，问眼下是先找失联的人，还是核对已经转移的人。',
    '水灾造成真实伤亡，娜维娅忙着确认镇民和同伴的下落。通过名单、遗留物或证人慢慢核对，给当事人空间。',
    '白淞镇水灾已发生，娜维娅或救援者确认核查后的具体伤亡或救援事实。'],
  ['fontaine-prophecy','枫丹第四章','罪人舞步旋','预言与歌剧院','starter-opera-epiclese','那维莱特',
    '我去歌剧院旁听与预言有关的审理。若有我看不到的部分，我事后向目击者求证。',
    '芙宁娜在公开审判中的处境、芙卡洛斯的计划以及那维莱特重获权能是不同层次的事实。吞星之鲸的危机由实际参与者应对。预言兑现的外观和枫丹人没有溶解的经过须按证据层次揭开。',
    '水灾与审判已有结果，当事人能确认枫丹人获救的事实。机密细节只有知情者可以透露。'],
  ['fontaine-bedtime','枫丹第四章','睡前故事','维摩庄的旧消息','map14-sumeru-vimara-village','派蒙',
    '我到维摩庄问派蒙，戴因斯雷布之前找过谁，有哪些事情还能查证。',
    '戴因斯雷布、命运的织机和卡利贝尔的往事在间隔的记忆与亲历中逐步相连。玩家以旁观者身份只能取得可核实的片段，空和荧各自处理与血亲有关的事。',
    '亲历者或留下的材料给出了可核对的新消息，不能把别人的记忆写成玩家自己的。'],
  ['natlan-pilgrimage','纳塔第五章','荣花与炎日之途','归火圣夜巡礼','starter-stadium-of-the-sacred-flame','卡齐娜',
    '我到圣火竞技场问卡齐娜这场巡礼是怎么回事，看看选手们准备得怎么样。',
    '卡齐娜参加归火圣夜巡礼。巡礼与纳塔派往夜神之国对抗深渊的机制有关。以观众、志愿者或有人相识的来访者参与，比赛和参赛选择由人物自己决定。',
    '巡礼已经举行，玩家确实得知卡齐娜的表现或队伍的去向。'],
  ['natlan-return','纳塔第五章','黑石湮落白石下','等待卡齐娜归来','starter-stadium-of-the-sacred-flame','玛拉妮',
    '我回竞技场找玛拉妮，问卡齐娜还没回来时，大家怎样接应。',
    '卡齐娜没有照预期归来，同行者进入夜神之国寻找她。地面上可以接应、留守或从亲历者处了解队伍遭遇。',
    '救援已经有结果，卡齐娜的去向由她本人或参与救援的人确认。'],
  ['natlan-smoke','纳塔第五章','镜与谜烟的彼方','古名与备战','starter-stadium-of-the-sacred-flame','希诺宁',
    '我找希诺宁问古名和各部族近来的备战，听听眼下哪件事最紧急。',
    '玛薇卡推动纳塔联手迎战，古名与亲历和归属有关。希诺宁与茜特菈莉各有职责，涉及旅行者的古名交由当事人。',
    '有当事人说明古名在备战中的作用，以及接下来能够实际支援谁。'],
  ['natlan-war','纳塔第五章','命定将焚的虹光','深渊来袭','starter-stadium-of-the-sacred-flame','玛薇卡',
    '我到竞技场查看消息，问前线和各部族缺的是什么，自己再决定能帮哪一边。',
    '深渊侵袭纳塔，多处战斗和撤离同时发生，六位英雄觉醒与玛薇卡以神之心激发的力量影响战局。玩家参与的局部战况按实际行动演，远处变化经传令或战后见闻得知。',
    '深渊进攻已经实际发生，并从玩家在场处或可靠前线证词确认一个明确的撤离或战斗结果。'],
  ['natlan-ode','纳塔第五章','炽烈的还魂诗','最后一战与归来','starter-stadium-of-the-sacred-flame','玛薇卡',
    '我去竞技场询问玛薇卡等人最后一战的准备。愿意的话，我可以留下接应回来的队伍。',
    '最后的决战与纳塔的存续、旅行者的古名，以及玛薇卡面对的代价相连。由实际人物决断和参战，可通过迎接归队、采访见证者或帮助伤员体验结果。',
    '最后一战已经结束，由归来的亲历者确认深渊威胁的实际结局。']
].map(([id,chapter,act,title,place,speaker,lead,lore,witness])=>({id,chapter,act,title,place,speaker,lead,lore,witness}))

const scenes = Object.entries(chapters).flatMap(([region,chapter]) =>
  acts[region].flatMap(([id,act,shot,speaker,, scene]) => alternateRoutes.has(id) ? [] :
    [{id,chapter,act,shot,speaker,...scene}])).concat(laterActs,northernActs)
const positions = new Map(scenes.map(({id},index)=>[id,index]))
const shoreFishing = {
  ...scenes[positions.get('shore')],
  title:'望风海岸的钓线',
  place:'map14-mondstadt-stormbearer-coast',
  speaker:'派蒙',
  cast:['派蒙','空','荧'],
  shot:'潮水的泡沫退下去时，钓线突然往海里偏了一下。',
  text:'两个月前，望风海岸的旅行者意外把派蒙从海里钓上来。派蒙后来成为向导。玩家可以见证那次相遇，也可以在当下陪她回岸边，由她按自己的记忆讲起。',
  tension:'先把落水的人拉上岸才谈缘由。旅伴可以在旁接应、递绳或单纯旁观。玩家可以自己选择是否下水或者帮忙。',
  lore:'钓起派蒙的是原作旅行者。只在玩家明确想钓鱼或帮忙时写出相应动作，保留旅行者与血亲的往事，别把两个月的相处当成刚刚发生。'
}
const fishingIntent = /(?:钓|捞|救).{0,8}派蒙|派蒙.{0,12}(?:钓|捞|落水|怎么认识)|望风海岸|流浪者的足迹/u

export function plotScene(progress) {
  if (progress?.next === null) {
    const lastWitness = positions.get(progress.witnesses?.at(-1)?.[0])
    const lastNote = scenes.findIndex(scene=>progress.last?.startsWith(scene.title+'：'))
    const completed = lastWitness ?? lastNote
    return completed >= 0 ? scenes[completed+1] : undefined
  }
  return scenes[positions.get(progress?.next) ?? 0]
}

function selectedScene(progress,input) {
  const current = plotScene(progress)
  if (!input || pausePlot.test(input)) return {scene:current}
  const clause = input.split(/[。！？；!?;\n]/u).find(part=>!declining.test(part) &&
    /(?:从.{1,30}(?:开始|接起|开始体验)|(?:体验|重访|重走|回顾|开启|转到|切到).{1,30})/u.test(part))
  const chapterTarget = clause && (scenes.find(scene=>clause.includes(scene.act.replace(/^(?:序奏|第.幕|间章第.幕) · /u,''))) ||
    scenes.find(scene=>clause.includes(scene.chapter) || clause.includes(scene.chapter.replace(/^.+?(第[一二三四五七]章)$/u,'$1')) ||
      scene.chapter=== '挪德卡莱 · 空月之歌' && clause.includes('空月之歌')))
  const forestTarget = current?.id==='mondstadt-statue' && input.split(/[。！？；!?;\n]/u).some(part=>
    !declining.test(part) && /(?:去|往|进|走进|赶到|直接到).{0,12}低语森林/u.test(part)) && scenes[positions.get('mondstadt-forest')]
  const target = chapterTarget || forestTarget
  const scene = target || current
  const fishing = scene?.id==='shore' && input.split(/[。！？；!?;\n]/u).some(part=>
    !declining.test(part) && (fishingIntent.test(part) || progress?.shoreRoute==='fishing' &&
      /钓线|落水|鱼竿|递绳|拉上岸|帮忙|继续|后来呢/u.test(part)))
  return {scene:fishing ? shoreFishing : scene,explicit:Boolean(target),jump:Boolean(target && target.id!==current?.id)}
}

export const plotSceneForInput = (progress,input) => selectedScene(progress,input).scene

function plotCue(progress, placeName, currentPlace) {
  const scene = plotScene(progress)
  if (!scene) return null
  const place = placeName(scene.place)
  const person = scene.cast?.find(name=>name!=='派蒙') || scene.speaker
  const ordinaryLead = '我去'+place+'找'+person+'，问眼下发生了什么，先听听当事人怎么说。'
  const lead = currentPlace===scene.place && scene.id!=='shore'
    ? scene.id==='mondstadt-forest' ? '我留在树后仔细看一会儿，听听那位少年有没有开口，看看巨龙的反应。'
      : '我留在'+place+'，想知道「'+scene.title+'」这件事眼下怎么样了。我先听当事人怎么说。'
    : openingLeads[scene.id] || scene.lead || ordinaryLead
  return {
    id:scene.id,
    chapter:scene.chapter,
    act:scene.act,
    title:scene.title,
    placeId:scene.place,
    place,
    lead,
    draft:lead
  }
}

export function plotJournal(progress, placeName, currentPlace) {
  const current = plotCue(progress,placeName,currentPlace)
  const completed = current ? positions.get(current.id) : scenes.length
  const notes = new Map(progress?.witnesses || [])
  const justCompleted = scenes[completed-1]
  if (!progress?.visitedOnly && justCompleted && progress?.last && !notes.has(justCompleted.id))
    notes.set(justCompleted.id,progress.last.replace(justCompleted.title+'：',''))
  const recorded = progress?.visitedOnly ? scenes.filter(scene=>notes.has(scene.id)) : scenes.slice(0,completed)
  return {current,following:progress?.following===true,
    completed:recorded.map(({id,chapter,act,title})=>({id,chapter,act,
      title:id==='shore' && progress?.shoreRoute==='fishing' ? shoreFishing.title : title,note:notes.get(id)}))}
}

const pausePlot = /(?:不想(?:接|走|玩|跟|继续|体验)?.{0,5}主线|(?:暂停|放下|先不管|先不走|先不接|先不推|先不继续).{0,5}主线|(?:现在|今天)不.{0,8}主线)/u
const startPlot = /(?:开始|接着|继续|体验|走|推进|进入|回到|追查).{0,8}(?:主线|蒙德序章)|蒙德序章.{0,8}(?:开始|继续|走起)/u
const naturalLeads = {
  shore:/(?:怎么|哪条路|从哪|带路|指路|往哪|问路).{0,14}(?:蒙德|低语森林)|(?:蒙德|低语森林).{0,14}(?:怎么走|怎么去|走哪|哪条路|问路|带路|指个方向)/u,
  'mondstadt-statue':/(?:去|走|找|问|靠近|看看|打听).{0,14}(?:七天神像|风神像|蒙德的路)|(?:神像|风元素).{0,8}(?:怎么|在哪里|共鸣)|跟.{0,8}(?:派蒙|荧).{0,8}(?:往山坡|进蒙德|去蒙德)/u,
  'mondstadt-forest':/(?:少年|巨龙|龙影|龙吟|林[中里间]的动静).{0,15}(?:看看|查看|观察|问|求证|靠近|做什么)|(?:看|问|查|靠近|跟上|听).{0,16}(?:少年|巨龙|龙影|龙吟|林[中里间]的动静)/u,
  scout:/(?:找|问|跟|帮|遇).{0,10}(?:安柏|巡逻骑士|侦察骑士)|(?:查|绕|看).{0,10}(?:路障|营地)/u,
  attack:/(?:看|问|查|帮|疏散|躲).{0,15}(?:风魔龙|龙灾|风暴|居民)/u
}
const explore = /(?:找|问|打听|查看|调查|核实|求证|看看|听听|观察|追查|跟上|接应|协助|疏散)/u
const followClue = /(?:哨声|声音从哪|动静|前面怎么了|发生了什么|带我过去|跟上去|跟过去|往那边看看|指的(?:方向|那条路)|听她说|听他说|继续听|接着听|接着问|继续问|后来呢|然后呢|再靠近|留在原地.{0,6}(?:听|看))/u
const cardGame = /(?:打牌|开一局|来一局|七圣召唤|切磋牌技|打(?:一|两)局|切磋一局)/u
const declining = /(?:不想|不打算|不准备|不必|不要|不去|先别|别去|改天再)/u
function plotAllowed(progress,input,scene,placeName,location) {
  if (!input || pausePlot.test(input)) return false
  const place = placeName(scene.place)
  const atScene = Boolean(place && location === place)
  const destination = place && new RegExp('(?:沿|去|往|到|前往|抵达|走进|进入).{0,12}'+place.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'u')
  return input.split(/[。！？；!?;\n]/u).some(clause=>{
    if (declining.test(clause)) return false
    if (startPlot.test(clause)) return true
    if (cardGame.test(clause)) return false
    if (naturalLeads[scene.id]?.test(clause)) return true
    if ((atScene || progress?.following) && followClue.test(clause)) return true
    if (scene.id!=='shore' && destination?.test(clause)) return true
    const specificallyNamed = [scene.title,...(scene.clues || [])].some(word=>clause.includes(word))
    const related = (atScene || (place && clause.includes(place))) &&
      [scene.speaker,...(scene.cast || [])].some(person=>person && clause.includes(person))
    return Boolean(explore.test(clause) && (specificallyNamed || related))
  })
}

const landmarkEffects = {
  'mondstadt-statue':'wind','mondstadt-forest':'wind',attack:'storm','dvalin-freedom':'wind',
  rite:'stone','liyue-osial':'tide','inazuma-signora':'thunder',
  'sumeru-repeat':'dream','sumeru-dreamer':'dream','fontaine-trial':'curtain',
  'fontaine-primordial':'tide','fontaine-poisson':'tide','fontaine-prophecy':'tide',
  'natlan-war':'embers','natlan-ode':'embers','nod-homecoming':'moon','winter-harbor':'frost'
}
const chapterEffects = {蒙德:'wind',璃月:'stone',稻妻:'thunder',须弥:'dream',枫丹:'tide',纳塔:'embers',挪德:'moon',至冬:'frost'}

export function plotPerformance(previous,next,place) {
  if (!next?.witnesses || next.witnesses.length <= (previous?.witnesses?.length || 0)) return null
  const scene = scenes[positions.get(next.witnesses.at(-1)?.[0])]
  if (!scene) return null
  const before = scenes[positions.get(scene.id)-1]
  const newAct = before?.act !== scene.act
  const landmark = place===scene.place && landmarkEffects[scene.id]
  if (!newAct && !landmark) return null
  return {effect:landmark || chapterEffects[scene.chapter.slice(0,2)] || 'wind',
    chapter:newAct ? scene.chapter : '', title:newAct ? scene.act : ''}
}

export const plotMarker = /^[\t ]*〔主线(在场|见证|证词)[：:]([a-z0-9-]+)(?:[｜|]([^\r\n〕]{6,100}))?〕[\t ]*\r?$/gmu

function hasEvidence(text, note) {
  const normalize = value => value.replace(/[^\p{L}\p{N}]/gu,'')
  const evidence = normalize(note)
  const body = normalize(text.replace(plotMarker,''))
  if (evidence.length < 6) return false
  if (body.includes(evidence)) return true
  const pairs = new Set(Array.from({length:evidence.length-1},(_,i)=>evidence.slice(i,i+2)))
  const matches = [...pairs].filter(pair=>body.includes(pair)).length
  if (matches >= Math.max(3,Math.ceil(pairs.size*.3))) return true
  if (matches < Math.ceil(pairs.size*.2)) return false
  // A paraphrase can reorder the action. Require two separate phrases found in the scene.
  let anchors = 0
  for (let i=0;i<=evidence.length-3;i++) {
    if (!body.includes(evidence.slice(i,i+3))) continue
    if (++anchors===2) return true
    i+=2
  }
  return false
}

export function plotPrompt(progress, input, location, placeName) {
  const {scene,explicit,jump} = selectedScene(progress,input)
  if (!scene || !(explicit || scene===shoreFishing || plotAllowed(progress,input,scene,placeName,location))) return ''
  const place = placeName(scene.place)
  return [
    '【可选主线 · '+scene.chapter+'／'+scene.act+'／'+scene.title+'】',
    '玩家始终是自己。旅行者是本局仍独立行动的人，驾驭元素、找血亲、赢下决斗等原作角色的经历归实际当事人。玩家可同行、帮忙、作证、拒绝或另寻办法。只让世界与人物执行各自实际发生的事。',
    '上次确认：'+(progress?.last || '尚无。这是初见，可莉在星落湖。'),
    ...(jump ? ['玩家主动选择从这章或幕接起。先交代处境、人物目的以及怎样接触线索。跳过的事件可用可信消息说明，玩家没有亲历，也没有因此自动抵达。'] : []),
    '事件发生地：'+place+'。玩家现在位于'+location+'。跟着玩家实际选的路线走，抵达仍用抵达标记。玩家绕路或错过现场时，可以在后来遇到的目击者那里核实，也可以查看当事人留下的原始记录。玩家闲逛、打牌、陪喜欢的角色或处理无关差事时，照常演出且不写主线标记。',
    ...(scene.shot ? ['入场参考（若这段已经开演，接后续）：'+scene.shot] : []),
    '当前已知与人物动机：'+[scene.text,scene.tension,scene.lore].filter(Boolean).join(' '),
    '当前可能在场：'+[...new Set([scene.speaker,...(scene.cast || [])])].join('、')+'。场记里的分支、奖励、专属技能都按当前实际情况，只有实际发生才写成事实。',
    ...(scene===shoreFishing ? ['本场确认点：亲眼看到旅行者把派蒙从海里救上来，或听派蒙本人说清她如何获救并成了向导。把当时的事和如今的相见写清。'] :
      witnessPoints[scene.id] || scene.witness ? ['本场确认点：'+(witnessPoints[scene.id] || scene.witness)] : []),
    ...(plotCgDirections[scene.id] ? ['本场画面参考：'+plotCgDirections[scene.id]] : []),
    '把玩家已经决定的行动演到有结果。一次明确的出行可以自然跨过途中小事；一次调查或交谈可以有几个连贯的发展。角色用自己的话交代有用线索，可以继续演玩家已经授权的动作及人物反应，到需要玩家作新决定时停下。原作事件按已确认的先后揭示。',
    '正文演出本场确认点后，另起一行写〔主线见证：'+scene.id+'｜正文里写出结果的原句〕。竖线后的内容优先逐字摘录正文中的一句实况，取6至60字。玩家人在别处且已从具名的亲历者或其原始记录取得结果时，正文先写清消息来源，另起一行写〔主线证词：'+scene.id+'｜正文中连同亲历者姓名和结果的原句〕。传闻、计划和未解决的事用〔主线在场：'+scene.id+'〕。一轮最多记一个事件，正文继续自然接戏。'
  ].join('\n')
}

function unmarkedForestWitness(scene,place,text) {
  if (scene.id!=='mondstadt-forest' || place!==scene.place) return undefined
  const narration = text.split(/\r?\n/u).filter(line=>!/^\s*(?:@bubble:|〔)/u.test(line)).join('\n')
  if (!/少年/u.test(narration) || !/(?:巨龙|巨兽|特瓦林)/u.test(narration)) return undefined
  if (!/(?:安抚|哼出|哼了|哼唱|低声吟唱)/u.test(narration)) return undefined
  const sentences = narration.split(/[。！？\n]/u)
  return sentences.find(sentence=>!/(?:如果|要是|或许|听说|传闻|没有|尚未|没能|未曾)/u.test(sentence) &&
    /(?:巨龙|巨兽|特瓦林|龙影|它)[^。！？\n]{0,24}(?:蹬地而起|飞走|飞离|升到林梢|振翅飞|飞向)/u.test(sentence))?.trim().slice(0,100)
}

function unmarkedShoreWitness(scene,place,text) {
  if (scene.id!=='shore' || place!==scene.place) return undefined
  const guides = [...text.matchAll(/^\s*@bubble:[^|\r\n]+\|(?:可莉|派蒙)\|[^|\r\n]+\|\[([^\r\n]+)\]\s*$/gmu)]
  return guides.flatMap(([,line])=>line.split(/[。！？]/u)).map(sentence=>sentence.trim()).find(sentence=>{
    if (sentence.length < 6 || /(?:听说|传闻|不清楚|不知道|不确定|说不准|也许|可能|如果|要是|别走|不要走|走不通|找不到)/u.test(sentence)) return false
    return /(?:沿着|顺着|绕过|经过|穿过|一直走|转过去|往.{0,6}(?:走|转)|过了.{0,8}(?:就到|就是|就能|能看见))/u.test(sentence) &&
      /(?:神像|湖岸|湖边|树桩|木牌|路牌|大树|石桥|桥头|岔路|大路|宽路|城门|蒙德|低语森林)/u.test(sentence)
  })?.slice(0,100)
}

export function advanceRoamingPlot(progress, {input,text,place,fromPlace = place,placeName = id=>id}) {
  const {scene,explicit,jump} = selectedScene(progress,input)
  if (!scene) return progress
  const visitedOnly = jump || progress?.visitedOnly
  const inactive = {...progress,next:scene.id,following:false,...(visitedOnly ? {visitedOnly:true} : {}),
    ...(scene===shoreFishing ? {shoreRoute:'fishing'} : {})}
  if (!(explicit || scene===shoreFishing || plotAllowed(progress,input,scene,placeName,placeName(fromPlace))) || typeof text !== 'string') return inactive
  const markers = [...text.matchAll(plotMarker)]
  if (markers.length>1 || (markers.length===1 && markers[0][2]!==scene.id)) return inactive
  const [,kind,,quoted] = markers[0] || []
  const quote = markers.length ? quoted : unmarkedShoreWitness(scene,place,text) || unmarkedForestWitness(scene,place,text)
  if (!markers.length && !quote) return inactive
  const active = {...inactive,following:true}
  if (kind==='在场' || (kind==='见证' && place!==scene.place) || !quote || !hasEvidence(text,quote)) return active
  if (kind==='证词' && ![scene.speaker,...(scene.cast || []),...(additionalWitnesses[scene.id] || [])]
    .some(person=>quote.includes(person))) return active
  const prior = scenes[positions.get(scene.id)-1]
  const witnesses = progress?.witnesses || (!jump && prior && progress?.last ? [[prior.id,progress.last.replace(prior.title+'：','')]] : [])
  return {next:scenes[positions.get(scene.id)+1]?.id ?? null,following:true,last:scene.title+'：'+quote,
    ...(visitedOnly ? {visitedOnly:true} : {}),
    ...(active.shoreRoute ? {shoreRoute:active.shoreRoute} : {}),
    witnesses:[...witnesses,[scene.id,quote]]}
}
