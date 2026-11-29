export const roamOpening = {
  person: 'Klee',
  place: 'expansion-starfell-lake',
  label: '星落湖',
  title: '湖边的哨声',
  summary: '可莉摊开了安柏的地图。第三声哨响迟迟没来，进城的路就在林子那边。',
  text: [
    '星落湖的雾刚散，一张用松果压住的手绘地图摊在木桩上。湖对岸有人吹了两声短哨。可莉听见了，踮脚往树丛里望。',
    '风掀起图角。她手忙脚乱地摁住松果，露出一条弯向林子里的黄线。线末端有个被露水洇开的三角。',
    '@bubble:f_783998afecf519f0|可莉|joy|[你好！你也是被刚才的哨声引过来的吗？]',
    '她把食指竖起来，屏着气等了片刻。对岸一小截红绸挂在低枝上，随着枝叶一齐晃动。第三声迟迟没来。',
    '@bubble:f_783998afecf519f0|可莉|joy|[安柏画了这条线，说到了坡顶就吹三声。我好像只听见了两声……你听见的是从林子里传来的，还是从湖边？]'
  ].join('\n\n'),
  log: '在星落湖遇见了正在辨认哨声的可莉。'
}

export const coastOpening = {
  person: 'Paimon',
  place: 'map14-mondstadt-stormbearer-coast',
  label: '望风海岸',
  title: '流浪者的足迹',
  summary: '荧在望风海岸钓起派蒙。两个月后，她们在海边谈起失散的哥哥，以及通往蒙德的路。',
  text: [
    '两个月前，望风海岸。潮水退过沙脊，一截钓线忽然绷紧。荧往后退了半步，从浪里拉起来的却是个湿漉漉的小人。她咳了几声，抓住荧递过来的手。',
    '@bubble:f_b9bd602990085eef|派蒙|惊讶|[咳、咳……你刚才是不是以为钓到鱼了？]',
    '两个月后，同一片海滩上，派蒙已经能浮在荧肩头了。她听荧讲完双子试图离开这个世界、被陌生的神拦下的经过。荧在沙地上划出两道并排的线，在其中一道末尾停住。',
    '@bubble:f_b4538d06404c5ece|荧|忧心|[醒来之后，我就一直在找我哥哥。那位神把他带走了，我连该去哪里打听都不知道。]',
    '@bubble:f_b9bd602990085eef|派蒙|思考|[先去风的国度吧。翻过山坡有一座七天神像，从那边能往蒙德走。至于那位陌生的神，我们得一路找人问。]',
    '远处的山坡透出一小束青色的光。派蒙顺着光望了一眼，转身发现海岸边还有一位来客。',
    '@bubble:f_b9bd602990085eef|派蒙|平静|[咦，你也在这儿？我们正要往山坡那边走。你熟悉这附近吗？]'
  ].join('\n\n'),
  log: '在望风海岸遇见了荧和派蒙，听到她们打算先去风的国度寻人。',
  plot: {next:'mondstadt-statue',following:false,shoreRoute:'fishing',visitedOnly:true,
    last:'望风海岸的相遇：荧钓起派蒙，两个月后她们决定先去蒙德寻人。',
    witnesses:[['shore','荧用钓线把落水的派蒙拉上岸。两个月后，她们决定先去风的国度打听荧的哥哥。']]}
}

