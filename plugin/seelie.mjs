// Three lamps from left to right. Touching one also flips its neighbours.
const touches = [0b011, 0b111, 0b110]
const questions = {
  Klee:['旅行者，下次来湖边，我们怎么告诉别人脚下有小鱼呀？','要是这艘船一直开到很远，你想让捡到它的人读到什么？'],
  Diona:['它为了这个软木塞挠了半天门。你说，要给它留在什么地方才找得到？','明天那孩子问铃怎么没响，你会把今晚的事告诉他吗？'],
  Nahida:['如果下一位旅人也数到第七级，你希望他先发现种子，还是先读到你的话？','假如从那只小蛾的眼睛看，这一段路会叫什么名字呢？']
}
export const courts = {
  'expansion-starfell-lake': {
    title:'湖上有两条光路', scene:'仙灵贴着水面飞了半圈，又折回岸边。旧石座上刻着两幅图，一幅画鱼，一幅画帆。',
    lamps:['芦苇','浅滩','旧栈桥'], initial:2, partner:'Klee', assistAt:0,
    assist:'让可莉单独点亮芦苇灯', reply:'可莉把火星兜在掌心，等风歇了才送进灯芯。「嘘，这次连鱼都没吓跑！」',
    routes:[
      {title:'沿着鱼群', pattern:3, card:'treasure-seelie', intent:'去看芦苇深处的动静', ending:'一群幼鱼从石座底下钻出来。仙灵落定后，水面只剩一串比摩拉还小的圆圈。'},
      {title:'追那张白帆', pattern:6, card:'woven-winds', intent:'去捞栈桥下的纸船', ending:'白帆原来是一张折成船的旧货单。把它搁回桥墩，风一来，它又往湖心开了。'}
    ]},
  'starter-the-cat-s-tail': {
    title:'打烊以后，谁还在等', scene:'酒馆门外，仙灵的影子从三盏檐灯间晃过。巷口传来猫爪挠木头的声音，楼上却有人轻轻拉了一下铃。',
    lamps:['雨棚','门阶','窗台'], initial:4, partner:'Diona', assistAt:1,
    assist:'请迪奥娜冻住门阶灯的连杆', reply:'迪奥娜用薄冰卡住连杆，单独拨亮门阶灯。「小声点，我还想听听是哪只在挠门。」',
    routes:[
      {title:'钻进雨棚', pattern:3, card:'fish-and-chips', intent:'去听挠木头的那一声', ending:'雨棚里的老猫把爪子搭在一只倒扣的木碗上。掀开碗，里面藏着它一直够不着的软木塞。'},
      {title:'拐上窗台', pattern:5, card:'changing-shifts', intent:'去看谁在拉铃', ending:'二楼熟睡的孩子把铃绳缠在手腕上。仙灵绕过绳结飞回石座，这回没人被吵醒。'}
    ]},
  'starter-sanctuary-of-surasthana': {
    title:'叶子替谁留了信', scene:'净善宫外的台阶上，一只仙灵停在卷曲的叶尖。两行叶脉通往不同的石座，一边有墨迹，一边粘着花粉。',
    lamps:['老枝','叶心','花苞'], initial:1, partner:'Nahida', assistAt:2,
    assist:'请纳西妲唤醒花苞灯', reply:'纳西妲把手指悬在花苞上方。它安静地舒展开来，只有这一盏透出了光。「现在，轮到你选它照向哪里了。」',
    routes:[
      {title:'循着墨迹', pattern:5, card:'seed-dispensary', intent:'读完叶背那半句话', ending:'叶背写着「从这一级起数」。照着数到第七级，正好看见石座把一枚真正的种子护在阴影里。'},
      {title:'顺着花粉', pattern:6, card:'verdant-gift', intent:'看看花粉最后落在哪儿', ending:'一阵细风把花粉吹到更矮的枝上。仙灵落下时，一只躲雨的小蛾从花瓣里慢慢探出触角。'}
    ]}
}

