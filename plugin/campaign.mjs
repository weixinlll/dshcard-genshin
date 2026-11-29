import {acts} from './campaign-acts.mjs'
import {stormTestimony} from './mondstadt.mjs'
import {sumeruCallbacks} from './sumeru.mjs'

export const campaignTitle = '循迹提瓦特'

const chapters = [
  ['mondstadt','序章 · 蒙德',[
    ['shore','潮线上的鞋印','map14-mondstadt-falcon-coast','派蒙','晨潮把旅行者留下的鞋印冲掉了一半。派蒙蹲在礁上拧斗篷，另一边有个渔人正费力把断掉的浮标拖上岸。','若玩家是旅行者，他此时只知道自己和血亲在离开提瓦特时失散。派蒙知道蒙德的方向。若玩家是当地向导，晨潮边遇见的是旅行者与派蒙两人。','先帮渔人拉起浮标','带派蒙从山脊辨方向','渔人把绕开塌坡的旧路画在木片上。','派蒙从山脊认出蒙德的风车，也看见城门外挤着没能进城的车队。'],
    ['storm','风压住了钟声','expansion-windrise','安柏','城外的驮兽听见龙鸣就往篱笆上撞。安柏取下最后一捆信号带，问你该把它交给守桥人还是滞留的商队。','龙灾发生后，骑士团要同时照看城防与乡野。安柏知道道路和避难点。特瓦林、温迪和深渊的来龙去脉此时只在相关人物的认知里。','沿桥系出撤离路线','引商队在背风处等候','守桥人用红布把后来的行人分流到安全路段。','车夫腾出空车，接走了腿脚不便的几位村民。'],
    ['dragon','留一道城门','starter-knights-of-favonius-headquarters','琴','骑士团总部要换掉龙灾期间的封路告示。琴翻出一张只有一半看得清的伤患名单，问谁能把没来得及登记的人找回来。','特瓦林获救，蒙德解除龙灾。灾后仍要恢复通行与核实名单。有关风神身份、神之心的私下事件，只能由实际知情者在合适时机透露。','逐户核对伤患','在城门留一处补报窗口','一户误以为家人失踪的人等来了消息。','补报窗口后来也收下了第一份从璃月来的平安信。']
  ]],
  ['liyue','第一章 · 璃月',[
    ['rite','礼成以前','guild-liyue-harbor','派蒙','请仙典仪后的盘查让送货队伍堵在码头。一个学徒攥着要送去玉京台的礼单，担心师傅以为他趁乱跑了。','请仙典仪上岩王帝君出事，七星调查。公众只能看到封锁和传闻。与仙家联络、筹备送仙典仪属于各自的人物线。','陪学徒找到收件人','先帮码头分开客货两队','礼单由收件人当面签收，学徒保住了这趟差事。','船工替学徒递出消息，还让搁在栈桥上的药材先过。'],
    ['farewell','一盏没有点的灯','starter-wangshu-inn','钟离','客栈掌柜摆了一盏没有点燃的灯。点上便是送别，留着也能等归人。钟离替她换了根灯芯，请你先听听她的意思。','璃月开始筹备送仙典仪，市民对仙逝各有解释。钟离知道仪礼和契约内幕，只有他愿说且适合此刻的内容才能出现。','替掌柜请来同乡','陪掌柜把灯移到渡口','同乡陪掌柜坐完这一晚，说起帝君曾替商路立下的规矩。','渡口多了一盏替夜航船指路的灯。'],
    ['harbor','潮退以后的账','guild-liyue-harbor','凝光','水退后送来两摞单据。小商贩要先领木料修摊，受损的码头也在等同一批木板。凝光要你先查哪笔拖一夜会断人生计。','奥赛尔之危已平。群玉阁牺牲与人、仙共同护城是时序锚点。普通市民不因参与重建而自动得知岩神的安排。演出发生在港口指挥处。','先补摆摊所需的木料','先修让物资入港的栈桥','早市照常开了，摊主替重建队留出热饭。','修桥队腾出一条货道，第二天木料终于能整车卸下。'],
    ['abyss','空车回到地面','wild-liyue-stone-gate','派蒙','井下带出来的矿车是空的。等消息的人问你，能不能把那枚没有主人名字的扣子留给他们认一认。','深渊教团与坎瑞亚线索经「我们终将重逢」等事件逐步展开。深渊血亲的立场不能凭转述下定论。此处只演周边人员辨认物件，玩家可以保留疑问。','把扣子交给等候的人辨认','把物件来处和发现时间登记','家属认出制式，愿意帮你问问换班的人。','收存记录保留了来源，没有把未经核实的推测写入日志。']
  ]],
  ['inazuma','第二章 · 稻妻',[
    ['ritou','补一枚印','expansion-ritou','托马','离岛窗口快打烊了。夹在两页货单间的夹条是小贩的出入申请，盐包已经在潮气里结成硬块。','锁国与眼狩令仍在施行。托马了解离岛运作和社奉行人情。玩家的身份决定是否需要通行担保。','陪小贩重走窗口','先找商会担保货物','窗口补盖了印，小贩答应替下一位外乡人留份办事顺序。','商会拿出干仓，小贩得以次日补齐文书。'],
    ['visions','门楣上的空钩','guild-inazuma-city','神里绫华','茶水刚摆好，席间有人把神之眼原来挂的钩子卸了下来。绫华问，若那人愿意开口，能否留给他自己决定讲多少。','眼狩令剥夺愿望的后果，须通过亲历者呈现。绫华知道社奉行能怎样照看他们。抵抗军与幕府冲突尚未结束。','先问当事人眼下缺什么','帮他把记得的一件事写下来','当事人想保住铺面的钥匙，约好次日一起开门。','写下来的那件小事成了他后来认出旧友的凭据。'],
    ['watatsumi','第三只药碗','starter-sangonomiya-shrine','珊瑚宫心海','珊瑚宫的药炉前多了一只没有名字的碗。心海刚把新药方收起来，送药的人又说前线回来的担架比报上来的多。','抵抗军与幕府交战，异常力量带来透支。邪眼来源仅可由亲见或核实的材料逐步揭示，先处理眼前伤员。','先按实际伤势重新分药','留人核对缺掉的伤员记录','军医改了配药顺序，没报上名字的人也领到了药。','核对出的差异促使营地清查未经正式配给的物品。'],
    ['eternity','归还那枚钩子','starter-grand-narukami-shrine','八重神子','神社收到一封没有写收件人的回信。神子把笔放回桌上，请你想想，旧令撤回以后第一句该由谁说。','旅行者介入后，影面对「永恒」与众人愿望的冲突，眼狩令废止。关系的修复、伤害赔补和对外通行各有时序。','请当事人自己取回旧物','留下匿名的复查办法','当事人决定换个地方挂回旧物，给自己留出新的位置。','神社为不愿公开姓名的人留出复查时间。']
  ]],
  ['sumeru','第三章 · 须弥',[]],
  ['fontaine','第四章 · 枫丹',[
    ['court','座号被水打湿了','starter-opera-epiclese','娜维娅','歌剧院的侧门收了两张座号相同的票。娜维娅把两位来客隔开，请你在他们互相指责以前先问清谁发的票。','枫丹审判与演出共享舞台。少女连环失踪案及原始胎海的关联逐步显露。不要先验归罪。','先核对出票与入场记录','先分别听两人的说法','记录显示同座票来自不同窗口，案子有了可核查的第一步。','两名来客都说出了同一个中间人，娜维娅安排分开复核。'],
    ['fortress','一份没来取的饭','starter-fortress-of-meropide','莱欧斯利','梅洛彼得堡的配餐口留下一份饭，领取时间却往后改了两次。莱欧斯利让你把常例留在心里，先看看交接记录。','旅行者在梅洛彼得堡寻找达达利亚的线索。公爵掌握堡内秩序与有限的异常信息，外界不会自动获知。','从配餐表核对换班','问他是否允许你访问目击者','换班时间和配餐时间咬合不上，留下了一段可调查的空当。','知情者同意见面，条件是问话时别围着餐口。'],
    ['poisson','把椅子搬到高处','starter-poisson','娜维娅','白淞镇刚拉起警戒带。娜维娅站在泥里，手里还攥着那张没来得及往下读的住户表。','水灾使白淞镇付出代价。娜维娅会承担救援，也有属于她自己的悲伤。预言的真相和芙宁娜面对的秘密须等相应节点。','陪娜维娅继续查幸存者','先把等消息的人带到高处','救援表补上了现场口述，娜维娅终于可以停下来喘一口气。','等候的人从高处递来干衣和灯，给搜救队空出通道。'],
    ['prophecy','无人领走的戏服','starter-opera-epiclese','芙宁娜','歌剧院后台剩一件戏服，剧务问这回还要不要替她熨平。芙宁娜手伸到一半，停下来，先问你要不要等剧务出去再说。','预言危机已过。芙宁娜履行了长年的承诺，芙卡洛斯的安排与那维莱特恢复权能属于特定人物知情范围。此时可以写脱离职责之后的生活。','依她意愿等房间安静','帮她把戏服退回剧务','她等门合上才说，想自己挑一次下回站在哪里。','戏服回到道具间。下一张演出单上留了一个可以拒绝的位置。']
  ]],
  ['natlan','第五章 · 纳塔',[
    ['pilgrimage','划在护具内侧的字','starter-stadium-of-the-sacred-flame','卡齐娜','报名牌换了新颜色。卡齐娜怕摘手套时把名字蹭掉，正在找一条能把护腕系牢的带子。','归火圣夜巡礼、古名与还魂诗是当前纳塔背景。卡齐娜有自己的参赛目标。深渊战事如何升级，只从这一时点的征兆写起。','借她一段新的绑带','陪她找回自己原来的带子','她把带子的结重新系过一遍，主动去递报名牌。','旧带子仍有些磨手，她改了戴法，带着它上场。'],
    ['return','两处都在报平安','starter-people-of-the-springs','玛拉妮','玛拉妮一边清点返回的人，一边把过时的平安条从绳上解下来。有人拿着不同时间写的两份消息，急得不知该信哪份。','纳塔的还魂机制与夜神之国相关。救援计划须等待队员归来或接到确切消息。亲友往往比指挥层多一个应当得到回音的理由。','核对每份消息写下的时刻','请玛拉妮陪家属当面等候','登记处标出最晚一次目击，把误传纠正到下一班信使。','当事人等到了第一手消息，得以决定是否继续留在码头。'],
    ['war','最后两只信号筒','starter-stadium-of-the-sacred-flame','玛薇卡','从竞技场往外望，远处两道信号先后熄了。玛薇卡接过地图，把手留在还能联系上的那处营地。','深渊全面进攻时，救援有限、人命与战况并重。后方角色不具全局视野。玩家可改变本地救援的走向，官方战争节点按既定先后抵达。','先开通撤离通道','先把失联坐标传给前线','撤离一侧恢复通行，有人连抬担架走了三趟。','指挥处找到具体失联坐标，前线得以重查被漏掉的小队。'],
    ['ode','名字写在帐篷外','starter-stadium-of-the-sacred-flame','玛薇卡','战后的点名表被雨打湿，外面还等着送补给的人。玛薇卡在新纸上写完第一个名字，把笔递给了下一位。','纳塔抵抗深渊的主线已进入战后。队员的归来、牺牲与古名的纪念由各自亲历者说起。远方新的异状此时只以信使带来的消息出现。','按亲友确认的名字补登','把缺席者留给下一轮核对','补登时家属也写下一句自己愿意公开的话。','未确认的栏依旧空着，回城的信使带上了下一轮联系方式。']
  ]],
  ['moon','空月之歌 · 挪德卡莱',[
    ['nasha','灯号不在雪里','starter-nasha-town','伊涅芙','渡口的信号牌结了冰。伊涅芙报出灯亮的时刻，两名负责接船的人却各记得一个不同方向。','挪德卡莱是至冬的边地，群体和势力各有传统与利益。初到此地先写那夏镇、当地行路规则和当前能直接观察的月亮异状。','跟一队接船人重走灯线','请两人交换记录','扣掉结冰后的反光，接船人认出了下一处安全泊位。','两张记录合起来暴露了最初被漏记的一次信号。'],
    ['frostmoon','仪式后才归还','starter-frostmoon-enclave','菈乌玛','祭桌边搁着一件用布包起来的东西。菈乌玛正在把风吹歪的灯重新摆正，外面有人催她立刻解释包裹的来处。','霜月之子与当地的月亮传统是当前信息。菈乌玛可说明仪式和自己所见。跨阵营的目的与哥伦比娅相关真相须经后来接触方可揭示。','替她留出完成仪式的时间','先向来客核对包裹来源','仪式结束后菈乌玛亲自收起布包，愿意在安静处讲自己知道的部分。','来客交代了转手经过，包裹有了能复核的来源。'],
    ['wildhunt','巡夜名单有折痕','starter-final-night-cemetery','菲林斯','菲林斯把折了四道的名单摊在石上。巡夜人要绕出去找少报的一组，偏偏雾里刚亮起一盏不合约定的灯。','执灯人与挪德卡莱的威胁相关。只写这个巡段能证实的失联和行动。其他阵营或月亮异状的解释需要保留争议。','按约定灯号标回撤点','先从近处找到末位巡夜人','回撤点有了能在雾中辨识的记号。','末位巡夜人交回一份完整的换岗时间。'],
    ['moonend','最后一班离港船','starter-nasha-town','派蒙','码头管事从登记牌上揭下最后一张湿纸。来自各方的人各留了一句嘱咐，带去至冬内地的那份只能装进一个信封。','挪德卡莱「空月之歌」主线至第十幕，是进入至冬正篇之前的编年锚点。此场写航线恢复后的原创交接，不补写未经核实的官方结局。','带各方都同意公开的说明','分开送交各自署名的短函','几方同意在同一份说明里保留尚无一致结论的问题。','信使分别保管各封信，让收件人清楚每句话出自何方。']
  ]],
  ['snezhnaya','第七章 · 至冬',[
    ['everwinter','列车开动以前','map14-snezhnaya-zapolyarny-palace','派蒙','检票台上有两张印坏的车票。等着上车的旅客要换票，守站人却还在核对从静寂地带送来的开通电报。','至冬第一幕 Everwinter Without Mercy。Gunfire in the Silent Lands 后可抵达更广的铁路地区。眼下按照消息逐段开通来写；没有见闻的人只知道车站告示。','去确认线路何时能走','先帮滞留的旅客安排暖屋','核实过的铁路回信送到站口，旅客得以按实际情况改签。','暖屋收下了滞留的旅客，站务多出时间核对电报。'],
    ['delegates','七把椅子','map14-snezhnaya-zapolyarny-palace','联络员','七国各有一份递到会场的急讯。几位代表还没到，联络员要你把救援的消息单独挑出，免得掺进尚未表决的提案。','圣土现象扩散，七国代表在至冬会合。危机是共同的，立场与地方负担仍有分歧。只写当前信件能证实的状况。','先整理等待答复的救援请求','把各国简报分别送到代表手里','紧急求援先于争议进入了会议记录，收到了一份联络表。','代表开始交换各自手里能公开的观测时间。'],
    ['rekviem','两个人的回报不一样','map14-snezhnaya-zapolyarny-palace','前线信使','两个前线信使先后回到窗下。一个坚持旧路已经断了，另一个一直在手心里捏着一块来自旧路的路标。','第四幕 A Rekviem for the Underworld 已在前线发生，相关冲突只从知情者与核实报告追溯。罗诺瓦与前线有关，避免自行补写未确认的战果。','比对二人的出发时间','请他们分开画实际走过的路','时间差解释了两份报告，指挥处更新了临时通行线。','两张路线并起来，找到了还能联系上下一处哨点的路。'],
    ['ruin','线路仍有回声','map14-snezhnaya-zapolyarny-palace','值守员','电话铃响时同一张桌上还有待回的私人短函。值守员把刚熄下去的线路重接上，问你能否帮她分辨哪件事非得现在送达。','第七章第五幕 Hour of Ruin。世界的「重置」后来暂缓。当前只演地方调度与经历，暂缓及天理提案留到抵达后段知情渠道。','优先接通失联线','先安排一趟可靠的送信车','电话短暂接通，报出了能受理下一轮求援的坐标。','送信车带走待送的急信，也捎回了站外确切的通行情况。'],
    ['yesterday','留给明天的副本','starter-nasha-town','派蒙','从至冬转来的封缄已经裂开。派蒙看完只把最后一张纸放在桌上。那是前线正在等的回报，背面还有一行私人留言。','第七章第六幕 A Yesterday Sent From Beyond。7.2 后续官方短篇确认重置暂缓、提案受到拒绝，挪德卡莱等多条战线仍在抵抗。演绎前线人员与普通人如何应对；此处收束漫游手记。','留下能彼此核实的公开副本','把各自的原件还给收件人','公开副本只留下可核实的来信时间和求援去向。','收件人各自留存原件，未完成的联系由愿意署名的人接手。']
  ]]
]