const regions = [
  ['Mondstadt','龙灾影响商路和城防。安柏想核实哪条路通得过去，酒商只知道哪车酒还没回来，骑士团与愚人众对怎么处理特瓦林意见不同。温迪了解它曾经守护谁，也会在有人追问前好好唱完一首歌。'],
  ['Liyue','请仙典仪与送仙仪礼围绕同一场变故，也牵动完全不同的人。码头听到的是查货和封港，七星顾虑秩序，仙家关心契约，往生堂关心仪式能否照礼办完。钟离、凝光和达达利亚掌握不同片段。'],
  ['Inazuma','眼狩令和锁国令若仍生效，离岛商人先为通行证和价钱发愁，奉行所看手续，海祇岛看局势。问谁、怎样过关，会决定玩家接触到哪边的消息。旧命令结束之后，失去过神之眼的人仍各有际遇。'],
  ['Sumeru','巡林员要照顾来往雨林的人，教令院要维持学术秩序，大巴扎的人想把花神诞祭办起来。关于梦境、虚空和节日的异常，先用亲历者的细微差异露出端倪。'],
  ['Fontaine','欧庇克莱歌剧院既演出也审案。演员在意演出能否继续，工坊在意供货，渔民在意水线，调查者则要把传闻分成可以核验的证词与物证。预言的来历与审判的真相由实际调查逐步揭开。'],
  ['Natlan','归火圣夜巡礼把部族聚到一起，选手、亲友和负责备战的人各有要紧事。随本局时序，深渊带来的压力可体现为支援或撤离，古名经当地人实际看重的事逐步触及。'],
  ['Nod-Krai','货运、水路和月亮异象在港口有不同的传闻。执灯人、霜月之子和愚人众看待同一个异常的方式不同。可以从需要归港的人或一批延误的货谈起，遇到有根据的证据再揭露来历。'],
  ['Snezhnaya','愚人众内部与当地居民立场不同。边境通关、商货与来自外地的消息可带出矛盾，重大情报须有来源。未有可靠资料的地段从当地日常展开。']
]

export function roamingPressure(region) {
  return regions.find(([name])=>name===region)?.[1] || ''
}

export const roamingDirection = [
  '玩家以自己的身份来到提瓦特，姓名、性别、来历、能力、行动和目标由本人决定。荧、空、派蒙和其他原作角色是独立的人。人物可以用玩家亲口给出的名字或称呼，未知时称「你」。',
  '从玩家最新的行动接戏。分清提议、撤回、问路与实际行动。玩家可以求助、绕行、拒绝差事、改变主意或闲聊。只承接玩家亲自说过的动作。NPC 可以伸手示意、开价或提出交换，把交付、签字、付款和答应交易留到玩家明确同意后再演。玩家说物品仍拿在手上时，NPC 可以隔着柜台端详或口头估价。叙述从玩家实际行动造成的变化开始，留出下一步发挥的空间。',
  '在场人物有手上的工作、自己的目的和已知范围。玩家换个方法，现场就给出不同的证据、代价或反应。猜测保留来源，约定保留条件，结果由实际行动决定。离开的人去做自己的事，等到双方重逢或有可信消息时再交代变化。',
  '当地资料提供可发生的局势。先回应眼前的人和事，沿用本局已经确立的时间、关系和结果。玩家顺着一件东西、一句闲话或一个未兑现的约定追问时，再用当事人的见闻带出相关局势。玩家能绕开、介入、改写或晚些再遇见。留在当地休息或闲聊时，就让人物把眼前的事做完，给这场戏留一点安静。',
  '本轮附带的地点和人物资料够接戏时，直接输出演出。遇到会改变行动结果且资料确实缺失的问题，再按全名补查。',
  '七圣召唤可以从现场人物的兴致、玩笑或正经邀约里自然发生。在场且有立绘的角色亲口邀请玩家现在打一局、现场能摆桌也无待谈条件时，在正常对白后另起一行写〔邀约打牌：对手中文全名〕，等玩家决定。双方已经同意现在打时，演到洗牌前，另起一行写〔开桌：对手中文全名〕。若还在议价、只是问规则、玩家已拒绝或约的是改天，按现场继续演。玩家说不下注就按无赌注切磋。实际牌局由玩家操作，胜负和牌桌行动以结算为准。',
  '差事可以从玩家随口问价、注意到的物件或帮忙的提议长出来。人物可以议价、求证、请别人接手，或接受意料之外的解决办法。当场演出实际回报，例如收下工钱、得知能走的小路、借到工具，或换来对方一句可信的引荐。暂未兑现的承诺留到相关人物或物件再次出现。邀请同行可以当面谈条件，离队、分头行动或约在别处会合都可以；后续只让确实同行的人随场出入，以本局已经演出的约定为准。',
  '简单问答自然收尾。调查、交涉、出行或重要转折，把玩家已经决定的事演出有变化的一段。写出能分辨的现场细节、人物带着各自动机作出的反应，以及行动造成的后果。遇到值得展开的地方，让对话和动作继续一会儿，直到玩家确实需要作新决定。篇幅跟着这一幕的内容走。',
  '观察要交付玩家从当前站位真的能分辨的东西，例如声响的方向和间隔、物件的位置或现场人物认得的记号。玩家只说「看过去」时，仍留在原地，沿着视线写发现。拨枝、靠近、触碰和追赶等下一步等玩家开口。距离或遮挡让真相还看不清时，交代能确认的部分。角色可以主动指出细节、提出请求或自己行动。收在现场有了变化的一刻，把接下来的行动交给玩家。',
  '人物开口时用舞台气泡，单独写一行 @bubble:标识|人名|表情|[台词]。动作另起一段。照抄本轮名单中的标识和人名，表情取名单中的一个。没有素材的路人用稳定的拼音标识和空表情，如 @bubble:zhanggan|掌柜||[账簿在柜台下面。]。正文用自然叙述。',
  '从玩家这一轮最后实际停下来交谈或行动的地方开场。首段把这个地标的完整名字自然写进动作或物件，例如「望舒客栈的柜台上摊着账簿」。写完正事再带一笔途中或远处风景。实际抵达或离开又返回时，在首段前另起一行写〔抵达：图鉴中的完整地点名〕，照抄地名。计划要去、经过、隔窗看见或从别人嘴里听来的地方都留在叙述中。'
].join('\n')

