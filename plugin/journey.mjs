import db from './catalog.mjs'
import starts from './openings.mjs'
import art from './art.mjs'
import * as rules from './rules.mjs'
import { invitations, invitationView, advanceInvitation } from './invitations.mjs'
import { outings, outingView, advanceOuting } from './outings.mjs'
import { courts, courtView, playCourt, courtMemories, courtQuestion } from './seelie.mjs'
import {letterScene} from './letters.mjs'
import {pairs} from './threads.mjs'

const { people, places, labels, encounters } = db
const cardArt = new Set(art)
const START = 'expansion-starfell-lake'
const elements = {
  Pyro: '火',
  Hydro: '水',
  Anemo: '风',
  Electro: '雷',
  Dendro: '草',
  Cryo: '冰',
  Geo: '岩',
  Omni: '万能',
  Physical: '物理',
  None: '无',
  Piercing: '穿透'
}
const reactions = {
  Vaporize: '蒸发',
  Melt: '融化',
  Overloaded: '超载',
  Superconduct: '超导',
  'Electro-Charged': '感电',
  Frozen: '冻结',
  Bloom: '绽放',
  Burning: '燃烧',
  Quicken: '原激化',
  Aggravate: '超激化',
  Spread: '蔓激化',
  Swirl: '扩散',
  Crystallize: '结晶',
  Shatter: '碎冰',
  'Lunar-Charged': '月感电',
  'Lunar-Bloom': '月绽放',
  'Lunar-Crystallize': '月结晶'
}
const moveTypes = {
  normal: '普通攻击',
  skill: '元素战技',
  burst: '元素爆发',
  technique: '特技',
  basic: '攻击',
  special: '特殊攻击'
}
const requireThat = (value, msg) => {
  if (!value) throw Error(msg)
}
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
const label = (key) => people[key]?.label || labels[key]
export const placeName = id => places[id]?.label
export const personName = label
export function narrativeState(s,arrival) {
  return arrival && arrival.from===s.place && arrival.revision===(s.travelRevision || 0) &&
    arrival.id!==s.place && places[arrival.id] ? {...s, place:arrival.id, scene:null} : s
}
export const companionTrust = (s,n) => s.trust[n] ?? people[n]?.ties?.[s.party[0]] ?? 0
export const findPlace = (name) => Object.keys(places).find((k) => places[k].label === name)
const card = (id) => labels[rules.CARD_DEFS[id].name]
const total = (counts) => Object.values(counts).reduce((a, b) => a + b, 0)
const isTwin = (n) => ['Aether', 'Lumine'].includes(n)
const fieldFood = Object.fromEntries(
  Object.entries(rules.CARD_DEFS).flatMap(([id, item]) => {
    if (item.kind !== 'food') return []
    let heal = 0
    let revive = 0
    for (const effect of item.effects || []) {
      if (effect.type === 'heal') heal += effect.amount
      if (effect.type === 'buff' && effect.stat === 'regen') heal += effect.amount * (effect.rounds || 1)
      if (effect.type === 'revive') revive = effect.amount
    }
    return heal || revive ? [[id, { heal, revive }]] : []
  })
)
const friendly = (s, n) => (people[s.party[0]].enemy ? people[n].enemy && !people[n].boss : !people[n].enemy)
const present = (s) =>
  [
    ...new Set([
      ...places[s.place].residents,
      ...places[s.place].enemies,
      ...(s.scene ? [s.scene.person] : []),
      ...Object.keys(s.waiting).filter((n) => s.waiting[n] === s.place)
    ])
  ].filter((n) => !s.party.includes(n) && (!s.waiting[n] || s.waiting[n] === s.place))
const residents = (s) => present(s).filter((n) => friendly(s, n) && (!isTwin(n) || s.waiting[n] === s.place))
const opponents = (s) => present(s).filter((n) => !friendly(s, n))
const visits = (s) => s.visits || { [START]: 1, [s.place]: 1 }
const nearby = (s) => [...s.party.slice(1), ...residents(s)]
const hearts = (s, n, story) =>
  Math.max(0, Math.min(5, Math.round((companionTrust(s,n) + (story[n] || 0)) * 10) / 10))
