import { invitations } from './invitations.mjs'

// Each object starts with the player's first ending. What they do on the trip
// determines which object comes home, independently of replayed endings.
export const outings = {
  Klee: {
    title: '给陌生人的第一步', destination: 'home-mondstadt-adventurers-guild',
    offer: {
      shore: '可莉把你的路标贴在野餐地图上，又在纸边画了个问号。「没见过那棵树的人，也能找到它吗？我们去协会借一双新眼睛！」',
      sound: '可莉把给派蒙的提示藏在折页里。「派蒙已经猜过啦！协会每天都有第一次出城的人，咱们去看看他们先翻哪一面？」'
    },
    scene: '一个刚领到冒险之证的姑娘接过地图，把纸转了半圈。可莉憋住了要指路的那根手指。',
    quote: '我们说好只看她怎么用！你想站在哪儿看？',
    clues: [
      { look: '站到读图人的肩后', found: '她把城门对着自己，纸上的湖却跑到了背后。原来递地图的人和接地图的人，朝向正好相反。',
        make: '把城门折成翻起的小角', item: '有门角的口袋地图', reply: '可莉让你闭上眼睛摸纸角。你还没睁眼，她已经把一张同样的地图塞进了下次野餐的篮子。' },
      { look: '留心她停下来的地方', found: '姑娘读到一半就得腾手拿行囊。再低头时，手指已经找不到刚才那一行。',
        make: '给每段路打一个小圆孔', item: '能用手指读的路书', reply: '可莉挨个数过纸上的孔，又加了最后一个。「这个是到了的意思。到这里，两只手都可以拿点心！」' }
    ]
  },
  Diona: {
    title: '喷泉边空出的一桌', destination: 'home-prune-mondstadt-fountain',
    offer: {
      saucer: '迪奥娜揣着你给花猫起名的桌牌。「名字是有了，可它会坐哪边？去喷泉边摆一次，我可不想把它的桌子摆在人家脚底下。」',
      listen: '迪奥娜把你提过的配料名夹在试做单里，又拿了一只空碟。「先去喷泉看看客人喜欢在哪儿落座，再定端特调的位置。」'
    },
    scene: '喷泉边的石台一半有太阳，一半有水点。花猫比你们早到一步，绕着空碟走了一圈。',
    quote: '别抱它上去。它自己挑的位置，比我猜的准。',
    clues: [
      { look: '蹲下来找爪印', found: '湿爪印到了石缝就拐弯。花猫宁可绕远也要踩那条干边，碟底倒是早就湿透了。',
        make: '剪一块高过水痕的软木垫', item: '干脚掌杯垫', reply: '迪奥娜把垫子推到门边。花猫试了一只爪，又把另外三只也收上去。她在账本里给这桌划了个小勾。' },
      { look: '坐远一点听推车声', found: '车轮一响，花猫便钻到石台下。车走远了，它只探出半张脸，等碟子也移进阴影才肯出来。',
        make: '把布巾折成矮桌帘', item: '留着猫门的小桌帘', reply: '迪奥娜给桌帘留了道刚好够钻的缝。帘子里面传来很响的舔碟声，她在外面小声答了一句「慢用」。' }
    ]
  },
  Nahida: {
    title: '借一双没见过叶子的眼睛', destination: 'starter-house-of-daena',
    offer: {
      shadow: '纳西妲把那张缺了一角叶影的记录摊开。「去智慧宫找个没见过花盆的人吧。只靠你写下的顺序，他会先看哪里呢？」',
      thread: '纳西妲收好平面图和你写的指路词。「要是换成一双陌生的脚，也能走到我们看叶子的地方吗？」'
    },
    scene: '抄书人答应按纸上的记录摆一片干叶子。纳西妲把椅子挪到一旁，让出自己平常站的位置。',
    quote: '我们先等等。一个人犹豫的那一下，有时比他最后摆在哪里更有意思。',
    clues: [
      { look: '看他从哪一边展开纸', found: '他先对准自己的左手，才去找纸上的窗。给同一页纸换个方向，窗和叶子就像交换了位置。',
        make: '刻一枚朝窗的书签', item: '朝着窗的叶脉书签', reply: '回到花盆边，纳西妲倒过书页，把书签推给你。「现在就算换了座位，我们也能说清楚同一扇窗了。」' },
      { look: '听他读出停顿的那一句', found: '他在「叶尖挪开了」前停下来，问是谁看见的。记录里只有一个句号，容不下第二个人的位置。',
        make: '留出并排的两栏空格', item: '双栏观察手帖', reply: '纳西妲在左栏写下叶尖的方向，把右栏和铅笔留给你。「要是我们看到的不一样，今天就有两件事值得记住。」' }
    ]
  }
}

export function outingView(person, record, place) {
  const trip = outings[person], saved = record?.outing
  if (!record?.answer) return null
  const home = invitations[person].place
  const picked = trip.clues[saved?.choice]
  const stage = saved?.delivered ? 'done' : !saved ? 'offer' : picked
    ? (place === home ? 'deliver' : 'return')
    : (place === trip.destination ? 'investigate' : 'depart')
  return {
    person, title: trip.title, destination: trip.destination, home, stage, answer: record.answer,
    offer: trip.offer[record.first], scene: trip.scene, quote: trip.quote,
    clues: trip.clues.map((c, index) => ({
      look: c.look, ...(saved?.seen.includes(index) ? { found: c.found, make: c.make } : {})
    })),
    item: picked?.item, result: saved?.delivered ? picked.reply : undefined
  }
}

export function advanceOuting(s, person, action, clue) {
  const record = s.invitations?.[person]
  const trip = outingView(person, record, s.place)
  if (!trip || !s.party.slice(1).includes(person)) throw Error('请先和赴约的伙伴一起同行。')
  if (trip.stage === 'offer' && action === 'start') {
    record.outing = { seen: [] }
    return
  }
  if (trip.stage === 'investigate' && Number.isInteger(clue) && trip.clues[clue]) {
    if (action === 'look' && !record.outing.seen.includes(clue)) {
      record.outing.seen.push(clue)
      return
    }
    if (action === 'make' && record.outing.seen.includes(clue)) {
      record.outing.choice = clue
      return
    }
  }
  if (trip.stage === 'deliver' && action === 'deliver') {
    record.outing.delivered = true
    return trip.item
  }
  throw Error('请按当前地点和已发现的线索继续同行。')
}