const scenes = chapters.flatMap(([chapter,label,entries]) =>
  acts[chapter].map(([id,actLabel,shot,speaker,line,newScene],index,rows) => {
    const legacy = entries.find(entry=>entry[0]===id)
    const [,title,place, ,text,lore,first,second,firstFact,secondFact] = legacy || []
    const options = newScene?.choices || (legacy && !newScene?.advanceLabel ? [{id:'a',label:first,fact:firstFact},{id:'b',label:second,fact:secondFact}] : [])
    const actTitle = rows[index-1]?.[1] === actLabel ? null : label+' · '+actLabel
    return {...(newScene || {title,place,text,lore}),id,chapter,label,actLabel,actTitle,shot,speaker,line,options}
  }))
export const campaignStarts = chapters.map(([id,label])=>({id,label,scene:acts[id][0][0]}))
const roles = {Lumine:'荧',Aether:'空',guide:'你自己'}
const openings = campaignStarts.map(({id,label,scene})=>{
  const {title,place,shot} = scenes.find(item=>item.id===scene)
  return {id,label,title,place,shot}
})

export function startCampaign(role, chapter) {
  const start = campaignStarts.find(item=>item.id===chapter)
  if (!Object.hasOwn(roles,role) || !start) return null
  return {role,start:start.scene,next:start.scene,entries:[],paused:false}
}
export function campaignDestination(book) {
  const scene = scenes.find(item=>item.id===book?.next)
  return scene?.worldPlace || scene?.place
}
const callbacks = {
  ...sumeruCallbacks,
  'liyue-harbor-arrival': {dragon:{
    a:'龙灾后的伤患名单先你一步到了璃月。来接货的人递来签收回条，托你回信说，商队里需要歇脚的人已经有人照应。',
    b:'一名船工认得蒙德补报窗口回条上的印。你递过安柏标好的路图，他收好，顺手给你指出了上玉京台的石阶。'
  }},
  eternity: {visions:{
    a:'那家铺面已经照常开门。掌柜托人送来备用钥匙，想亲自来取曾挂在门楣上的旧物。',
    b:'当事人在来信背面抄了一遍你们记下的旧事。神社的人凭这一页把来信还给了他。'
  },'inazuma-empty-hooks':{
    keepsake:'先前的旧物还在当事人手里。神社请人送话，问他是否愿意自己带来，让旧物的主人说清那段经历。',
    privacy:'当事人把你扶过的路牌又紧了紧。来神社的人问起他的旧事时，他这次自己决定了要说多少。'
  }},
  ode: {war:{
    a:'从撤离道出去的人回来送补给，那个连抬三趟担架的人也在门外等着认名字。',
    b:'前线补查了你转交的坐标。最后回来的小队带回一块点名牌，上面还系着原来的信号绳。'
  }},
  delegates: {moonend:{
    a:'离港前各方共同签过的说明夹在挪德卡莱简报里。联络员用它核对了愿意公开的几条求援。',
    b:'挪德卡莱的几封署名信分别放在对应的简报上。代表能直接追问写信人，不必猜是谁的见闻。'
  }},
  yesterday: {delegates:{
    a:'派蒙认出了会场交给你们的联络表。前线回报写着，其中两个点已经接上了救援。',
    b:'各国代表换过的观测时间随信寄来了。派蒙照着时间划去几条重复回报，留下真正待查的那几条。'
  }}
}

