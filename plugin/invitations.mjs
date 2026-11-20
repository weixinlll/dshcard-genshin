// Original side stories for the three free-story openings.
export const invitations = {
  Klee: {
    place: 'expansion-starfell-lake', title: '一张经得起风的地图',
    scene: '可莉用牌盒压住一张皱巴巴的纸。纸角画着一顶很大的红帽子，湖边却只有一条弯线。',
    quote: '这是给下次来野餐的小朋友看的。要是可莉没在，他们怎么知道哪块地不会湿屁股？',
    routes: {
      shore: { choice: '沿岸找找上次的水痕', scene: '石头背面留着一圈白印。可莉把纸放在白印下比了比，立刻又把那顶红帽子画高了一截。', quote: '原来今天没水的地方，昨天也可能在水里！我们给水留多少位置？',
        finish: '把野餐垫画到高处的树下', ending: '给湖水留个座位',
        result: '地图上多了一条蓝线。可莉给蓝线下面画了一条鱼，高处的野餐垫才轮到画人。', memory: '两人循旧水痕把野餐点定在高处的树下。可莉用蓝线给涨水留了位置。', hook: '可莉还想知道，寄地图给第一次来的人，要怎么形容那棵树。' },
      sound: { choice: '背过身，让可莉用声音带路', scene: '可莉先摇牌盒，又停下来。风一吹，里面的牌声就听不清了。倒是那座小木桥，脚一踩就咯吱响。', quote: '我懂了！要找一个不用可莉站在那里，也会自己出声的路标。',
        finish: '给木桥画一双听声音的耳朵', ending: '会说话的小桥',
        result: '可莉把桥画成一张咧嘴笑的脸。她闭着眼试走了三步，第四步忍不住偷看那双耳朵。', memory: '两人用木桥的咯吱声做野餐地图的路标，给桥画了一双耳朵。', hook: '可莉想拿这张会响的地图考考派蒙，让旅行者来出第一条提示。' }
    }
  },
  Diona: {
    place: 'starter-the-cat-s-tail', title: '开门前的一小碟',
    scene: '花猫把小鱼干放在门垫上，一只爪子还压着鱼尾巴。迪奥娜扶着半开的门，尾尖左右摆了两下。',
    quote: '我守着门。你帮我看看，它是真饿了，还是又在跟谁显摆？',
    routes: {
      saucer: { choice: '拿一只空碟，蹲下来等它', scene: '碟底刚碰到地砖，花猫就把鱼干推了进来。它绕过碟子，用脑门顶了顶迪奥娜的膝盖。', quote: '……原来是来上菜的。你看见了吧？是它先来请我的！',
        finish: '把这桌的第一位客人记在账本上', ending: '一笔不收摩拉的账',
        result: '迪奥娜蘸了清水，让花猫在废菜单上踩了个爪印。她把这张账单夹进账本，给猫另盛了一碟清水。', memory: '花猫把鱼干推上碟子请迪奥娜。两人收下湿爪印账单，夹在猫尾酒馆的账本里。', hook: '迪奥娜给这位客人的桌牌留了个空，等旅行者来起名字。' },
      listen: { choice: '听听门后有没有第二只猫', scene: '门槛外传来一声细细的回应。大花猫把鱼干拱过门缝，自己一口都没动。迪奥娜把歇业的木牌翻回去。', quote: '先别开门，客人一多，小的那只就不敢进来了。能帮我腾个安静的位置吗？',
        finish: '在柜台背风的一侧铺块布', ending: '门后还有一位',
        result: '小猫踩着布角进屋。迪奥娜换了一碟适合它的食物，特调的材料少了一样，她却在菜单上画了两条翘起的尾巴。', memory: '两人在柜台背风处给门外的小猫铺了布，迪奥娜在当天的菜单上画了两条尾巴。', hook: '迪奥娜在琢磨少了鱼干的特调，请旅行者闻闻另一种配料。' }
    }
  },
  Nahida: {
    place: 'starter-sanctuary-of-surasthana', title: '叶尖旁边的空格',
    scene: '纳西妲把一张纸放在花盆旁。上次猜叶子会往哪边长，两个人都看得很仔细，却谁也没留下它原来的位置。',
    quote: '要是明天的我们也记得这么笃定，该拿什么和今天比一比呢？',
    routes: {
      shadow: { choice: '描下此刻的叶影', scene: '云从窗外经过。笔尖还没走完半圈，叶影就淡得看不清了。纳西妲把笔停在缺口处。', quote: '这个小缺口也有意思。是叶子变了，还是光先走了一步？',
        finish: '把窗格和观察时刻记在缺口旁', ending: '留白的叶影',
        result: '两人约好在同一格阳光落下时再来。那张没有补完的描影纸被压在盆边，缺口正好朝着窗。', memory: '两人描叶影时遇上云，保留了缺口，约好同一格阳光落下时再比较。', hook: '纳西妲还留着描影纸，等两人决定下次先看叶子，还是先看光。' },
      thread: { choice: '在盆沿系一根朝向叶尖的线', scene: '细线在叶尖前停住，一点也没碰到叶片。纳西妲从另一侧望过来，叶尖看起来竟像越过了线。', quote: '我站到你那里，就能看见和你一样的东西吗？我们要把脚放在哪儿也记下来才好。',
        finish: '在地砖边留下两人的观察位置', ending: '从你那里看',
        result: '两人各画了一张小小的平面图。纳西妲把图交换过来，照着对方的位置再看了一次，轻轻点了点头。', memory: '两人用盆沿的细线标记叶尖，画下观察位置，并交换了各自的平面图。', hook: '纳西妲想用对方的平面图再找一次位置，请旅行者先用自己的话指路。' }
    }
  }
}

