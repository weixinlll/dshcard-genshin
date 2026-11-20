// Original personal stories. Each part belongs to a particular witness.
export const pairs = [
  {names:['Amber','Eula'],title:'最后一根路标',parts:[
    '安柏带回一根被拔掉的巡逻路标。居民宁愿迷路也不肯经过牌上写着劳伦斯的那段路。她想请玩家一起走一遍，找出谁真的需要这块牌。',
    '优菈已在拐弯处刻了只有巡逻队认得的记号。听到安柏的调查结果后，让她自己决定要不要解释当初署名的理由。请玩家问她，匿名的路就一定更容易走吗？',
    '让安柏看看玩家和优菈商量的办法。可以署巡逻队的名，保留旧刻痕，也可以带居民亲自走一次。用第一个走过弯道的人交代结果。']},
  {names:['Beidou','Ningguang'],title:'船上那半舱淡水',parts:[
    '北斗给甲板上最后一排水桶系了红绳，宁肯少拉货，也想给下一次遇险的陌生船留半舱淡水。先让玩家听掌舵人算一笔回程的账。',
    '凝光要知道救人的成本最后落在谁身上。她拿出空白提单，请玩家替船员解释愿意承担哪一部分。她认可北斗的判断，也要让付钱的人有说话的机会。',
    '北斗把谈回来的条件念给船员听。把玩家的办法试在一次真正的靠港补给上，再看红绳是留在桶上，还是换到别处。']},
  {names:['Kaveh','Alhaitham'],title:'借住者的那扇门',parts:[
    '卡维给临时借住的人画了一扇从里边闩上的门，却被要求改成公用通道。拿纸样给玩家试推一次，问谁应该拿钥匙。',
    '艾尔海森要先读清楚「公用」写在租约哪一行。他能指出图纸解决不了的权责，要求玩家给出借住者真的能拒绝开门的办法。',
    '卡维带着玩家谈成的条件回去装门。让第一位借住者亲手试门闩，根据玩家的选择交代屋里和走廊两边的人各自听见什么。']}
]
const phases = ['开篇','推进','收束']
const witness = (pair,stage) => pair.names[stage === 1 ? 1 : 0]
const focusOf = t => pairs.find(p=>p.title===t.title && p.names[0]===t.owner)

export function availableThreads(threads, cast) {
  const near = new Set(cast.map(p=>p.id))
  const available = threads.filter(t=>!t.done && near.has(t.who)).map(t=>{
    const pair = focusOf(t)
    return {...t, prompt:pair?.parts[t.step] || t.next}
  })
  for (const p of pairs) {
    if (near.has(p.names[0]) && !threads.some(t=>focusOf(t)===p))
      available.push({title:p.title,who:p.names[0],step:0,prompt:p.parts[0]})
  }
  return available
}

export function updateThread(threads, id, title, action, fact, next, turn) {
  if (typeof title!=='string' || !title.trim() || title.trim().length>24 || !phases.includes(action) ||
      !id || !fact || (next!==undefined && (typeof next!=='string' || next.length>90))) return null
  title=title.trim()
  const namedPair = pairs.find(p=>p.title===title)
  const stored = threads.find(t=>!t.done && t.who===id && t.title===title)
  if (action==='开篇' ? stored || (namedPair && (id!==namedPair.names[0] || threads.some(t=>focusOf(t)===namedPair))) : !stored) return null
  if (!stored && threads.filter(t=>!t.done).length>=12) return null
  const pair = stored ? focusOf(stored) : namedPair
  const step = stored?.step || 0
  if (pair && phases[step]!==action) return null
  if (!pair && action!=='收束' && !next?.trim()) return null
  const done = action==='收束'
  const updated = {owner:stored?.owner || id, title, opened:stored?.opened || turn, origin:stored?.origin || fact,
    who:pair && !done ? witness(pair,step+1) : id, step:step+1, fact, next:done ? '' : next?.trim() || '', turn,done}
  const all=[...threads.filter(t=>t!==stored),updated]
  return [...all.filter(t=>t.done && focusOf(t)),...all.filter(t=>t.done && !focusOf(t)).slice(-12),...all.filter(t=>!t.done)]
}