function transitionFact(title, advances) {
  return advances ? '从「'+title+'」继续行程。' : '离开了「'+title+'」的现场。'
}

function hasPlayableFact(entry) {
  return entry.choice!=='free' || ![true,false].some(advances=>entry.fact===transitionFact(entry.title,advances))
}

function recalledEntries(book) {
  if (book.role!=='guide') return book.entries
  const rewrite = book.entries.findLastIndex(entry=>entry.id==='sumeru-irminsul' || entry.id==='tree')
  return book.entries.slice(rewrite+1)
}

function sceneCallback(scene, entries) {
  const callback = entries.findLast(entry=>callbacks[scene.id]?.[entry.id] && hasPlayableFact(entry))
  return callback && (callback.choice==='free' ? '翻到先前在「'+callback.title+'」留下的记录。'+callback.fact
    : callbacks[scene.id][callback.id][callback.choice])
}

function sceneText(scene, entries) {
  return [sceneCallback(scene,entries),scene.text].filter(Boolean).join('\n\n')
}

export function campaignNotes(book, record) {
  return book?.next && record?.id === book.next && Array.isArray(record.facts) ? record.facts : []
}

function optionsFor(scene, book) {
  return scene.options.filter(option=>!option.travelerOnly || book.role!=='guide')
}