export function roamingDuelReceipt(duel, place) {
  const outcome = {won:'玩家赢下切磋。',lost:'对手赢下切磋。',fled:'玩家中途收牌，未分胜负。'}[duel.outcome]
  const round = Number.isInteger(duel.round) ? `收尾在第${duel.round}回合。` : ''
  const hit = duel.finalHit
  const element = hit?.element==='无' ? '' : hit?.element || ''
  const reaction = hit?.reaction ? `（${hit.reaction}）` : ''
  const lastMove = hit ? `${hit.amount}点${element}伤害${reaction}使角色牌「${hit.target}」退场。${hit.source ? `最后一击记录为「${hit.source}」。` : ''}` : ''
  return `刚结束的七圣召唤。${place}，对手是${duel.label}。${outcome}${round}${lastMove}`+
    '双方各用一张出战角色牌。回答打法时，只引用这里列出的牌桌事实或玩家说过的动作。其他部分聊当时的感受或下回想试的打法。接住玩家现在的话，只有谈妥的条件才兑现。'
}

export const roamingArrivalLine = /^[\t ]*〔抵达[：:][\t ]*([^\r\n〕]{1,40})〕[\t ]*\r?$/gmu
export const roamingDuelLine = /^[\t ]*〔(开桌|邀约打牌)[：:][\t ]*([^\r\n〕]{1,40})〕[\t ]*\r?$/gmu
export const roamingCommissionLine = /^[\t ]*〔协会委托[：:][\t ]*([^\r\n〕]{1,40})〕[\t ]*\r?$/gmu
const regionPrefix = /^(?:蒙德|璃月|稻妻|须弥|枫丹|纳塔|挪德卡莱|至冬)\s*[·・›：:]\s*/u

export function asksForCommission(input) {
  return /委托|接活|有(?:什么|没有)?(?:活|差事|任务)|有事要帮忙/u.test(input || '')
}

export function roamingCommissionOffer(text, offer) {
  if (!offer || typeof text!=='string') return null
  const marks = [...text.matchAll(roamingCommissionLine)]
  const dialogue = text.split(/\r?\n/u).filter(line=>/^\s*@bubble:[^|\n]+\|凯瑟琳\|/u.test(line))
  return marks.length===1 && marks[0][1].trim()===offer.label &&
    dialogue.some(line=>line.includes(offer.label)) ? offer : null
}

export const roamingCommissionProgressLine = /^[ \t]*〔委托(?:见闻[：:]([^〕\r\n]{1,100})|交付)〕[ \t]*$/gmu