export const companions = (s) => nearby(s).map((id) => ({ id, label: label(id) }))
function localLead(s,id) {
  const scenes=(encounters[s.place] || []).filter(e=>e.person===id)
  return scenes.length ? scenes[Math.max(0,(visits(s)[s.place] || 1)-1)%scenes.length].scene : ''
}
export function castBackground(s,input='') {
  const near=nearby(s)
  const named=near.filter(id=>String(input).includes(label(id)))
  return [...new Set([...named,...s.party.slice(1),...near])].slice(0,2).map(id=>{
    const p=people[id]
    const ties=Object.entries(p.ties || {}).filter(([n])=>people[n]).sort((a,b)=>b[1]-a[1]).slice(0,3)
    const lead=localLead(s,id)
    return label(id)+'的人物底色：'+(p.profile || label(id))+
      (lead?'。如玩家追问此人在这里做什么，可采用原作当地相遇作引子：'+lead:'')+
      (ties.length?'。原作已有往来：'+ties.map(([n])=>label(n)).join('、')+'；只让现场的人出声。':'')
  }).join('\n')
}
function note(s, line) {
  s.log.push(line)
  s.log = s.log.slice(-12)
}
function commissionOffer(s) {
  const { region, waypoint: origin } = places[s.place]
  const visited = visits(s)
  let best = null
  let bestDistance = Infinity
  for (const [id, place] of Object.entries(places)) {
    if (id === s.place || place.region !== region || s.commissionReports?.[id]) continue
    if (!(encounters[id]?.length || place.enemies.length)) continue
    const distance = Math.hypot(place.waypoint.x - origin.x, place.waypoint.y - origin.y)
    if (best) {
      if (visited[id] && !visited[best]) continue
      if (Boolean(visited[id]) === Boolean(visited[best]) && distance >= bestDistance) continue
    }
    best = id
    bestDistance = distance
  }
  return best
}
function finishCommission(s, method) {
  const id = s.commission
  if (id !== s.place || s.commissionReports?.[id]) return
  s.commissionReports ||= {}
  s.commissionReports[id] = method
  delete s.commission
  const reward = s.commissionCard || 'sweet-madame'
  delete s.commissionCard
  s.bag[reward] = (s.bag[reward] || 0) + 1
  note(s, (method === 'patrol' ? '巡查' : '见闻') + '委托完成，获得「' + card(reward) + '」。')
}
export function initial(greeting) {
  const message = greeting?.trim()
  const start = (message && starts.find((s) => s.text === message || s.legacyText === message || s.previousText === message)) || starts[0]
  return {
    version: 1,
    revision: 0,
    place: start.place,
    visits: { [start.place]: 1 },
    difficulty: 'normal',
    party: ['Lumine', start.person],
    element: 'Anemo',
    hp: {},
    trust: {},
    waiting: {},
    bag: { ...rules.STARTER_BAG },
    deck: { ...rules.STARTER_BAG },
    battle: null,
    log: [start.log]
  }
}
function unit(s, n, side, duel = false) {
  const enemy = side === 'enemy' && !duel
  const element = isTwin(n) ? s.element : people[n].element
  let kit = rules.defaultKit(n, { element, enemy: people[n].enemy })
  kit = side === 'party' ? rules.playableKit(kit) : kit.enemy ? kit : rules.foeKit(kit)
  const maxHp = enemy
    ? rules.encounterHp(kit.hp, {
        boss: people[n].boss,
        difficulty: s.difficulty,
        members: s.party.length
      })
    : kit.hp
  return {
    id: side + '-' + n,
    name: n,
    card: n,
    side,
    duel,
    element: element === 'None' && enemy ? 'Physical' : element,
    kit,
    hp: side === 'party' ? (s.hp[n] ?? maxHp) : maxHp,
    maxHp,
    maxEnergy: kit.energy || 2,
    energy: 0,
    shield: kit.shield || 0,
    statuses: [],
    cooldowns: {},
    armor: kit.armor || 0,
    armorBreak: kit.armorBreak || '',
    weakTo: kit.weakTo || '',
    evasion: kit.evasion || 0
  }
}
function rollForTable(state) {
  const roll=rules.rollFuel(state)
  if (state.training) {
    const element=rules.activeOf(state,'party')?.element || 'Omni'
    for (const die of roll.dice.slice(0,3)) {die.face=element;die.match=true}
  }
  return roll
}
function begin(s, n, duel, training=false) {
  requireThat(total(s.deck) > 0, '请先在牌组中加入行动牌。')
  const party = duel ? [s.party[0]] : s.party
  const units = [...party.map((n) => unit(s, n, 'party')), unit(s, n, 'enemy', duel)]
  if (duel) units[0].hp = units[0].maxHp
  requireThat(
    units.some((u) => u.side === 'party' && u.hp > 0),
    '队伍需要先在神像恢复生命。'
  )
  const state = {
    units,
    duel, training,
    round: 1,
    summons: [],
    supports: [],
    fields: [],
    active: {},
    difficulty: duel ? 'normal' : s.difficulty || 'normal'
  }
  const draw = rules.drawCards(rules.deckFrom(s.deck), rules.HAND_START)
  s.battle = { state, hand: draw.drawn, deck: draw.deck, first: 'party', roll: rollForTable(state) }
  note(s, (duel ? '友好切磋，对手是' : '遭遇') + label(n) + '。')
}
function removeOne(counts, id) {
  if (--counts[id] === 0) delete counts[id]
}
function spendCard(s, id) {
  removeOne(s.bag, id)
  if ((s.deck[id] || 0) > (s.bag[id] || 0)) removeOne(s.deck, id)
}
function arrive(s, id) {
  s.travelRevision = (s.travelRevision || 0) + 1
  s.visits = visits(s)
  s.place = id
  const count = s.visits[id] || 0
  s.visits[id] = count + 1
  const scenes = (encounters[id] || []).filter(
    (e) => e.person !== s.party[0] && (!s.waiting[e.person] || s.waiting[e.person] === id)
  )
  s.scene = scenes.length ? scenes[count % scenes.length] : null
}
function travel(s, id) {
  const place = Object.hasOwn(places, id) && places[id]
  requireThat(place && s.place !== id, '请选择其他目的地。')
  arrive(s, id)
  note(s, '抵达' + place.label + '。')
  if (place.statue) {
    s.hp = {}
    note(s, '神像恢复了全队生命。')
  } else if (opponents(s).length && Math.random() * 100 < place.rate && total(s.deck))
    begin(s, pick(opponents(s)), false)
}
function outside(s, a, story) {
  const here = places[s.place]
  switch (a.type) {
    case 'court': {
      const route = playCourt(s, a)
      if (route) note(s, '仙灵沿「' + route + '」归庭。')
      return
    }
    case 'outing': {
      requireThat(Object.hasOwn(outings, a.person), '请选择已约好的伙伴。')
      const item = advanceOuting(s, a.person, a.action, a.clue)
      if (item) note(s, '和' + label(a.person) + '收好了「' + item + '」。')
      return
    }
    case 'invitation': {
      requireThat(Object.hasOwn(invitations, a.person) && nearby(s).includes(a.person), '请和这位伙伴当面继续邀约。')
      const record = s.invitations?.[a.person]
      requireThat(invitations[a.person].place === s.place || (a.action === 'answer' && record?.first), '请回到初次赴约的地点。')
      return advanceInvitation(s, a.person, a.action, a.words)
    }
    case 'accept-commission': {
      const id = commissionOffer(s)
      requireThat(!s.commission && id && a.id === id, '这份委托已经变更，请刷新。')
      s.commission = id
      return note(s, '接下了前往' + places[id].label + '的旅行委托。')
    }
    case 'trace-card': {
      const place = Object.hasOwn(places, a.id) && places[a.id]
      requireThat(!s.commission, '请先完成或放回当前委托。')
      requireThat(
        place && place.enemies.length && place.pool.includes(a.card) && !s.commissionReports?.[a.id],
        '请选择尚未结算委托的掉落地点和对应行动牌。'
      )
      s.commission = a.id
      s.commissionCard = a.card
      return note(s, '开始寻牌，在' + place.label + '巡查获胜可领取「' + card(a.card) + '」。')
    }
    case 'cancel-commission':
      requireThat(s.commission, '当前没有旅行委托。')
      delete s.commission
      delete s.commissionCard
      return note(s, '已放回这份旅行委托。')
    case 'report-commission':
      requireThat(s.commission === s.place && !s.commissionReports?.[s.place], '请先抵达委托地点。')
      requireThat(!s.commissionCard, '请赢下目标地点的野战来完成寻牌。')
      if (a.words !== undefined) {
        requireThat(typeof a.words === 'string' && a.words.trim().length <= 100, '见闻请控制在 100 字以内。')
        if (a.words.trim()) {
          s.fieldNotes ||= {}
          s.fieldNotes[s.place] = a.words.trim()
          s.latestFieldNote = s.place
        }
      }
      return finishCommission(s, 'survey')
    case 'travel':
      return travel(s, a.id)
    case 'join':
      requireThat(residents(s).includes(a.id) && s.party.length < 4, '队伍已满，或角色不在这里。')
      s.party.push(a.id)
      delete s.waiting[a.id]
      return note(s, label(a.id) + '加入了队伍。')
    case 'leave':
      requireThat(s.party.slice(1).includes(a.id), '请选择同行伙伴。')
      s.party = s.party.filter((n) => n !== a.id)
      s.waiting[a.id] = s.place
      return note(s, label(a.id) + '留在了' + here.label + '。')
    case 'gift': {
      requireThat(nearby(s).includes(a.person) && Object.hasOwn(s.bag, a.id), '请选择在场伙伴和背包里的牌。')
      spendCard(s, a.id)
      const delta = people[a.person].gifts[a.id] ?? 0.1
      const old = hearts(s, a.person, story)
      s.trust[a.person] = Math.max(0, Math.min(5, old + delta)) - (story[a.person] || 0)
      return note(
        s,
        '送给' + label(a.person) + '「' + card(a.id) + '」，当前信赖 ' + hearts(s, a.person, story) + ' 颗心。'
      )
    }
    case 'eat': {
      const food = Object.hasOwn(fieldFood, a.id) && fieldFood[a.id]
      requireThat(food && s.bag[a.id] > 0 && s.party.includes(a.person), '请选择同行成员和背包里的恢复料理。')
      const member = unit(s, a.person, 'party')
      const amount = member.hp <= 0 ? food.revive : food.revive ? 0 : food.heal
      const hp = Math.min(member.maxHp, member.hp + amount)
      requireThat(hp > member.hp, '这道料理对该成员当前的生命状态无效。')
      spendCard(s, a.id)
      s.hp[a.person] = hp
      return note(s, label(a.person) + '吃下「' + card(a.id) + '」，恢复 ' + (hp - member.hp) + ' 点生命。')
    }
    case 'deck':
      requireThat(Object.hasOwn(s.bag, a.id) && [1, -1].includes(a.amount), '请选择背包里的牌。')
      if (a.amount === 1) {
        requireThat(total(s.deck) < 30 && (s.deck[a.id] || 0) < s.bag[a.id], '牌组已满，或没有多余的同名牌。')
        s.deck[a.id] = (s.deck[a.id] || 0) + 1
      } else {
        requireThat(s.deck[a.id] > 0, '这张牌尚未入组。')
        removeOne(s.deck, a.id)
      }
      return
    case 'resonate':
      requireThat(s.party.some(isTwin) && rules.ELEMENTS.includes(here.statue), '空或荧可以与七天神像共鸣。')
      s.element = here.statue
      return note(s, '旅行者与' + elements[s.element] + '元素产生了共鸣。')
    case 'difficulty':
      requireThat(['easy', 'normal', 'hard'].includes(a.id), '请选择野战难度。')
      s.difficulty = a.id
      return
    case 'traveler': {
      requireThat(Object.hasOwn(people, a.id) && a.id !== s.party[0], '请选择其他角色。')
      const rest = s.party.slice(1).filter((n) => n !== a.id)
      if (isTwin(s.party[0]) && !isTwin(a.id)) rest.unshift(s.party[0])
      s.party = [a.id]
      delete s.waiting[a.id]
      for (const n of rest) {
        if (friendly(s, n) && s.party.length < 4) s.party.push(n)
        else s.waiting[n] = s.place
      }
      if (s.scene?.person === a.id) s.scene = null
      return note(s, '以' + label(a.id) + '的身份继续旅行。')
    }
    case 'duel':
      requireThat(nearby(s).includes(a.id), '切磋对象须在场。')
      return begin(s, a.id, true, a.training === true)
    case 'encounter':
      requireThat(opponents(s).length, '此处没有可交战的对手。')
      return begin(s, pick(opponents(s)), false)
    default:
      throw Error('未知的旅行操作。')
  }
}
function summarize(s, r) {
  let cast = null
  for (const e of r.timeline) {
    if (e.type === 'act') cast = e
    const u = rules.unitById(r.state, e.target)
    if (['hit','heal','shield'].includes(e.type) && u) {
      const actor = rules.unitById(r.state, e.actor)
      const move = labels[e.source]
      const ownMove = cast && cast.actor === e.actor && cast.step === e.step && !e.source
      const moveKind = ownMove ? (cast.kind==='basic' ? (actor?.kit?.moves?.[0]?.name===cast.name?'normal':'skill') : cast.kind==='special'?'burst':cast.kind) : null
      const windup = Boolean(ownMove && !cast.presented && (e.type==='hit' || moveKind==='burst'))
      if (windup) cast = {...cast,presented:true}
      s.exchange.push({ targetId:u.id, actorId:e.actor, hpAfter:e.hpAfter, ward:e.type === 'shield', cast:moveKind, crit:e.crit === true, target: label(u.card), side: u.side, amount: e.amount, shield: e.shieldHit || 0,
        element: elements[e.element] || '', reaction: reactions[e.reaction] || '', heal: e.type === 'heal',
        windup,actorElement:elements[actor?.element],castElement:ownMove ? cast.element : undefined,weapon:actor && (actor.side==='party'||actor.duel) ? actor.kit?.weapon : null,
        actorSide:actor?.side,duel:actor?.duel,actorName:actor && label(actor.card),reactionKey:e.reaction,
        source: [actor && label(actor.card), move].filter(Boolean).join(' · ') })
      if (s.exchange.length > 6) s.exchange.shift()
    }
    if (e.type === 'hit' && u)
      note(
        s,
        label(u.card) +
          '受到 ' +
          e.amount +
          ' 点' +
          (elements[e.element] || '') +
          '伤害' +
          (reactions[e.reaction] ? '（' + reactions[e.reaction] + '）' : '') +
          '。'
      )
    if (e.type === 'heal' && u) note(s, label(u.card) + '恢复了生命。')
  }
  r.timeline = []
}
function next(s, r) {
  while (!r.over && !r.needsActive && !r.pendingChoice && r.phase === 'action' && r.turn === 'enemy')
    rules.enemyTurn(r)
  if (r.phase === 'end' && !r.over) rules.endPhase(r)
  summarize(s, r)
  delete r.items
  if (!r.over && r.phase !== 'over') {
    s.battle = { round: r }
    return
  }
  const result = rules.finishRound(r)
  if (!r.over) {
    s.battle = { state: r.state, hand: r.hand, deck: r.deck, first: result.first, roll: rollForTable(r.state) }
    return
  }
  const foes = r.state.units.filter((u) => u.side === 'enemy')
  if (!r.state.duel) for (const u of r.state.units.filter((u) => u.side === 'party')) s.hp[u.card] = u.hp
  if (r.state.duel) {
    const rival = foes[0]?.card
    s.lastDuel = { rival, won: Boolean(result.victory), place: s.place }
    if (!result.fled && rival === 'Klee' && s.place === START) s.lakePractice = true
    if (result.victory && rival === 'Diona' && s.place === 'starter-the-cat-s-tail' && s.lakePractice) s.mondstadtChampion = true
  }
  s.lastBattleWon = Boolean(result.victory)
  if (result.victory) {
    if (r.state.duel) note(s, '赢下了这场友好切磋。')
    else {
      const loot = rules.rollLoot(foes, { pool: places[s.place].pool })
      for (const id of loot) s.bag[id] = (s.bag[id] || 0) + 1
      note(s, '战斗胜利！获得' + loot.map((id) => '「' + card(id) + '」').join('、') + '。')
      if (s.commission === s.place) finishCommission(s, 'patrol')
    }
  } else if (result.wiped && !r.state.duel) {
    const guild =
      Object.keys(places).find(
        (k) =>
          places[k].region === places[s.place].region && (k.startsWith('guild-') || k.includes('adventurers-guild'))
      ) || 'home-mondstadt-adventurers-guild'
    arrive(s, guild)
    s.hp = {}
    rules.restockBag(s.bag)
    note(s, '全队被送至' + places[s.place].label + '休整。')
  } else note(s, result.fled ? '队伍已撤离。' : '切磋结束，伙伴收起了牌。')
  s.battle = null
}
function fight(s, a) {
  const b = s.battle
  if (b.roll) {
    if (a.type === 'reroll') {
      requireThat(
        !b.roll.rerolls &&
          Array.isArray(a.indices) &&
          a.indices.some((i) => Number.isInteger(i) && i >= 0 && i < b.roll.dice.length),
        '本轮可选择任意骰子重投一次。'
      )
      b.roll = rules.rerollFuel(b.state, b.roll, a.indices)
      return
    }
    requireThat(a.type === 'ready', '请先确认本轮元素骰。')
    return next(s, rules.startRound(b.state, { ...b, dice: b.roll.dice, items: rules.CARD_DEFS, ...(b.state.training ? {enemyActions:1} : {}) }))
  }
  const r = b.round
  r.items = rules.CARD_DEFS
  let result
  if (r.pendingReroll) {
    requireThat(a.type === 'reroll' && Array.isArray(a.indices), '请选择要重投的剩余元素骰。')
    r.dice = rules.rerollFuel(r.state, { dice: r.dice, rerolls: 0 }, a.indices).dice
    r.pendingReroll = false
  } else if (r.pendingChoice) {
    requireThat(a.type === 'choose' && r.pendingChoice.cards.includes(a.id), '请选择一张行动牌。')
    result = rules.chooseCard(r, a.id)
  } else {
    requireThat(['auto', 'skill', 'switch', 'card', 'tune', 'end', 'flee'].includes(a.type), '未知的牌局操作。')
    requireThat(!r.needsActive || a.type === 'switch' || a.type === 'auto', '请先更换出战角色。')
    if (a.type === 'auto') result = rules.takeAction(r, rules.autoAction(r))
    else if (rules.preparedDue(r) && !r.needsActive) result = rules.usePrepared(r)
    else {
      const { type, id, index, move, target, die, dice } = a
      if (dice !== undefined)
        requireThat(
          Array.isArray(dice) &&
            dice.length === new Set(dice).size &&
            dice.every((i) => Number.isInteger(i) && i >= 0 && i < r.dice.length),
          '请选择当前骰池中的不同骰子。'
        )
      result = rules.takeAction(r, { type, id, index, move, target, die, dice })
    }
  }
  requireThat(!result || result.ok, '行动未生效，请检查所选骰子的数量、元素和目标。')
  next(s, r)
}
export function act(s, a, story = {}) {
  s.exchange = []
  if (s.battle && a.type === 'auto-round') {
    requireThat(
      s.battle.round && !s.battle.round.pendingReroll && !s.battle.round.pendingChoice,
      '请先完成当前选择。'
    )
    const round = s.battle.round.state.round
    // Each click stays within one round. Hand control back for draws and rerolls.
    for (let i = 0; i < 40 && s.battle?.round?.state.round === round; i++) {
      if (s.battle.round.pendingChoice || s.battle.round.pendingReroll) break
      fight(s, { type: 'auto' })
    }
  } else if (s.battle) fight(s, a)
  else outside(s, a, story)
  s.revision++
}
export function description(s, story = {}, memories = []) {
  const presentIds = new Set(nearby(s))
  const facts = []
  const known = new Set([s.party[0],...presentIds])
  for (const id of [...presentIds].slice(0,6)) {
    const ties = Object.entries(people[id].ties || {}).filter(([other])=>known.has(other))
    if (ties.length) facts.push(label(id)+'对在场熟人的原作初始信赖：'+ties.map(([other,value])=>label(other)+' '+value+'/5').join('、')+'。结合具体往来演绎。')
  }
  for (const place of new Set([s.place, s.lastCourt])) {
    for (const memory of courtMemories(s, place)) {
      if (place === s.place || memory.party.some(id => presentIds.has(id)))
        facts.push('仙灵见闻（当时同行：' + memory.party.map(label).join('、') + '）：' + memory.fact)
    }
  }
  const localCourt = s.courts?.[s.place]
  const question = courtQuestion(s)
  if (question && !localCourt.found[localCourt.finish].answer)
    facts.push(label(courts[s.place].partner) + '看到仙灵归庭后想知道：「' + question + '」若玩家已在聊天中回答，接着玩家的话继续。')
  if (localCourt && localCourt.finish === undefined) {
    const court = courts[s.place]
    facts.push('正在引路的仙灵：' + court.scene + ' 现在亮着的灯：' +
      (court.lamps.filter((_,i) => localCourt.lamps & (1 << i)).join('、') || '无') + '。' +
      (localCourt.helped ? court.reply : ''))
  }
  for (const [id, invitation] of Object.entries(invitations)) {
    if (!presentIds.has(id)) continue
    const record = s.invitations?.[id], route = invitation.routes[record?.first]
    if (route) {
      facts.push(label(id) + '记得：' + route.memory + (record.answer
        ? '旅行者当时的答复（原话）' + JSON.stringify(record.answer) + '。' : route.hook))
      if (record.outing) {
        const trip = outingView(id, record, s.place)
        const discoveries = trip.clues.filter(c => c.found).map(c => c.found)
        const atScene = trip.stage === 'investigate' && s.party.slice(1).includes(id)
        facts.push('与' + label(id) + '的同行约定「' + trip.title + '」：' +
          (trip.result ? '已经在' + places[trip.home].label + '收下「' + trip.item + '」。' + trip.result
            : trip.item ? '已决定制作「' + trip.item + '」，约好回' + places[trip.home].label + '一起收尾。'
            : atScene ? '两人正在' + places[trip.destination].label + '调查。' + trip.scene + label(id) + '说：「' + trip.quote + '」'
            : trip.offer + ' 两人已经应约。') + discoveries.join(''))
      }
    } else if (record?.branch && s.place === invitation.place) {
      const branch = invitation.routes[record.branch]
      facts.push('进行中的邀约「' + invitation.title + '」。旅行者选了「'+branch.choice+'」。'+branch.scene + ' ' + label(id) + '问：「' + branch.quote + '」')
    } else if (!record && s.place === invitation.place) {
      facts.push('若玩家顺着眼前的相遇追问，'+label(id)+'有个可提起的念头：「'+invitation.quote+'」；是否赴约由玩家决定。')
    }
  }
  for (const memory of memories.filter(m => presentIds.has(m.person)).slice(-4))
    facts.push(label(memory.person) + '的共同经历：' + memory.fact)
  for (const id of new Set([s.place, s.latestFieldNote])) {
    if (s.fieldNotes?.[id]) facts.push('旅行者在'+places[id].label+'提交的见闻原文：'+JSON.stringify(s.fieldNotes[id]))
  }
  return (
    '当前位置：' +
    places[s.place].label +
    '。玩家扮演' +
    label(s.party[0]) +
    '，其言行由玩家决定。同行：' +
    (s.party
      .slice(1)
      .map((n) => label(n) + '（信赖 ' + hearts(s, n, story) + '/5）')
      .join('、') || '独行') +
    '。当地可遇见：' +
    (residents(s).slice(0, 8).map(label).join('、') || '暂无') +
    (people[s.party[0]].enemy ? '。当前以魔物身份行动，同阵营魔物可结伴，首领与当地人物可能交战' : '') +
    (s.scene ? '。此地见闻：' + s.scene.scene : '') +
    '。' +
    (s.battle ? '牌局进行中。' : '') +
    s.log.slice(-3).join('') + (facts.length ? '\n'+facts.join('\n') : '')
  )
}
export function battleView(b) {
  const r = b.round,
    state = r?.state || b.state,
    active = rules.activeOf(state, 'party')
  const units = state.units.map((u) => ({
    id: u.id,
    label: label(u.card),
    portrait: people[u.card]?.portrait,
    side: u.side,
    active: rules.isActive(state, u),
    hp: u.hp,
    max: u.maxHp,
    energy: u.energy,
    cap: u.maxEnergy,
    shield: u.shield || 0,
    aura: rules.auraList(u.aura).map((id) => elements[id]).filter(Boolean),
    element: elements[u.element] || '无'
  }))
  const view = {
    number: state.round,
    units,
    dice: (b.roll?.dice || r.dice).map((d) => elements[d.face]),
    rolling: !!b.roll,
    reroll: b.roll ? !b.roll.rerolls : !!r.pendingReroll,
    extraRoll: !!r?.pendingReroll
  }
  if (!r) return view
  view.deckLeft = r.deck.length
  const live = { ...r, items: rules.CARD_DEFS }
  const options = state.units.filter((u) => u.side === 'party')
  const foe = rules.activeOf(state, 'enemy')
  const intent = foe && rules.intentPreview(state, foe)
  if (intent?.skip) view.intent = '对手受' + (intent.reason === 'Frozen' ? '冻结' : '石化') + '影响，将跳过行动。'
  else if (intent) {
    const kinds = { shield: '获得护盾', summon: '召唤', heal: '治疗', debuff: '施加减益', buff: '强化' }
    const details = intent.damage.map(
      (hit) =>
        (label(rules.unitById(state, hit.target)?.card) || '随机目标') +
        '约受 ' +
        hit.amount +
        ' 点' +
        (elements[intent.element] || '') +
        '伤害' +
        (hit.hits > 1 ? ' × ' + hit.hits : '')
    )
    details.push(...intent.kinds.map((k) => kinds[k]).filter(Boolean))
    view.intent = (labels[intent.name] || moveTypes[intent.kind]) + '：' + details.join('、')
  }
  view.moves = rules.movesOf(active).map((m, i) => {
    const cost = rules.costOf(active, m)
    const check = rules.moveCheck(live, i)
    const ally = rules.moveNeedsTarget(m) === 'ally'
    let preview = '', affected = []
    if (check.ok && !ally && !b.roll && !r.pendingChoice && !r.pendingReroll && !r.needsActive) {
      const outcome = rules.forecast(live, { type: 'skill', move: i })
      if (outcome) {
        const changes = state.units.flatMap((unit) => {
          const delta = outcome.units[unit.id]
          if (!delta) return []
          const parts = []
          if (delta.hp) parts.push('生命' + (delta.hp > 0 ? '+' : '−') + Math.abs(delta.hp))
          if (delta.shield) parts.push('护盾' + (delta.shield > 0 ? '+' : '−') + Math.abs(delta.shield))
          return label(unit.card) + parts.join('、')
        })
        changes.push(...outcome.reactions.map((id) => reactions[id]).filter(Boolean))
        preview = changes.join(' · ')
        affected = Object.keys(outcome.units)
      }
    }
    const reason = check.ok ? '' : check.reason === 'Not enough dice.' ? '需要更多符合费用的骰子' :
      rules.isStunned(active) ? '本回合行动受限' :
      m.kind === 'burst' && !m.swapped && !rules.burstReady(active) ? '爆发所需能量或专属资源不足' : '当前状态暂时无法使用'
    return {
      label:
        labels[m.name] ||
        (m.name.endsWith(': Unleashed') && (labels[m.name.slice(0, -11)] || '技能') + '·解放') ||
        moveTypes[m.kind] ||
        '技能',
      kind: moveTypes[m.kind] || '技能',
      icon: db.skillArt?.[m.name],
      cost: cost.total,
      price:
        [cost.matching && elements[cost.element] + '骰 × ' + cost.matching, cost.any && '任意骰 × ' + cost.any]
          .filter(Boolean)
          .join('＋') || '无需骰子',
      ok: check.ok, reason,
      payment: check.dice ?? null,
      matching: cost.matching,
      element: elements[cost.element],
      ally, preview, affected
    }
  })
  view.hand = r.hand.map((id, i) => {
    const item = rules.CARD_DEFS[id]
    const candidates = ['ally', 'downed'].includes(item.target) ? options.map((u) => u.id) : [null]
    const checks = candidates.map((target) => [target || '', rules.cardCheck(live, i, target)])
    const valid = checks.filter(([, check]) => check.ok)
    return {
      id,
      label: card(id),
      art: cardArt.has(id),
      text: labels[item.text] || '',
      cost: rules.cardCost(live, item, id).cost,
      targets: valid.map(([target]) => target),
      payment: valid[0]?.[1].dice ?? null,
      reason: checks.some(([, check]) => check.reason === 'Not enough dice.') ? '元素骰不足' : '当前没有符合条件的使用目标或牌桌状态'
    }
  })
  view.tunable = r.dice.flatMap((_, i) => rules.tuneCheck(live, i).ok ? [i] : [])
  view.force = r.needsActive
  view.choices = r.pendingChoice?.cards.map((id) => ({ id, label: card(id) })) || []
  view.effects = [...(state.summons || []), ...(state.supports || [])].map(
    (e) => (labels[e.name] || (e.side === 'enemy' ? '敌方效果' : '我方效果')) + ' × ' + (e.rounds ?? e.usage ?? 1)
  )
  return view
}
export function project(s, story = {}, arrival, memories = [], book, threads = []) {
  const narrative = narrativeState(s,arrival)
  const chapter = letterScene(book,narrative.place)
  const face = t => {
    const here=nearby(narrative).includes(t.who)
    const waypoint=s.waiting[t.who] || people[t.who]?.home
    return {...t,label:label(t.who),ownerLabel:label(t.owner || t.who),here,
      waypoint,where:here?placeName(narrative.place):placeName(waypoint)}
  }
  const trips = Object.keys(outings).flatMap(id => {
    const trip = outingView(id, s.invitations?.[id], s.place)
    if (!trip || (trip.stage === 'offer' && !nearby(s).includes(id))) return []
    const waiting = s.waiting[id] || trip.home
    return [{ ...trip, label: label(id), destinationLabel: places[trip.destination].label,
      homeLabel: places[trip.home].label, withParty: s.party.slice(1).includes(id),
      canJoin: residents(s).includes(id), waiting, waitingLabel: places[waiting].label }]
  })
  const person = (n) => {
    const record = s.invitations?.[n]
    const keepsake = invitations[n]?.routes[record?.first]
    return { id: n, label: label(n), portrait: people[n]?.portrait, trust: hearts(s, n, story),
      localLead:localLead(s,n),
      memories: [...(keepsake ? [keepsake.memory, ...(record.answer ? ['旅行者留下的话：'+record.answer] : [])] : []),
        ...Object.keys(s.courts || {}).flatMap(id => courtMemories(s,id)).filter(m => m.party.includes(n)).map(m => m.fact),
        ...trips.filter(t => t.person === n && t.result).map(t => '同行留物「' + t.item + '」 · ' + t.result),
        ...memories.filter(m=>m.person===n).slice(-3).map(m=>m.fact)] }
  }
  const commission = s.battle ? null : s.commission || commissionOffer(s)
  return {
    revision: s.revision,
    lakePractice: !!s.lakePractice,
    mondstadtChampion: !!s.mondstadtChampion,
    place: s.place,
    location: places[s.place].label,
    region: places[s.place].region,
    log: s.log,
    trips,
    chronicle:{chapter:chapter.chapter, destination:chapter.place, destinationLabel:placeName(chapter.place),
      opening:!book, goal:chapter.goal, ending:chapter.title, legacy:chapter.legacy, entries:chapter.entries},
    leads:pairs.filter(p=>!threads.some(t=>t.owner===p.names[0] && t.title===p.title)).map(p=>face({title:p.title,who:p.names[0],next:p.parts[0].split('。')[0]+'。'})),
    threads:threads.map(face),
    exchange: s.exchange || [],
    lastBattleWon: s.lastBattleWon,
    ...(s.battle
      ? { battle: battleView(s.battle) }
      : {
          court:courtView(s,id => ({rewardName:card(id), effect:labels[rules.CARD_DEFS[id].text], art:cardArt.has(id)})),
          courtPlaces:Object.keys(courts).map(id => ({
            id, label:places[id].label, found:Object.keys(s.courts?.[id]?.found || {}).length
          })),
          visited: Object.keys(visits(s)),
          invitations: Object.entries(invitations).flatMap(([id, story]) => {
            if (!nearby(s).includes(id)) return []
            const record = s.invitations?.[id]
            if (s.place !== story.place) {
              if (!record?.first || (record.answer && record.answerVisit !== (s.travelRevision || 0))) return []
              const original = invitationView(id, { ...record, branch: record.first, finished: true })
              return [{ ...original, scene:story.routes[record.first].memory, options: [], away: true, label: label(id) }]
            }
            return [{ ...invitationView(id, record), label: label(id) }]
          }),
          destination:
            arrival &&
            arrival.from === s.place &&
            arrival.revision === (s.travelRevision || 0) &&
            arrival.id !== s.place &&
            places[arrival.id]
              ? { id: arrival.id, label: places[arrival.id].label }
              : null,
          scene: s.scene?.scene,
          difficulty: s.difficulty || 'normal',
          statue: s.party.some(isTwin) && elements[places[s.place].statue],
          enemies: opponents(s).length,
          element: elements[s.element],
          party: s.party.map((n) => {
            const { hp, maxHp } = unit(s, n, 'party')
            return { ...person(n), hp, maxHp }
          }),
          nearby: residents(s).map(person),
          bag: Object.entries(s.bag).map(([id, n]) => ({
            id,
            n,
            count: s.deck[id] || 0,
            label: card(id),
            art: cardArt.has(id),
            fieldFood: fieldFood[id],
            text: labels[rules.CARD_DEFS[id].text] || ''
          })),
          deckSize: total(s.deck),
          commission: commission
            ? {
                id: commission,
                label: places[commission].label,
                active: Boolean(s.commission),
                ...(s.commissionCard ? { reward: card(s.commissionCard) } : {})
              }
            : null,
          surveyed: Object.keys(s.commissionReports || {}),
          reports: Object.keys(s.commissionReports || {}).length,
          fieldNotes: Object.entries(s.fieldNotes || {}).map(([id, words]) => ({location: places[id].label, words})),
          battle: null
        })
  }
}