export function campaignActions(book) {
  const scene = scenes.find(item=>item.id===book?.next)
  if (!scene || book.paused) return []
  const trial = scene.trial && book.trial?.outcome!=='won' ? scene.trial : null
  return [...optionsFor(scene,book),
    ...(trial ? [{id:'trial',label:trial.inviteLabel || '回应邀约，参加'+trial.title}] : []),
    ...(trial?.bypass ? [{id:'free',label:scene.advanceLabel}] : [])]
}

const inputRoutes = {
  scout:{free:/^(?:我(?:们)?|请(?:安柏|你))?(?:先|就|还是|想|带我(?:们)?){0,2}(?:从.{1,12})?绕(?:营|路|过营地|开营地)/u},
  attack:{
    air:/^(?:我(?:们)?)?(?:先|马上|这就)?(?:展开|打开|张开)风之翼/u,
    shelter:/^(?:我(?:们)?)?(?:先|马上|这就)?(?:沿着?(?:石墙|墙根|石阶)\s*)?(?:疏散(?:居民|人群)$|(?:护送|带|把)(?:居民|孩子(?:们)?|人群).{0,16}(?:下石阶|到背风处|到教堂|进教堂|离开广场))/u,
    watch:/^(?:我(?:们)?)?(?:先|就)?(?:留在地面|留在广场|原地)(?:看|观察|留意)(?:风势|龙影|龙的动向)/u
  },
  'attack-air':{
    strike:/^(?:我)?(?:先|就|这就)?(?:借风|顺着(?:这股)?风)(?:追上去|追上(?:风魔龙|它)|追向风魔龙)/u,
    retreat:/^(?:我)?(?:先|就|这就)?(?:拉开距离|找地方落地|借风落地)$/u
  }
}