export function commissionProgress(input, text, onSite) {
  if (typeof input!=='string' || typeof text!=='string') return null
  const clauses = input.split(/[，,。！？!?；;\n]/u).map(part=>part.trim()).filter(Boolean)
  const affirmative = clauses.filter(part=>!/(?:如果|假如|要是|要不要|打算|以后|下次|改天|暂时不|先不|不想|不用|没有|别去|没去|还没)/u.test(part))
  if (!affirmative.length || /[?？]/u.test(input)) return null
  const marks = [...text.matchAll(roamingCommissionProgressLine)]
  if (marks.length!==1) return null
  const words = marks[0][1]?.trim()
  if (words) {
    if (!onSite || !affirmative.some(part=>/(?:问|打听|查|核对|沿|绕|跟踪|记录|测量|试|观察|听|看|确认|拜访|探|勘|帮|请|找)/u.test(part))) return null
    const body = text.replace(roamingCommissionProgressLine,'')
    return body.includes(words) ? {type:'inspect-commission',id:'field',words} : null
  }
  return affirmative.some(part=>/^(?:我(?:们)?(?:把|将|来|要|这就|就|正式)?|现在|回来|来|回去|回协会)?[^。]{0,14}(?:交付|提交|交上|交给|交回|递给|上交|汇报|回报|交差|复命|报上|结算)(?:.{0,38})$/u.test(part) &&
    !/(?:别|不|没|能否|可否|可以吗|能不能|怎么|如何|想知道)/u.test(part)) ? {type:'report-commission'} : null
}

export function declinesCommission(input) {
  return /(?:不接(?:这|了|单|委托|任务|份|活|吧|[。！!]|$)|拒绝(?:这|它|委托|任务|[。！!]|$)|(?:还是|决定|我就)?放回(?:这份)?委托|取消(?:这份|当前)?委托)/u.test(input || '')
}

export function acceptsCommission(input, offer, allowBare = true) {
  if (!offer || typeof input!=='string') return false
  const words = input.trim().replace(/[。！!]+$/u,'')
  if (/[?？]|不接|撤回|取消|如果|要是/u.test(words)) return false
  const [answer] = words.split(/[。！？；;\n]|[，,]?但(?:是)?/u,1)
  if (/^(?:好[的啊呀]?|行|可以|没问题|成交)$/u.test(answer)) return allowBare && answer===words
  const match = answer.match(/^(?:好[的啊呀]?|行|可以|没问题)?[，,\s]*(?:我(?:们)?(?:愿意|来|就|要)?|那就|就)?\s*(?:接下|接了|接|答应|接受)\s*(.*)$/u)
  if (!match) return false
  const object = match[1].split(/[，,]/u,1)[0]
  return !object || object.includes(offer.label) || /^(?:这(?:个|份|单)?(?:委托|任务|差事|活)?|委托|它|吧)$/u.test(object)
}

export function roamingSpeakers(text) {
  if (typeof text!=='string') return []
  return [...new Set([...text.matchAll(/^\s*@bubble:[^|\r\n]+\|([^|\r\n]+)\|/gmu)].map(match=>match[1]))]
}

export function roamingArrival(text, findPlace) {
  if (typeof text!=='string') return undefined
  let place
  for (const [,name] of text.matchAll(roamingArrivalLine)) {
    const label = name.trim()
    const local = label.replace(regionPrefix,'')
    place = findPlace(label) || (local!==label && findPlace(local)) || place
  }
  return place
}

export function roamingArrivalFromOpening(text, input, locations, findPlace) {
  if (!text || !input) return undefined
  const opening = text.trimStart().split(/\r?\n/u, 1)[0]
  const names = locations.filter(name=>input.includes(name)).sort((a,b)=>b.length-a.length)
  for (const name of names) {
    if (!opening.startsWith(name + '的') && !opening.startsWith(name + '里') && !opening.startsWith(name + '内')) continue
    const before = input.slice(0,input.lastIndexOf(name)).split(/[，。！？；\n]/u).at(-1)
    if (/(?:不|别|未|没|想|打算|要是|如果)/u.test(before)) continue
    if (/(?:去|到|回|进|前往|赶往|抵达)(?:了|璃月|蒙德|稻妻|须弥|枫丹|纳塔|挪德卡莱|至冬)?$/u.test(before)) return findPlace(name)
  }
}

export function roamingDuelOffer(text) {
  if (typeof text!=='string') return undefined
  const offers = [...text.matchAll(roamingDuelLine)]
  if (offers.length!==1) return undefined
  const [,kind,speaker] = offers[0]
  const label = speaker.trim()
  if (text.split(/\r?\n/u).some(line=>line.trimStart().startsWith('@bubble:') && line.split('|')[1]===label))
    return {label,invitation:kind==='邀约打牌'}
}
