import db from './catalog.mjs'
import starts from './openings.mjs'
import {coastOpening,roamOpening} from './roaming.mjs'
import {defaultCommissionLead,mapCommissionSites} from './map-commission-sites.mjs'
import art from './art.mjs'
import * as rules from './rules.mjs'
import { invitations, invitationView, advanceInvitation } from './invitations.mjs'
import { outings, outingView, advanceOuting } from './outings.mjs'
import {letterScene,letterPerformance,letterProgress,currentLetter,advanceLetter} from './letters.mjs'
import {advanceCampaign,campaignDestination,campaignTrial,campaignView,startCampaign} from './campaign.mjs'
import {pairs} from './threads.mjs'
import {buildRivalStories,rivalCards,rivalKit,rivalStyles} from './rivals.mjs'

const { people, places, labels, encounters } = db
Object.assign(rules.CARD_DEFS,rivalCards)
for (const {name,text,effects} of Object.values(rivalCards)) {
  labels[name] = name
  labels[text] = text
  for (const effect of effects) if (effect.name) labels[effect.name] ||= effect.name
}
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
const normalizePlace = name=>name?.replace('蒙德城冒险家协会','蒙德冒险家协会')
const locations = Object.values(places)
const placeIdsByLabel = new Map()
const nearbyPlaceLabels = new Map()
for (const [id,place] of Object.entries(places)) {
  if (!placeIdsByLabel.has(place.label)) placeIdsByLabel.set(place.label,id)
}
export const placeName = id => places[id]?.label
export const personName = label
export const localRegion = id => places[id]?.region
export const roamingResidents = id => places[id].residents.filter(person=>!people[person]?.enemy).map(label)
export function narrativeState(s,arrival) {
  return arrival && arrival.from===s.place && arrival.revision===(s.travelRevision || 0) &&
    arrival.id!==s.place && places[arrival.id] ? {...s, place:arrival.id, scene:null} : s
}
export const companionTrust = (s,n) => s.trust[n] ?? people[n]?.ties?.[s.party[0]] ?? 0
export const findPlace = name => placeIdsByLabel.get(normalizePlace(name))
function nearbyPlaces(id) {
  const cached = nearbyPlaceLabels.get(id)
  if (cached) return cached
  const origin = places[id]
  const distance = place => Math.hypot(place.waypoint.x - origin.waypoint.x, place.waypoint.y - origin.waypoint.y)
  const labels = locations.filter(place=>place!==origin && place.region===origin.region && place.waypoint && origin.waypoint)
    .map(place=>({label:place.label,distance:distance(place)}))
    .sort((a,b)=>a.distance-b.distance).slice(0,8).map(place=>place.label)
  const local = [...new Set(labels)]
  nearbyPlaceLabels.set(id,local)
  return local
}
export function roamingLocations(id, input) {
  const local = nearbyPlaces(id)
  const words = normalizePlace(input)
  if (!words) return local.slice()
  const mentioned = []
  for (const {label} of locations) {
    if (label?.length>=2 && words.includes(label)) mentioned.push(label)
    if (mentioned.length===8) break
  }
  return [...new Set([...mentioned,...local])]
}
const card = (id) => labels[rules.CARD_DEFS[id].name] || rules.CARD_DEFS[id].name
const cardPresentation = id => {
  const item = rules.CARD_DEFS[id]
  return {id,label:card(id),cost:item.cost,art:cardArt.has(id),foil:item.foil,text:labels[item.text] || ''}
}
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
export function roamingDuelOpponent(name) {
  return Object.keys(people).find(id=>!people[id].enemy && !isTwin(id) && label(id)===name)
}
const firstRivalPlace = new Map()
for (const [place,info] of Object.entries(places)) {
  for (const id of info.residents) if (!firstRivalPlace.has(id) || people[id]?.home===place) firstRivalPlace.set(id,place)
}
const rivalRoster = Object.entries(people).flatMap(([id,person])=>{
  const place = firstRivalPlace.get(id)
  return person.enemy || isTwin(id) || !place ? [] : [{id,person:person.label,portrait:person.portrait,place,
    foil:person.element?.toLowerCase()}]
})
const rivalsById = new Map(rivalRoster.map(entry=>[entry.id,entry]))
const rivalStories = buildRivalStories(rivalRoster)
const foilRivals = new Set(['Diona','Klee','Hu Tao','Furina','Navia','Mavuika','Ineffa','Varka'])
const firstWinCardSources = new Map(Object.entries(rivalStories)
  .filter(([,story])=>rivalCards[story.reward]?.foil)
  .map(([id,story])=>[story.reward,{person:label(id),title:story.title}]))