const lit = (mask, i) => Boolean(mask & (1 << i))
export function courtQuestion(s) {
  const run = s.courts?.[s.place], partner = courts[s.place]?.partner
  if (run?.finish === undefined || !s.party.slice(1).includes(partner)) return ''
  return run.found[run.finish].party.slice(1).includes(partner) ? questions[partner][run.finish] : ''
}
// Taps commute, and two taps on the same lamp cancel. Search each subset once.
function firstTap(lamps, target) {
  for (const sequence of [[0],[1],[2],[0,1],[1,2],[0,2],[0,1,2]]) {
    if (sequence.reduce((mask, i) => mask ^ touches[i], lamps) === target) return sequence[0]
  }
}
export function courtView(s, cardInfo) {
  const court = courts[s.place]
  if (!court) return null
  const run = s.courts?.[s.place] || {}
  const lamps = run.lamps ?? court.initial
  return {
    title:court.title, scene:court.scene, lamps:court.lamps.map((name,i) => ({name, lit:lit(lamps,i)})),
    assist:s.party.slice(1).includes(court.partner) && !run.helped && !lit(lamps,court.assistAt) ? court.assist : '',
    feedback:run.feedback, finished:run.finish !== undefined, partner:court.partner,
    routes:court.routes.map((r,i) => ({ title:r.title, intent:r.intent,
      lights:court.lamps.map((_,k)=>lit(r.pattern,k)), ready:lamps === r.pattern,
      hint:court.lamps[firstTap(lamps,r.pattern)], reward:r.card, ...cardInfo(r.card), collected:Boolean(run.found?.[i]),
      question:run.finish === i ? courtQuestion(s) : '',
      answer:run.found?.[i]?.answer,
      result:run.finish === i ? r.ending : '' }))
  }
}

export function playCourt(s, a) {
  const court = courts[s.place]
  if (!court || a.place !== s.place) throw Error('请先抵达这座仙灵之庭。')
  s.courts ||= {}
  const run = s.courts[s.place] ||= {lamps:court.initial, found:{}}
  if (a.move === 'answer' && run.finish !== undefined) {
    const memory = run.found[run.finish]
    if (!s.party.slice(1).includes(court.partner) || !memory.party.slice(1).includes(court.partner) ||
        memory.answer || typeof a.words !== 'string' || !a.words.trim() || a.words.trim().length > 100)
      throw Error('请与当时同行的伙伴当面留下 1 至 100 字的答复。')
    memory.answer = a.words.trim()
    return
  }
  if (a.move === 'again' && run.finish !== undefined) {
    delete run.finish
    delete run.helped
    delete run.feedback
    run.lamps = court.initial
    return
  }
  if (run.finish !== undefined) throw Error('这只仙灵已经归庭。')
  if (a.move === 'touch' && Number.isInteger(a.index) && touches[a.index]) {
    run.lamps ^= touches[a.index]
    run.feedback = court.lamps[a.index] + '灯轻轻一响，' +
      (court.lamps.filter((_,i)=>lit(run.lamps,i)).join('、') || '三盏灯都暗了') +
      (run.lamps ? '亮着。' : '。')
  } else if (a.move === 'assist' && s.party.slice(1).includes(court.partner) && !run.helped && !lit(run.lamps,court.assistAt)) {
    run.lamps |= 1 << court.assistAt
    run.helped = true
    run.feedback = court.reply
  } else if (a.move === 'guide' && Number.isInteger(a.index) && court.routes[a.index]?.pattern === run.lamps) {
    const route = court.routes[a.index]
    run.finish = a.index
    const first = !run.found[a.index]
    if (first) {
      run.found[a.index] = { party:[...s.party], helped:!!run.helped }
      s.bag[route.card] = (s.bag[route.card] || 0) + 1
    }
    run.feedback = first ? '仙灵归庭，石座旁的牌已收入背包。' : '仙灵归庭。你认出了上回走过的路。'
    s.lastCourt = s.place
    return route.title
  } else throw Error('请根据当前灯光和同行伙伴选择。')
}

export function courtMemories(s, id) {
  const court = courts[id], run = s.courts?.[id]
  return Object.entries(run?.found || {}).map(([i, record]) => ({
    party:record.party, fact:'在「' + court.title + '」引仙灵' + court.routes[i].title + '。' +
      court.routes[i].ending + (record.helped ? court.reply : '') +
      (record.answer ? ' 伙伴问「' + questions[court.partner][i] + '」，旅行者答道' + JSON.stringify(record.answer) + '。' : '')
  }))
}