const followUps = {
  Klee: {
    shore: ['给找树的人留一句路标', '可莉把你的话一字一字抄在树旁，特意把字写得比自己的签名还大。'],
    sound: ['给派蒙出第一条提示', '可莉用手捂住画着耳朵的桥，把你的提示念给派蒙听，等她猜完才肯揭晓。']
  },
  Diona: {
    saucer: ['给花猫的桌牌取个名字', '迪奥娜嘴上说着「这名字勉强能用」，落笔时却把每个字都描了两遍。'],
    listen: ['给缺了鱼干的特调提一种配料', '迪奥娜把你的提议写进试做单，旁边画了个小鼻子。「下回一起闻闻，再决定放多少。」']
  },
  Nahida: {
    shadow: ['写下下次最先想观察什么', '纳西妲将你的观察顺序写在描影纸背面。「下次把它翻过来之前，我想先听听你看到了什么。」'],
    thread: ['用你自己的话给她指路', '纳西妲把你的说法读了一遍，折进平面图。「比箭头多了一点只有你会注意到的东西。」']
  }
}

export function invitationView(person, record = {}) {
  const story = invitations[person]
  const route = story.routes[record.branch]
  const endings = (record.endings || []).map(key => story.routes[key].ending)
  return {
    person, title: story.title, endings, replay: Boolean(record.first && (!record.finished || record.first !== record.branch)),
    scene: record.finished ? route.result : route?.scene || story.scene,
    quote: record.finished ? '' : route?.quote || story.quote,
    hook: record.finished ? route.hook : '',
    followUp: record.finished && record.branch === record.first ? {
      prompt: followUps[person][record.first][0], answer: record.answer,
      reply: record.answer ? followUps[person][record.first][1] : ''
    } : null,
    options: record.finished ? [{ action: 'revisit', label: '从分歧处重温' },
      ...(record.branch !== record.first ? [{action:'original',label:'回到第一次赴约的后续'}] : [])]
      : route ? [{ action: 'finish', label: route.finish }]
      : Object.entries(story.routes).map(([action, r]) => ({ action, label: r.choice }))
  }
}

export function advanceInvitation(state, person, action, words) {
  const records = state.invitations ||= {}
  const record = records[person] ||= {}
  if (action === 'answer' && record.first && !record.answer) {
    if (typeof words !== 'string' || !words.trim() || words.trim().length > 100)
      throw Error('请写下 1 至 100 个字的答复。')
    record.answer = words.trim()
    record.answerVisit = state.travelRevision || 0
    return
  }
  if (!invitationView(person, record).options.some(option => option.action === action))
    throw Error('这段邀约已翻到下一页，请重新选择。')
  if (action === 'revisit') {
    delete record.branch
    record.finished = false
  } else if (action === 'finish') {
    record.finished = true
    record.first ||= record.branch
    record.endings = [...new Set([...(record.endings || []), record.branch])]
  } else if (action === 'original') {
    record.branch = record.first
  } else record.branch = action
}