let allCards
export function cardCatalogue() {
  return allCards ||= Object.keys(rules.CARD_DEFS).map(id=>({
    ...cardPresentation(id),source:firstWinCardSources.get(id)
  }))
}
const rivalTactic = id => rivalStyles[id] || {
  label:elements[people[id].element] ? elements[people[id].element]+'元素' : '自由切磋',
  hint:'用牌桌上的行动预告判断对手下一步。'
}
export function rivalProfile(id) {
  return Object.hasOwn(rivalStories,id) ? people[id].profile || '' : ''
}
export function rivalCatalogue(s) {
  const local = new Set(nearby(s))
  return rivalRoster.map(entry=>{
    const {id} = entry
    const place = local.has(id) ? s.place : s.waiting[id] || entry.place
    const story = rivalStories[id]
    const storyPlace = storyDestination(s,id)
    const available = id!==s.party[0] && friendly(s,id)
    return {...entry,foil:foilRivals.has(id)?entry.foil:undefined,
      place,location:placeName(place),region:places[place].region,available,tactic:rivalTactic(id).label,
      storyTitle:story.title,storyPlace,storyLocation:placeName(storyPlace)}
  })
}
export function sceneConditionOptions() {
  return Object.entries(places).map(([id, place])=>[id,place.label]).sort((a,b)=>a[1].localeCompare(b[1],'zh-CN'))
}
export function normalizeSceneCondition({place, characters, trust} = {}) {
  requireThat(!place || Object.hasOwn(places,place), '请选择旅行地图中的地点。')
  requireThat(Array.isArray(characters) && characters.length <= 6, '最多设置六名必需人物。')
  const ids = characters.map(name=>Object.hasOwn(people,name) ? name : Object.keys(people).find(id=>people[id].label===name))
  requireThat(ids.every(Boolean), '有必需人物未出现在人物志中。')
  requireThat(Number.isFinite(trust) && trust >= 0 && trust <= 5, '信赖要求须在 0 到 5 之间。')
  return {place:place || '',characters:[...new Set(ids)],trust:Math.round(trust*10)/10}
}
export function sceneConditionHolds(s, story, scene, rule, cast) {
  if (rule.place && rule.place !== s.place) return false
  if (!rule.trust && !rule.characters.length) return true
  const present = new Set(cast ? [...s.party.slice(1),...cast] : [s.party[0],...nearby(s)])
  return rule.characters.every(id=>present.has(id)) &&
    (!rule.trust || (present.has(scene.owner) && hearts(s,scene.owner,story) >= rule.trust))
}
export const sceneCharacterNames = ids => ids.map(label)