export function campaignInputActions(book) {
  const patterns = inputRoutes[book?.next]
  if (!patterns) return []
  return campaignActions(book).flatMap(({id})=>patterns[id] ? [{id,pattern:patterns[id]}] : [])
}

function advanceLabel(scene, book) {
  return (book.trial?.outcome==='won' && scene.trial?.wonAdvanceLabel) || scene.advanceLabel
}

function defaultAdvance(scene) {
  return scene.advanceNext || (scene.id==='attack-shelter' ? 'landing' : scenes[scenes.indexOf(scene)+1]?.id) || null
}

function spokenLine(scene, book) {
  if (book.role==='guide' && scene.guideLine) return scene.guideLine
  if (scene.id==='wings') {
    const check = book.entries.findLast(entry=>entry.id==='scout')
    if (check && book.role==='guide') return check.trialOutcome==='won'
      ? '刚才清营多亏你。旅行者，这副风之翼送给你。我来示范扣环，你们从两侧帮我看看。'
      : '绕来的路我会在换班时说一声。旅行者，这副风之翼先借给你，我来指个落点。'
    if (check?.trialOutcome==='won') return '刚才清营多亏你。这副风之翼送给你。来，我先给你指个落点。'
    if (check) return '绕来的路我会在换班时说一声。这副风之翼先借给你，我来指个落点。'
  }
  return stormTestimony(scene.id, book.entries, book.role) || scene.line
}