function mapMarker(s, action) {
  const markers = s.mapMarkers ||= []
  const index = markers.findIndex(mark=>mark.id === action.id)
  if (action.operation === 'delete') {
    requireThat(index >= 0, '找不到这个锚点。')
    markers.splice(index,1)
    return
  }
  const name = typeof action.label === 'string' ? action.label.trim() : ''
  requireThat(name.length > 0 && name.length <= 36, '锚点名称须在 1 到 36 字以内。')
  if (action.operation === 'rename') {
    requireThat(index >= 0, '找不到这个锚点。'); markers[index].label = name; return
  }
  requireThat(action.operation === 'add' && markers.length < 64 && [action.x,action.y].every(n=>Number.isFinite(n) && n>=0 && n<=1), '请在地图内放置锚点，每局最多 64 个。')
  markers.push({id:'pin-'+s.revision,label:name,x:action.x,y:action.y})
}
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
const commissionPlacesByRegion = new Map()
for (const [id, place] of Object.entries(places)) {
  if (!(encounters[id]?.length || place.enemies.length)) continue
  const group = commissionPlacesByRegion.get(place.region) || []
  group.push([id, place.waypoint])
  commissionPlacesByRegion.set(place.region, group)
}
const investigations = {
  Mondstadt: {
    lead:mapCommissionSites.mondstadt.lead,
    tracks:['查看送货车的轮辙','轮辙在积水边断开，后来的车已经绕去高处。应在岔道提醒行人避开下坡。'],
    signpost:['查看被风吹歪的路牌','旧路牌还能辨认，底座却松了。校正箭头后，能看出安全的绕行方向。']
  },
  Liyue: {
    lead:mapCommissionSites.liyue.lead,
    tracks:['寻找搬货人留下的脚印','脚印汇入有遮雨棚的小路。下次交货可以把会合点挪到棚下。'],
    signpost:['核对石桩上的商路刻记','石桩背后有新刻的标记。原来的停靠点已换到可以避开货车的侧道。']
  },
  Sumeru: {
    lead:mapCommissionSites.sumeru.lead,
    tracks:['沿补给袋留下的拖痕找路','拖痕通到树根围成的干地。雨后可以把这里设作临时补给点。'],
    signpost:['比对树牌上的巡林记号','两块树牌的标记属于不同日期。按新记号走，才能通到在用的巡护点。']
  }
}
const generalInvestigation = {
  lead:defaultCommissionLead,
  tracks:['沿途核对旅行者的足迹','大多数人沿有遮蔽的小径绕行。可以在岔路口增设一块方向牌。'],
  signpost:['核对岔路的路标','磨损的箭头从正面已经看不清。应把新路标装到岔口前能抬头看到的位置。']
}
const investigation = id => investigations[places[id].region] || generalInvestigation
function commissionOffer(s) {
  const { region, waypoint: origin } = places[s.place]
  const visited = visits(s)
  let best = null
  let bestDistance = Infinity
  for (const [id, waypoint] of commissionPlacesByRegion.get(region) || []) {
    if (id === s.place || s.commissionReports?.[id]) continue
    if (best && visited[id] && !visited[best]) continue
    const distance = Math.hypot(waypoint.x - origin.x, waypoint.y - origin.y)
    if (best) {
      if (Boolean(visited[id]) === Boolean(visited[best]) && distance >= bestDistance) continue
    }
    best = id
    bestDistance = distance
  }
  return best
}
export function mapCommissions(s) {
  if (s.battle) return []
  const details = (id, active) => ({
    id, label:placeName(id), active,
    lead:active && s.commissionCard ? '核实当地对手的行踪，巡查获胜后领取行动牌。' : active && s.commissionFinding || investigation(id).lead
  })
  if (s.commission) return [details(s.commission,true)]
  return Object.values(mapCommissionSites).filter(({id})=>!s.commissionReports?.[id]).map(({id})=>details(id,false))
}
export function roamingCommission(s) {
  if (s.commission || s.battle) return null
  return mapCommissions(s).find(({id})=>localRegion(id)===localRegion(s.place)) || null
}
export function travelStatus(s) {
  const id = s.commission
  return {
    place:placeName(s.place), region:localRegion(s.place),
    companions:s.party.slice(1).map(label), companionPortrait:people[s.party[1]]?.portrait, battle:Boolean(s.battle),
    commission:id ? {label:placeName(id), here:id===s.place,
      lead:s.commissionCard ? '巡查获胜后领取行动牌。' : investigation(id).lead,
      clue:!s.commissionCard && (s.commissionFinding || investigation(id)[s.commissionClue]?.[1])} : null
  }
}
export function availableCommission(s) {
  return s.battle ? null : s.commission || commissionOffer(s)
}
export function reportedCommission(s,input) {
  return Object.keys(s.commissionReports || {}).find(id=>places[id] && input.includes(placeName(id)))
}
export function commissionPrompt(s, input) {
  if (s.battle) return ''
  const id = s.commission
  if (id) {
    const details = investigation(id)
    const clue = s.commissionFinding || details[s.commissionClue]?.[1]
    const label = placeName(id)
    if (s.commissionCard) return '\n【协会寻牌】地点：'+label+'。正核实当地对手的行踪，战果与报酬以牌桌结算为准。'
    const location = s.place===id ? '你们已在现场。' : '若仍在别处，接着演当前地点，何时去由玩家决定。'
    return '\n【登记中的协会见闻委托】目的地：'+label+'。'+details.lead+location+
      (clue ? ' 已记下的见闻：'+clue+'。' : '')+
      ' 随玩家采用的办法给出角色回应和可核实的结果。玩家可以问来由、商量报酬、向当地人打听、找替代路线、暂时离开或放回。' +
      (s.roaming ? ' 玩家已在现场或本轮实际抵达，并实际调查到与委托有关的具体信息时，在正文写出该信息，然后另起一行写〔委托见闻：从正文照录一句已核实的原话〕。'+
        (clue ? '玩家明确交付这份见闻、接收人确实收下时，另起一行写〔委托交付〕。' : '')+
        '询问是否可以、推测、回忆和玩家尚未采用的办法都只写正文。用现有人物的舞台气泡演交谈，结算与报酬由系统记录。' : '')
  }
  const receipt = s.commissionReceipt
  const namedReport = typeof input==='string' && reportedCommission(s,input)
  if (namedReport && namedReport!==receipt?.id) {
    const finding = s.fieldNotes?.[namedReport]
    return finding ? '\n【协会见闻存档】'+placeName(namedReport)+'：'+finding : ''
  }
  if (!receipt || receipt.id!==s.place && receipt.deliveredAt!==s.place &&
    !/委托|交付|回报|报酬|回执|奖励|拿到什么|领到什么/u.test(input || '')) return ''
  const finding = s.fieldNotes?.[receipt.id]
  const result = receipt.method==='patrol' ? '巡查战斗已获胜。' : finding ? '提交的见闻：'+finding+'。' : '见闻已登记。'
  return '\n【协会委托已交付】'+result+'已收到「'+card(receipt.reward)+'」。只在玩家提起或结果影响眼前时接着演。'
}
const commissionRewards = {patrol:'minty-rolls',tracks:'lotus-crisp',signpost:'sweet-madame'}
function finishCommission(s, method) {
  const id = s.commission
  if (!id || s.commissionReports?.[id]) return
  s.commissionReports ||= {}
  s.commissionReports[id] = method
  delete s.commission
  const reward = s.commissionCard || commissionRewards[method==='patrol' ? 'patrol' : s.commissionClue] || 'sweet-madame'
  delete s.commissionClue
  delete s.commissionFinding
  delete s.commissionCard
  s.bag[reward] = (s.bag[reward] || 0) + 1
  s.commissionReceipt = {id,method,reward,deliveredAt:s.place}
  note(s, (method === 'patrol' ? '巡查' : '见闻') + '委托完成，获得「' + card(reward) + '」。')
}
export function authoredOpening(greeting) {
  const message = greeting?.trim()
  if (message?.startsWith(coastOpening.text.split('\n')[0])) return coastOpening
  if (message?.startsWith(roamOpening.text.split('\n')[0])) return roamOpening
  return message ? starts.find(s => s.text === message || s.legacyText === message || s.previousText === message) : undefined
}
export function initial(greeting) {
  const start = authoredOpening(greeting) || starts[0]
  return {
    version: 1,
    ...(start===roamOpening || start===coastOpening ? {roaming:true} : {}),
    ...(start.plot ? {roamingPlot:structuredClone(start.plot)} : {}),
    revision: 0,
    place: start.place,
    visits: { [start.place]: 1 },
    difficulty: 'normal',
    battleRules: 'standard',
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
const fieldMaxHp = new Map()
function fieldHealth(s, id) {
  const person = people[id]
  const element = isTwin(id) ? s.element : person.element
  const key = id + '/' + element
  if (!fieldMaxHp.has(key)) {
    const kit = rules.defaultKit(id,{element,enemy:person.enemy})
    fieldMaxHp.set(key,rules.playableKit(kit).hp)
  }
  const maxHp = fieldMaxHp.get(key)
  return {hp:s.hp[id] ?? maxHp,maxHp}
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
    : side === 'enemy' && duel ? Math.max(1,Math.round(kit.hp*(rules.DIFFICULTY[s.difficulty]?.hp || 1))) : kit.hp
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
function begin(s, n, duel, training=false, challenge, trial) {
  requireThat(total(s.deck) > 0, '请先在牌组中加入行动牌。')
  const party = trial
    ? [s.campaign.role==='guide' ? null : s.campaign.role,trial.companion].filter(Boolean)
    : duel ? [s.party[0]] : s.party
  if (trial && !party.length) party.push('Lumine')
  const units = [...party.map((n) => unit(s, n, 'party')), unit(s, n, 'enemy', duel)]
  if (duel) for (const u of units.slice(0,-1)) u.hp = u.maxHp
  const foe = units.at(-1)
  if (trial) foe.hp = foe.maxHp = Math.max(1,Math.round(trial.hp*(rules.DIFFICULTY[s.difficulty]?.hp || 1)))
  const style = !training && rivalStyles[n]
  if (style) foe.kit = rivalKit(foe.kit,style)
  if (challenge) {
    const mode = rivalStories[challenge.id]
    const setup = mode.choices[challenge.choice]
    foe.hp = foe.maxHp = Math.max(1,Math.round(foe.maxHp * mode.scale))
    Object.assign(units[0],setup.ours)
    if (setup.foe) Object.assign(foe,setup.foe)
  }
  requireThat(
    units.some((u) => u.side === 'party' && u.hp > 0),
    '队伍需要先在神像恢复生命。'
  )
  const difficulty = s.difficulty || 'normal'
  const state = {
    units,
    duel, training,
    round: 1,
    summons: [],
    supports: [],
    fields: [],
    active: {},
    difficulty,
    enemyActions: training ? 1 : duel ? Math.max(1,(challenge ? rivalStories[challenge.id].actions : 2)+({easy:-1,normal:0,hard:1}[difficulty] || 0)) : 2,
    ...(challenge ? {challenge} : {}),
    ...(trial ? {campaignTrial:trial.id} : {})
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
function enterCampaignScene(s) {
  const id = campaignDestination(s.campaign)
  if (id && id!==s.place && Object.hasOwn(places,id)) arrive(s,id)
}
function travel(s, id, onFoot, guided = false) {
  const place = Object.hasOwn(places, id) && places[id]
  requireThat(place && s.place !== id, '请选择其他目的地。')
  const known = Object.hasOwn(visits(s), id)
  requireThat(onFoot || known, '这处传送锚点还未开启，请先踏查。')
  arrive(s, id)
  if (s.campaign?.next && !s.campaign.paused && id!==campaignDestination(s.campaign))
    s.campaign = {...s.campaign,paused:true}
  note(s, known ? '抵达' + place.label + '。' : '抵达' + place.label + '，已开启传送锚点。')
  if (place.statue) {
    s.hp = {}
    note(s, '神像恢复了全队生命。')
  } else if (onFoot && !guided && place.rate > 0 && total(s.deck)) {
    const enemies = opponents(s)
    if (enemies.length && Math.random() * 100 < place.rate) begin(s, pick(enemies), false)
  }
}
function letterEvidence(s) {
  const inviting = ['Klee','Diona','Nahida'].find(id=>s.invitations?.[id]?.first)
  return [
    Object.keys(s.commissionReports || {}).length > 0 && {kind:'commission', label:'协会的沿途见闻', fact:'你们拿出已经交付的调查见闻，给回执补上沿途可复核的路标。'},
    (s.lakePractice || s.mondstadtChampion) && {kind:'duel', label:'牌桌旁的记号', fact:'你们沿用牌桌上区分留牌和弃牌的办法，用两种记号区分留座与空账。'},
    inviting && {kind:'outing', label:'和'+label(inviting)+'的约定', fact:'你们想起和'+label(inviting)+'共同留下的记号，决定让下一位旅人也能找到约定的位置。'}
  ].filter(Boolean)
}
const rivalEndings = record => record?.endings || (record?.won ? [record.choice] : [])
const rivalRewardEarned = (record,event) => Boolean(record?.won &&
  (!rivalCards[event.reward]?.foil || record.reward===event.reward))
const storyDestination = (s,id) => {
  const story = rivalStories[id]
  return s.party.includes(id) ? story.place : s.waiting[id] || story.place
}
export function rivalStory(s,id) {
  if (!Object.hasOwn(rivalStories,id)) return null
  const event = rivalStories[id]
  const saved = s.rivalStories?.[id]
  const unlocked = rivalEndings(saved)
  const place = storyDestination(s,id)
  return {id,title:event.title,place,person:label(id),location:placeName(place),
    won:!!saved?.won,rewardEarned:rivalRewardEarned(saved,event),active:saved?.choice!==undefined,summary:event.summary,reward:card(event.reward),
    strength:event.actions===3?'高强度':event.scale>1?'进阶':'常规',
    complete:unlocked.length===event.choices.length,
    endings:event.choices.map(({label,closing},index)=>({label,text:unlocked.includes(index)?closing:''}))}
}
export function rivalMapEvents(s) {
  return Object.entries(rivalStories).flatMap(([id,event])=>{
    if (id===s.party[0] || !friendly(s,id)) return []
    const place = storyDestination(s,id)
    const saved = s.rivalStories?.[id]
    return [{place,title:event.title,person:label(id),won:!!saved?.won,
      active:saved?.choice!==undefined,complete:rivalEndings(saved).length===event.choices.length}]
  })
}
function outside(s, a, story, narratedBook, campaignNote) {
  const here = places[s.place]
  switch (a.type) {
    case 'rival-route': {
      const entry = rivalsById.get(a.id)
      requireThat(entry && a.id!==s.party[0] && friendly(s,a.id), '这位牌手目前无法赴约。')
      if (a.practice!==true) return travel(s,storyDestination(s,a.id),true,true)
      const practicePlace = nearby(s).includes(a.id) ? s.place : s.waiting[a.id] || entry.place
      return travel(s,practicePlace,true,true)
    }
    case 'rival-story': {
      const event = Object.hasOwn(rivalStories,a.id) && rivalStories[a.id]
      requireThat(event && s.place===storyDestination(s,a.id) && nearby(s).includes(a.id), '请到约定地点与牌手相见。')
      const saved = s.rivalStories?.[a.id]
      if (a.choice !== undefined) {
        requireThat(Number.isInteger(a.choice) && event.choices[a.choice], '请选择本场故事的一种做法。')
        const records = s.rivalStories ||= {}
        records[a.id] = {...saved,choice:a.choice,endings:rivalEndings(saved),last:undefined}
        return
      }
      requireThat(saved?.choice !== undefined, '请先在舞台选定这局牌的起手办法。')
      return begin(s,a.id,true,s.battleRules==='training',{id:a.id,choice:saved.choice})
    }
    case 'campaign-start': {
      const book = startCampaign('guide',a.id)
      requireThat(book && !s.campaign, '请选择起始章节。')
      s.campaign = book
      enterCampaignScene(s)
      return
    }
    case 'campaign-focus': {
      requireThat(s.campaign?.next && typeof a.paused === 'boolean', '当前没有可继续的编年剧情。')
      s.campaign = {...s.campaign,paused:a.paused}
      if (!a.paused) enterCampaignScene(s)
      return
    }
    case 'campaign-advance': {
      const book = advanceCampaign(s.campaign,a.id,a.choice,campaignNote,a.note)
      requireThat(book, '请选择当前剧情中的行动。手写见闻须为 1 至 100 字。')
      s.campaign = book
      enterCampaignScene(s)
      return note(s,'循迹提瓦特 · '+book.entries.at(-1).fact)
    }
    case 'campaign-battle': {
      const trial = campaignTrial(s.campaign)
      requireThat(trial?.id && trial.id===a.id && !s.campaign.paused && s.campaign.trial?.outcome!=='won', '当前剧情没有可打的演绎牌局。')
      return begin(s,trial.enemy,true,trial.id==='scout' || s.battleRules==='training',undefined,trial)
    }
    case 'letter-route': {
      const book = currentLetter(s.letter, narratedBook)
      const scene = letterScene(book, s.place)
      const target = scene.ended && !book.postscript ? scene.postscript : scene
      requireThat(!target.here && a.id && a.id === target.place, '请跟随当前主线的目的地。')
      return travel(s, a.id, true, true)
    }
    case 'letter': {
      const book = currentLetter(s.letter, narratedBook)
      const scene = letterScene(book, s.place)
      const option = letterPerformance(scene)?.options.find(choice=>choice.id === a.id)
      requireThat(option, '请到本幕地点，选择当前剧情中的行动。')
      const evidence = scene.id === 'interpret' && a.evidence && letterEvidence(s).find(item=>item.kind===a.evidence)
      requireThat(!a.evidence || evidence, '这条见闻尚未获得。')
      s.letter = advanceLetter(book, s.place, option.id, option.fact+(evidence ? evidence.fact : ''), null)
      return note(s, '第七封回执 · '+option.fact)
    }
    case 'letter-postscript': {
      const book = currentLetter(s.letter, narratedBook)
      const extra = letterScene(book, s.place).postscript
      requireThat(extra?.here && !book.postscript, '请前往尾声地点。这段见闻只记录一次。')
      s.letter = {...book,postscript:true}
      return note(s, '回执尾声 · '+extra.name+'。'+extra.text)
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
    case 'accept-map-commission':
    case 'accept-commission': {
      const id = a.type==='accept-map-commission'
        ? mapCommissions(s).find(offer=>!offer.active && offer.id===a.id)?.id
        : commissionOffer(s)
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
      delete s.commissionClue
      delete s.commissionFinding
      return note(s, '已放回这份旅行委托。')
    case 'travel-commission':
      requireThat(s.commission && s.commission===a.id, '请选择当前委托的地点。')
      return travel(s,a.id,true,true)
    case 'inspect-commission':
      requireThat(s.commission === s.place && !s.commissionCard, '请先抵达见闻委托现场。')
      requireThat(['tracks','signpost'].includes(a.id) ||
        s.roaming && a.id==='field' && typeof a.words==='string' && a.words.trim().length>0 && a.words.trim().length<=100,
        '请查看现场的途经痕迹或路标。')
      s.commissionClue = a.id
      if (a.id==='field') s.commissionFinding = a.words.trim()
      else delete s.commissionFinding
      return
    case 'report-commission': {
      const id = s.commission
      requireThat(id && (s.place===id || s.roaming) && !s.commissionReports?.[id], '请先抵达委托地点。')
      requireThat(!s.commissionCard, '请赢下目标地点的野战来完成寻牌。')
      requireThat(s.commissionClue, '请先调查一条现场线索。')
      if (a.words !== undefined) {
        requireThat(typeof a.words === 'string' && a.words.trim().length <= 100, '见闻请控制在 100 字以内。')
      }
      s.fieldNotes ||= {}
      s.fieldNotes[id] = a.words?.trim() || s.commissionFinding || investigation(id)[s.commissionClue][1]
      s.latestFieldNote = id
      return finishCommission(s, 'survey')
    }
    case 'travel':
      return travel(s, a.id)
    case 'explore':
      return travel(s, a.id, true)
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
      const member = fieldHealth(s, a.person)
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
      requireThat(['easy', 'normal', 'hard'].includes(a.id), '请选择有效的难度。')
      s.difficulty = a.id
      return
    case 'battle-rules':
      requireThat(['training', 'standard'].includes(a.id), '请选择有效的对局规则。')
      s.battleRules = a.id
      return
    case 'duel':
      requireThat(nearby(s).includes(a.id), '切磋对象须在场。')
      return begin(s, a.id, true, a.training ?? (s.battleRules === 'training'))
    case 'roaming-duel':
      requireThat(s.roaming && Object.hasOwn(people,a.id) && !people[a.id].enemy, '当前没有这位牌友。')
      return begin(s,a.id,true,s.battleRules==='training')
    case 'encounter':
      requireThat(opponents(s).length, '此处没有可交战的对手。')
      return begin(s, pick(opponents(s)), false, s.battleRules === 'training')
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
      const ownMove = cast && cast.actor === e.actor && cast.step === e.step && !e.source
      const move = labels[e.source] || (ownMove && (labels[cast.name] || moveTypes[cast.kind]))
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
function finishCampaignTrial(s, sceneId, won) {
  const trial = campaignTrial(s.campaign)
  if (trial?.id === sceneId) {
    s.campaign = {...s.campaign,trial:{id:trial.id,outcome:won ? 'won' : 'lost'}}
    if (won) {
      s.bag[trial.reward] = (s.bag[trial.reward] || 0) + 1
      note(s,'「'+trial.title+'」完成，获得「'+card(trial.reward)+'」。')
    } else note(s,'已退出「'+trial.title+'」。可以重试或继续剧情。')
  }
  s.lastBattleWon = won
  s.battle = null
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
  const round = r.state.round
  const result = rules.finishRound(r)
  if (!r.over) {
    s.battle = { state: r.state, hand: r.hand, deck: r.deck, first: result.first, roll: rollForTable(r.state) }
    return
  }
  const foes = r.state.units.filter((u) => u.side === 'enemy')
  if (r.state.campaignTrial) return finishCampaignTrial(s,r.state.campaignTrial,Boolean(result.victory))
  if (!r.state.duel) for (const u of r.state.units.filter((u) => u.side === 'party')) s.hp[u.card] = u.hp
  if (r.state.duel) {
    const rival = foes[0]?.card
    const defeatedSide = result.victory ? 'enemy' : 'party'
    const finalHit = !result.fled && s.exchange.findLast(event=>
      event.side===defeatedSide && event.hpAfter===0 && event.amount>0 && !event.heal && !event.ward)
    s.lastDuel = { rival, won: Boolean(result.victory), place: s.place,
      outcome: result.victory ? 'won' : result.fled ? 'fled' : 'lost', round,
      ...(finalHit ? {finalHit:{target:finalHit.target,amount:finalHit.amount,
        element:finalHit.element,reaction:finalHit.reaction,source:finalHit.source}} : {}) }
    if (!result.fled && rival === 'Klee' && s.place === START) s.lakePractice = true
    if (result.victory && rival === 'Diona' && s.place === 'starter-the-cat-s-tail' && s.lakePractice) s.mondstadtChampion = true
    if (r.state.challenge) {
      const {id,choice}=r.state.challenge
      const info=rivalStories[id]
      const record=s.rivalStories[id]
      record.last = result.victory ? 'won' : result.fled ? 'fled' : 'lost'
      if (result.victory) {
        const endings = rivalEndings(record)
        if (!endings.includes(choice)) {
          record.endings = [...endings,choice]
          if (record.won) note(s,'解锁了「'+info.title+'」的另一个结局。')
        }
        if (!rivalRewardEarned(record,info)) {
          s.bag[info.reward] = (s.bag[info.reward] || 0) + 1
          record.reward = info.reward
          note(s,'完成「'+info.title+'」，获得「'+card(info.reward)+'」。')
        }
        record.won = true
      }
    }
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
  const trial = (b.state || b.round?.state)?.campaignTrial
  if (a.type==='campaign-withdraw' && trial) return finishCampaignTrial(s,trial,false)
  if (b.roll) {
    if (a.type === 'redraw-opening') {
      requireThat(b.state.round===1 && !b.openingRedrawn && !b.roll.rerolls, '起手只能更换一次，请在重投前选择。')
      const indices = a.indices
      requireThat(Array.isArray(indices) && indices.length>0 && indices.length<=b.deck.length &&
        new Set(indices).size===indices.length && indices.every(i=>Number.isInteger(i) && i>=0 && i<b.hand.length),
      '请选择要换掉的起手牌。')
      const draw = rules.drawCards(b.deck,indices.length)
      const returned = indices.map(index=>b.hand[index])
      indices.forEach((index,i)=>{ b.hand[index]=draw.drawn[i] })
      b.deck = [...draw.deck,...returned]
      b.openingRedrawn = true
      return
    }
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
    return next(s, rules.startRound(b.state, { ...b, dice: b.roll.dice, items: rules.CARD_DEFS,
      enemyActions: b.state.enemyActions ?? (b.state.training ? 1 : 2) }))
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
export function act(s, a, story = {}, book, campaignNote) {
  if (a.type === 'map-marker') { mapMarker(s,a); s.revision++; return }
  if (a.type === 'cg-condition') { (s.cgConditions ||= {})[a.id] = a.rule; s.revision++; return }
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
  else outside(s, a, story, book, campaignNote)
  s.revision++
}
export function description(s, story = {}, memories = []) {
  const presentIds = new Set(nearby(s))
  const facts = []
  let activeRival
  for (const id of presentIds) {
    const record = s.rivalStories?.[id], event = rivalStories[id]
    const ending = event?.choices[rivalEndings(record).at(-1)]
    if (ending) facts.push(label(id)+'曾和玩家完成「'+event.title+'」。'+ending.closing)
    const choice = event?.choices[record?.choice]
    if (!activeRival && choice && record.last!=='won' && storyDestination(s,id)===s.place)
      activeRival = label(id)+'的见闻「'+event.title+'」正在进行。玩家选择了「'+choice.label+'」。牌局结果由牌桌结算。'
  }
  if (activeRival) facts.unshift(activeRival)
  const known = new Set([s.party[0],...presentIds])
  for (const id of [...presentIds].slice(0,6)) {
    const ties = Object.entries(people[id].ties || {}).filter(([other])=>known.has(other))
    if (ties.length) facts.push(label(id)+'对在场熟人的原作初始信赖：'+ties.map(([other,value])=>label(other)+' '+value+'/5').join('、')+'。结合具体往来演绎。')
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
    '。玩家以自述身份行动，言行由玩家决定。同行：' +
    (s.party
      .slice(1)
      .map((n) => label(n) + '（信赖 ' + hearts(s, n, story) + '/5）')
      .join('、') || '独行') +
    '。当地可遇见：' +
    (residents(s).slice(0, 8).map(label).join('、') || '暂无') +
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
    difficulty: state.difficulty || 'normal',
    rules: state.training ? 'training' : 'standard',
    duel: Boolean(state.duel),
    campaignTrial: state.campaignTrial,
    units,
    dice: (b.roll?.dice || r.dice).map((d) => elements[d.face]),
    rolling: !!b.roll,
    reroll: b.roll ? !b.roll.rerolls : !!r.pendingReroll,
    extraRoll: !!r?.pendingReroll
  }
  const foe = rules.activeOf(state, 'enemy')
  const style = !state.training && rivalStyles[foe?.card]
  const challenge = state.challenge && rivalStories[state.challenge.id]
  if (style) view.tactic = {label:style.label,hint:style.hint}
  else if (foe && !state.training) {
    const effects = foe.kit.moves.flatMap(move=>move.effects)
    if (effects.some(effect=>effect.type==='summon')) view.tactic = {label:'召唤牵制',hint:'回合结束前看看召唤物还能行动几次。'}
    else if (effects.some(effect=>effect.type==='damage' && effect.target==='all')) view.tactic = {label:'群体攻击',hint:'换人仍会波及后台，留意全队生命。'}
    else if (effects.some(effect=>effect.type==='shield')) view.tactic = {label:'设盾防守',hint:'破盾后再用高伤害技能。'}
  }
  if (challenge) view.challenge = {title:challenge.title,person:state.challenge.id}
  view.enemyActions = state.enemyActions ?? (state.training ? 1 : 2)
  if (b.roll && state.round===1 && !b.openingRedrawn && !b.roll.rerolls && b.deck.length)
    view.openingHand = {limit:Math.min(b.deck.length,b.hand.length),cards:b.hand.map(cardPresentation)}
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
  if (!r) return view
  view.deckLeft = r.deck.length
  const live = { ...r, items: rules.CARD_DEFS }
  const options = state.units.filter((u) => u.side === 'party')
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
      ...cardPresentation(id),
      cost: rules.cardCost(live, item, id).cost,
      targets: valid.map(([target]) => target),
      payment: valid[0]?.[1].dice ?? null,
      reason: checks.some(([, check]) => check.reason === 'Not enough dice.') ? '元素骰不足' : '当前没有符合条件的使用目标或牌桌状态'
    }
  })
  view.tunable = r.dice.flatMap((_, i) => rules.tuneCheck(live, i).ok ? [i] : [])
  view.force = r.needsActive
  view.choices = r.pendingChoice?.cards.map(cardPresentation) || []
  view.effects = [...(state.summons || []), ...(state.supports || [])].map(
    (e) => (labels[e.name] || (e.side === 'enemy' ? '敌方效果' : '我方效果')) + ' × ' + (e.rounds ?? e.usage ?? 1)
  )
  return view
}
export function deckView(s) {
  return {
    bag: Object.entries(s.bag).map(([id, n]) => ({
      ...cardPresentation(id),
      n,
      count: s.deck[id] || 0,
      fieldFood: fieldFood[id]
    })),
    deckSize: total(s.deck)
  }
}

export function project(s, story = {}, arrival, memories = [], book, threads = [], campaignNote) {
  const narrative = narrativeState(s,arrival)
  book = currentLetter(s.letter, book)
  const chapter = letterScene(book,s.place), performance = letterPerformance(chapter)
  const localResidents = residents(s)
  const localNearby = [...s.party.slice(1), ...localResidents]
  const narrativeNearby = narrative === s ? localNearby : nearby(narrative)
  const face = t => {
    const here=narrativeNearby.includes(t.who)
    const waypoint=s.waiting[t.who] || people[t.who]?.home
    return {...t,label:label(t.who),ownerLabel:label(t.owner || t.who),here,
      waypoint,where:here?placeName(narrative.place):placeName(waypoint)}
  }
  const trips = Object.keys(outings).flatMap(id => {
    const trip = outingView(id, s.invitations?.[id], s.place)
    if (!trip || (trip.stage === 'offer' && !localNearby.includes(id))) return []
    const waiting = s.waiting[id] || trip.home
    return [{ ...trip, label: label(id), destinationLabel: places[trip.destination].label,
      homeLabel: places[trip.home].label, withParty: s.party.slice(1).includes(id),
      canJoin: localResidents.includes(id), waiting, waitingLabel: places[waiting].label }]
  })
  const person = (n) => {
    const record = s.invitations?.[n]
    const keepsake = invitations[n]?.routes[record?.first]
    return { id: n, label: label(n), portrait: people[n]?.portrait, trust: hearts(s, n, story),
      tactic:rivalStyles[n]?.label,
      localLead:localLead(s,n),
      memories: [...(keepsake ? [keepsake.memory, ...(record.answer ? ['旅行者留下的话：'+record.answer] : [])] : []),
        ...trips.filter(t => t.person === n && t.result).map(t => '同行留物「' + t.item + '」 · ' + t.result),
        ...memories.filter(m=>m.person===n).slice(-3).map(m=>m.fact)] }
  }
  const commission = availableCommission(s)
  const localRivals = s.battle ? [] : localNearby.filter(id=>
    Object.hasOwn(rivalStories,id) && storyDestination(s,id)===s.place).map(id=>{
    const info = rivalStories[id]
    const saved = s.rivalStories?.[id]
    return {...rivalStory(s,id),opening:info.opening,tactic:rivalTactic(id),
      choice:saved?.choice,result:saved?.last,
      choices:info.choices.map(({label,line,ours,foe})=>({label,line,
        effect:[ours.shield && '你有 '+ours.shield+' 点护盾',ours.energy && '你有 '+ours.energy+' 点能量',
          foe?.shield && '对手有 '+foe.shield+' 点护盾'].filter(Boolean).join('，')}))}
  })
  return {
    revision: s.revision,
    mapMarkers: s.mapMarkers || [],
    visited: Object.keys(visits(s)),
    stageActors: [...new Set([s.scene?.person, ...localNearby])]
      .filter(id=>id && id !== s.party[0] && friendly(s,id)).slice(0,4).map(label),
    lakePractice: !!s.lakePractice,
    mondstadtChampion: !!s.mondstadtChampion,
    place: s.place,
    battleRules: s.battleRules || 'standard',
    location: places[s.place].label,
    region: places[s.place].region,
    log: s.log,
    trips,
    campaign:campaignView(s.campaign,campaignNote,placeName,card),
    chronicle:{chapter:chapter.chapter, destination:chapter.place, destinationLabel:placeName(chapter.place),
      opening:!book, here:chapter.here, goal:chapter.goal, ending:chapter.title, legacy:chapter.legacy,
      postscript:chapter.postscript && {name:chapter.postscript.name, place:chapter.postscript.place,
        location:placeName(chapter.postscript.place), here:chapter.postscript.here, seen:!!book.postscript,
        text:book.postscript || chapter.postscript.here ? chapter.postscript.text : undefined},
      entries:chapter.entries, chapters:letterProgress(chapter), scene:performance && {
        speaker:performance.speaker, text:performance.text, options:performance.options.map(({id,label})=>({id,label})),
        evidence:chapter.id === 'interpret' ? letterEvidence(s).map(({kind,label})=>({kind,label})) : []
      }},
    leads:pairs.filter(p=>!threads.some(t=>t.owner===p.names[0] && t.title===p.title)).map(p=>face({title:p.title,who:p.names[0],next:p.parts[0].split('。')[0]+'。'})),
    threads:threads.map(face),
    exchange: s.exchange || [],
    lastBattleWon: s.lastBattleWon,
    roamingDuel: s.roamingDuel,
    lastDuel: s.roaming && s.lastDuel ? {...s.lastDuel,label:label(s.lastDuel.rival)} : undefined,
    ...(s.battle
      ? { battle: {...battleView(s.battle),commission:s.commission===s.place || undefined} }
      : {
          localRivals,
          invitations: Object.entries(invitations).flatMap(([id, story]) => {
            if (!localNearby.includes(id)) return []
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
            const { hp, maxHp } = fieldHealth(s,n)
            return { ...person(n), hp, maxHp }
          }),
          nearby: localResidents.map(person),
          ...deckView(s),
          commissionFinding:s.commissionFinding,
          commission: commission
            ? {
                id: commission,
                label: places[commission].label,
                active: Boolean(s.commission),
                clue: s.commissionClue,
                ...(s.commissionCard ? { reward: card(s.commissionCard) } : {
                  investigation:investigation(commission),
                  rewards:Object.fromEntries(Object.entries(commissionRewards).map(([mode,id])=>[mode,card(id)]))
                })
              }
            : null,
          surveyed: Object.keys(s.commissionReports || {}),
          commissionReceipt: s.commissionReceipt?.id===s.place ? s.commissionReceipt : undefined,
          reports: Object.keys(s.commissionReports || {}).length,
          fieldNotes: Object.entries(s.fieldNotes || {}).map(([id, words]) => ({location: places[id].label, words})),
          battle: null
        })
  }
}