export function campaignTrial(book) {
  const scene = scenes.find(item=>item.id===book?.next)
  return scene?.trial && {...scene.trial,id:scene.id,speaker:scene.speaker}
}

export function campaignView(book, record, placeName, cardName) {
  const scene = book?.next && scenes.find(item=>item.id===book.next)
  const prior = book && recalledEntries(book).at(-1)
  const priorText = prior && hasPlayableFact(prior) ? prior.fact+'\n\n' : ''
  const notes = campaignNotes(book, record)
  const trial = campaignTrial(book)
  const outcome = book?.trial?.id === scene?.id ? book?.trial?.outcome : undefined
  const next = scene && !scene.routeRequired && scenes.find(item=>item.id===defaultAdvance(scene))
  return {
    starts:openings,
    roles,
    role:book && roles[book.role], paused:book?.paused,
    stageTurn:book?.stageTurn,
    finished:!!book && !scene,
    entries:book?.entries || [],
    scene:scene && {id:scene.id,label:scene.label,actLabel:scene.actLabel,actTitle:scene.actTitle,
      actOpening:!book.entries.length || book.entries.at(-1).act!==scene.actLabel,
      title:scene.title,place:scene.place,location:scene.stageLocation || placeName?.(scene.place),speaker:scene.speaker,shot:scene.shot,line:spokenLine(scene,book),openingBeats:scene.openingBeats,
      text:notes.length ? notes.join('\n\n') : priorText+sceneText(scene,recalledEntries(book)),
      callback:sceneCallback(scene,recalledEntries(book)),
      hasNotes:notes.length > 0, cast:scene.cast, advanceLabel:advanceLabel(scene,book), routeRequired:scene.routeRequired, nextPlace:next?.place,
      trial:trial && {title:trial.title,inviteLabel:trial.inviteLabel,reward:cardName?.(trial.reward),outcome,line:outcome && trial[outcome]},
      options:optionsFor(scene,book).map(({id,label})=>({id,label})),
      suggestedAction:record?.id===scene.id && campaignActions(book).find(item=>item.id===record.action)?.id}
  }
}
export function advanceCampaign(book, id, choice, record, note) {
  if (!book || book.paused || book.next!==id) return null
  const index = scenes.findIndex(scene=>scene.id===id)
  const scene = scenes[index]
  if (!scene) return null
  const option = optionsFor(scene, book).find(item=>item.id===choice)
  if (scene.routeRequired && !option) return null
  const notes = campaignNotes(book, record)
  const manual = typeof note==='string' ? note.trim() : ''
  if (note!==undefined && (choice!=='free' || !manual || manual.length>100)) return null
  const trial = campaignTrial(book)
  const trialFact = trial && (book.trial?.outcome === 'won'
    ? trial.won : trial.bypass || '你保留「'+scene.title+'」亲见的线索，跟进下一段行程。')
  if (choice!=='free' && !option) return null
  const fact = [manual || notes.join(' '),option?.fact,trialFact].filter(Boolean).join(' ') || transitionFact(scene.title,scene.advanceLabel)
  const next = option?.next || (choice==='free' ? defaultAdvance(scene) : scenes[index+1]?.id) || null
  return {...book,trial:undefined,stageSpans:undefined,next,
    entries:[...book.entries,{id,chapter:scene.label,act:scene.actLabel,title:scene.title,choice,fact,trialOutcome:book.trial?.outcome}]}
}
export function campaignPrompt(book, placeName, record) {
  const scene = !book?.paused && scenes.find(item=>item.id===book?.next)
  if (!scene) return ''
  const prior = recalledEntries(book).filter(hasPlayableFact).slice(-3).map(entry=>'· '+entry.fact).join('\n')
  const notes = campaignNotes(book, record)
  const actions = campaignActions(book)
  const trial = campaignTrial(book)
  return '【'+campaignTitle+' · '+scene.label+'／'+scene.actLabel+'／'+scene.title+'】\n'+
    '当前身份：'+roles[book.role]+'。'+(book.role==='guide'?'玩家以自己的姓名和来历参与，异乡旅行者是独立人物；血亲、元素经历或特殊记忆仅属于旅行者。':'玩家是这一段的旅行者，血亲与其互为线索，旅行者的选择与发言由玩家决定。')+
    '地点：'+(scene.stageLocation || placeName(scene.place))+'。当前行程以本幕地点为准。在场人物与已知事件按本幕发生的时间确定。'+
    (prior?'\n本局已经留下的足迹：\n'+prior:'')+
    '\n幕启：'+scene.shot+scene.speaker+'说：「'+spokenLine(scene,book)+'」'+
    (scene.openingBeats?.map(({speaker,text})=>speaker ? '\n'+speaker+'说：「'+text+'」' : '\n'+text).join('') || '')+
    '\n本幕场记：'+sceneText(scene,recalledEntries(book))+
    (scene.tension?'\n眼下的张力：'+scene.tension:'')+
    '\n导演参考：'+scene.lore+'\n场记里稍后发生的事要从行动和证据中逐步演出来。角色只说此刻知道的事，不提前概述整幕。'+
    (scene.cast ? '\n开场在场：'+scene.cast.join('、')+'。从演出停下的位置接戏；在场人物可按需要入场、退场或采取行动。下一场由玩家确认。' : '')+
    (actions.length ? '\n本场可实际执行的行动：'+actions.map(item=>item.label).join('、')+'。玩家接受邀约或动身换景时，先演出在场人物的回应。把游戏行动留给舞台确认，经历与奖励由实际结算决定。自由交谈、检查和准备可直接回应。' : '')+
    (trial ? '\n舞台支线「'+trial.title+'」'+(book.trial?.outcome ? '的实际结果：'+trial[book.trial.outcome] : '尚未开打。玩家可以在舞台进行演绎牌局，也可以观察、交涉或请同伴接手。由牌局结算战果。') : '')+
    (notes.length?'\n本场已经发生：'+notes.join(' ')+'。从对话进行到的位置继续。':'')+
    '\n接住玩家这一轮具体说了什么、做了什么。可以自由调查、等待、拒绝、另找知情人或离开；按现场距离、时间、角色权限和立场给出后果。玩家的发言、内心和下一步由本人决定。每轮选一个具体动作、线索或人物反应继续演，允许对方把话题接向符合其目标的新发展。用动作或场内对话留出接戏余地，不列选项菜单。'+
    '\n角色凭亲历和可追溯的消息判断，允许推断出错、意见不合或改变主意。NPC 有当前想办成的事，有理由时会自己发问、行动或离场。对事物的态度通过动作、距离、语气和选择体现。'+
    '\n玩家追问既往事实时，区分亲见、已记录的转述和眼下的推测。未知的方向、姓名和行动过程，通过追问或现场核验补齐。当地向导路线若存档未确定同行旅行者姓名，仅称旅行者。'+
    '\n关系按实际互动发展。对于年龄明确的成年角色，玩家主动把话题引向亲密关系时，按当事人自愿与已建立的信任推进。让亲近、犹豫、拒绝和撤回都能改变下一句和日后的相处。保留人物自己的措辞和节奏，利用眼神、停顿、触感、环境及事后交流体现关系变化。年龄不明及未成年角色只写非性关系。'+
    '\n本幕只确定正在发生的冲突，以及从哪里可以接进下一幕。场内调查、谈话与处理冲突的顺序由游玩决定。正文已经写出的经过与结果优先，原作脉络只补足玩家没改变、正文也没交代的背景。'+
    (scene.advanceLabel && !scene.routeRequired ? '如果人物确实走到「'+advanceLabel(scene,book)+'」这一步，可以让在场人用一句话或一个动作自然发出邀请，把是否动身留给玩家。' : '分歧由玩家的实际行动决定，等玩家确认后再开始下一幕。')
}
