// Only the current scene is sent to the narrator. The turn snapshot contains
// what this particular player actually did, including the two binding choices.
const lake = 'expansion-starfell-lake', tavern = 'starter-the-cat-s-tail'
const sanctuary = 'starter-sanctuary-of-surasthana', gate = 'wild-liyue-stone-gate'
const library = 'starter-house-of-daena'
const openings = {
  [lake]:'牌盒下压着一角打了七个孔的蓝纸。六个孔都穿着细线，最后一个空着。',
  [tavern]:'门垫被猫掀起来，下面滑出半张蓝纸。纸背写着「第七个座位」，正面却没有名字。',
  [sanctuary]:'花盆旁的压叶纸吸了水，显出一行旧字：「第七个座位，收到请回。」'
}
export const letterTitle = '第七封回执'
const chapters = ['空着的线孔','六个人的笔迹','石门留座','她想留下的那一页','最后一封回信']
const endings = {
  '张榜公册':['人人看得见的空格','石门的车行把第七格印到新票根上。每个人都知道可以多留一个座位，也都看得见哪趟车没留。'],
  '张榜私函':['撤下来的寻人纸','当初贴榜的地方换成了一张撤告。想知道来龙去脉的人只能去问禾禾，她终于有权决定讲多少。'],
  '叩门公册':['一本没有乘客名字的账','石门的见证人送来一叠无名存根。新账开始只记空座是否到了下一站，旅人的姓名由本人保管。'],
  '叩门私函':['只敲一次的门','回信从见证人手里递到禾禾手里。后来有人也想借这个座位，先学会了在门上轻轻敲一下，等里面的人自己开门。']
}
const postscripts = {
  '张榜公册':[gate,'石门的新票根','掌柜请禾禾来验新票。印刷学徒原本想盖掉第七格，等看完公册才把印章挪开。一辆晚车停下来，有个抱着布包的人坐上了那个位置。'],
  '张榜私函':[gate,'告示贴过的地方','茶摊旁只剩当初寻人纸的四个钉孔。一个跑堂孩子想往上贴下趟车的发车时辰，禾禾帮他扶住纸角。有人问起那封信，她笑了笑，说下次她愿意讲的时候再讲。'],
  '叩门公册':[gate,'没有名字的新账','岚娘从车篷里取出本薄账，扉页只有日期和发车地。你们翻到第一笔留座记录，在见证人那一栏看见车行的小印，旁边空着，纸面干净。'],
  '叩门私函':[lake,'给下一位旅人的座位','晚车将开，禾禾把压在座上的邮包抱回怀里。有人在车门上轻轻敲了一下。她先问那人冷不冷，然后侧过身，让出座位。']
}
const acts = {
  start: {n:0,goal:'问问那张七孔蓝纸的来历。', scene:'先让玩家处理眼前的相遇。他若追问蓝纸，才让学徒邮差禾禾出场：她想找回母亲槿姨当年那趟救急马车的第七张回执。她怕母亲会被当成虚报了一份车费。', events:{接信:'玩家实际接过回执并答应查访，记下他为何答应。'}},
  examine: {n:0,goal:'和禾禾摊开回执，找出能追查的那一角。', scene:'禾禾总用指尖挡住背面的铅笔字。等玩家检查纸孔、问她或用自己的办法辨认，才让他发现六枚回执都盖过猫尾酒馆的旧印，最后一格只压着半圈杯底。她可以交出纸，也可以自己带着走。',events:{辨印:'两人实际认出酒馆旧印，记下发现它的方法。'}},
  keeper: {n:1,place:tavern,goal:'到猫尾酒馆，找到替乘客签字的人。',scene:'酒馆门口的老车夫陶里认出杯底，却先问「那天车里装的是人，还是账？」他在吧台边放七只杯子，最后一只倒扣。给他一次被认真听完的机会，他才承认六个名字都是他代写的；乘客当时腾不出手。',events:{认笔:'正文里陶里已承认代签，留下他愿意作证的条件或顾虑。'}},
  search: {n:1,place:tavern,goal:'决定怎样寻找第七位乘客。',scene:'禾禾想把回执贴出去，陶里怕认领者被整条街认出来。他能给一封只许当面拆的介绍信。让玩家谈条件，也可以先去做别的事。公开张贴寻访启事，或约好私下叩门，都会改变石门等着他们的人。',events:{张榜:'玩家实际选择公开张贴寻访启事。',叩门:'玩家实际决定私下寻访，收下介绍信。'}},
  publicWitness: {n:2,place:gate,goal:'去石门看谁回应了寻访启事。',scene:'告示被人抄了三份。车行管账人带着副账等在茶摊，想给每份车费找一个签名；另一个赶路人远远看见围观者，又把手里的旧票藏回袖里。副账第七行只写着「留座」。',events:{查副账:'玩家确实查过副账，认出留座，记下他如何处理围观者。'}},
  privateWitness: {n:2,place:gate,goal:'到石门，把介绍信亲手交给修车篷的人。',scene:'补篷的女人岚娘把门闩留在手里，先问是谁托你来的。等她相信信封没有被传看，才取出一张没有撕过的第七号票；那天的座位根本没有载客。她不许把来访者的名字写进账里。',events:{看旧票:'岚娘已亲自出示未撕的旧票，记下玩家怎样取得她的信任。'}},
  interpret: {n:2,place:gate,goal:'弄清空着的座位究竟替谁留。',scene:'把自己查到的证据和回执上的费用对起来。钱确实付了，座位特意空着，好让路上临时要离开的人不用解释缘由。付款人的字像禾禾母亲。旧存根旁还有一张智慧宫的抄录条：槿姨在那里整理过这段路的记录。',events:{识留座:'玩家与禾禾已经弄明白留座的用途，并找到智慧宫抄录条。'}},
  mother: {n:3,place:library,goal:'到智慧宫，把留座的事当面问槿姨。',scene:'槿姨还活着。她正拿小刀削平一支铅笔，旁边有等着修补的旅行手稿。她肯解释自己垫过车费，却迟迟不肯往第七格里添名字。禾禾一心要替母亲洗清嫌疑，第一次发现母亲更在乎那格继续空着。给两人说错话、停下来或道歉的余地。',events:{听母亲:'玩家亲耳听过母女双方的顾虑，记录她们真正说出口的一句话或分歧。'}},
  terms: {n:3,place:library,goal:'把准备带回蒙德的那句话谈妥。',scene:'槿姨把铅笔递回来：她同意证明车费来源，也愿意寄给女儿一封私信。先听玩家提出如何保护乘客、如何给账目交代，再和禾禾拟一句要带回去的话。玩家可以提出第三种具体做法；这里记下原意，把最终寄给谁留到星落湖。',events:{拟回信:'母女和玩家确实拟好了回信的内容或条件，按玩家用词记下，尚未寄出。'}},
  deliver: {n:4,place:lake,goal:'在星落湖交出回信，决定谁能读到它。',scene:'运信的马车在湖边等着。车上有协会的公册袋，也有禾禾自己的小邮包。让玩家念出上一幕拟的那句话，安排送达方式。写进可供人查阅的公共记录，或只交当事人私藏，以玩家真正让谁读到为准。若仍想改信，陪他改。',events:{公册:'玩家已把说明交付公共记录并决定哪些内容可见。',私函:'玩家已把回信私下交给当事人，说明不进入公共记录。'}}
}
const next = {接信:'examine',辨印:'keeper',认笔:'search',张榜:'publicWitness',叩门:'privateWitness',查副账:'interpret',看旧票:'interpret',识留座:'mother',听母亲:'terms',拟回信:'deliver'}

const performances = {
  start: ['禾禾','学徒邮差禾禾匆匆跑来，手里攥着另一半蓝纸。「这是我母亲的票根。六个人都签了字，第七个人却没有。我再找不到那张回执，他们就要划掉这笔车费了。」',
    ['接过蓝纸，帮禾禾找回执','禾禾把蓝纸交给旅行者，两人约好查清第七张票根的来历。']],
  examine: ['禾禾','六个孔里都还系着细线，最末一个干干净净。禾禾把纸侧向光，杯底留下的半圆里露出一枚猫爪形的印记。',
    ['辨认纸背上的旧印','辨认出蓝纸上的杯底印来自猫尾酒馆。']],
  keeper: ['陶里','陶里倒了七杯茶，伸手时又把最后一杯倒扣了。「那六个名字都是我写的。车上的人忙着扶住药箱，哪腾得出手？可谁来签第七格，我不能替人拿主意。」',
    ['请陶里说清代签的事','陶里承认前六人由他代签，提醒旅行者第七格不能随便补名。']],
  search: ['禾禾','禾禾已经把寻人启事写到一半了。陶里从抽屉拿出一封介绍信，摆在启事旁。「贴出去，车行掌柜一定看得到。只敲一户的门，也许能见到那天真正在场的人。」',
    ['张榜，请车行带副账来','旅行者与禾禾张贴启事，请石门车行带副账来核对。'],
    ['收介绍信，去石门私下叩门','旅行者收下陶里的介绍信，答应在石门亲手交付。']],
  publicWitness: ['车行掌柜','茶摊上的客人都能看见那本副账。掌柜把第七行推到禾禾面前，那里只有两个字：留座。一个揣着票根的路人见人越来越多，转身离开了。',
    ['抄下副账上的「留座」','在石门查到副账上的留座记号。带着旧票的路人避开了围观者。']],
  privateWitness: ['岚娘','岚娘掩上门，从旧车篷的夹层摸出一枚票。第七号的虚线完好无损。「我只能告诉你，这张票从来没撕过。别把来过的人写到账里。」',
    ['收下未撕的票，答应保密','岚娘出示完好的第七号车票。旅行者答应保留来客的隐私。']],
  interpret: ['禾禾','账上的车费已经付清，座位却没人坐。禾禾把记录翻到背面：「我认得这个付款人的字。智慧宫那份抄录上也许还有她留下的话。」',
    ['对照车费和留座，收好智慧宫抄录条','确认第七座是为临时上车的人预留的，找到智慧宫的抄录条。']],
  mother: ['槿姨','槿姨放下修书用的小刀。「是我付的。有人要连夜离开时，最怕先解释自己为什么走。」禾禾攥着旧纸，过了一会儿才问：「那我该怎么让他们知道，你没有多报这笔车费？」',
    ['听完母女的话，再谈怎么解释','槿姨证实自己垫付车费，希望第七格继续留给有急事的旅人。']],
  terms: ['禾禾','禾禾写了两遍，在第二遍划掉了那条要求补填姓名的句子。槿姨把装着抄录的信封推过去：「车费有据可查，这就够了。你们再想想，要让谁看到这封信。」',
    ['写下「车费实付，空座保留」','母女和旅行者拟好回信：车费实付、空座保留，乘客无需留下姓名。']],
  deliver: ['禾禾','回蒙德的马车在星落湖等着。禾禾站在邮袋和自己的小邮包之间，等你决定这封信接下来要去哪里。',
    ['交给协会公册，留下无名记录','把车费与留座的说明交给协会公册，把姓名一栏留空。'],
    ['亲手把私函交给禾禾','把信交给禾禾本人，由她决定什么时候读、愿意给谁看。']]
}

export function letterScene(book, here) {
  const entries = book?.entries || [], last = entries.at(-1)
  const approach = entries.find(e => e.key === '张榜' || e.key === '叩门')?.key
  if (last?.key === '公册' || last?.key === '私函') {
    const route = approach + last.key
    const [title, legacy] = endings[route]
    const [place, name, text] = postscripts[route]
    return {chapter:chapters[4],title,legacy,entries,ended:true,
      postscript:{place,name,text,here:place===here}}
  }
  const id = last ? next[last.key] : 'start'
  const act = acts[id]
  const place = act.place || book?.origin || (openings[here] ? here : lake)
  return {...act,id, chapter:chapters[act.n],place,here:place===here,entries,
    scene:(!last ? openings[place] : '') + act.scene}
}

export function letterPerformance(scene) {
  if (!scene.here || scene.ended) return null
  const [speaker, text, ...options] = performances[scene.id]
  return {speaker, text, options:Object.keys(scene.events).map((id, index) => {
    const [label, fact] = options[index]
    return {id, label, fact}
  })}
}

export function currentLetter(saved, narrated) {
  if (!saved || !narrated) return saved || narrated
  const confirmed = saved.entries
  return narrated.origin === saved.origin && narrated.entries.length > confirmed.length &&
    confirmed.every((entry, i) => narrated.entries[i].key === entry.key && narrated.entries[i].fact === entry.fact)
    ? narrated : saved
}

export function letterProgress(scene) {
  return chapters.map((label, index) => ({
    label, status:scene.ended || index < scene.n ? 'done' : index === scene.n ? 'active' : 'locked'
  }))
}

export function advanceLetter(book, place, key, fact, turn) {
  const scene = letterScene(book,place)
  if (!scene.here || !scene.events || !Object.hasOwn(scene.events,key)) return null
  return {origin:book?.origin || place, entries:[...scene.entries,{key,fact,turn}]}
}

export function letterPrompt(book, place, input, placeName, turn) {
  const scene = letterScene(book, place)
  const asked = /回执|回信|蓝纸|禾禾|槿姨|第七个?座位|留座/.test(input || '')
  if (!book && (!scene.here || (!asked && turn > 1))) return ''
  if (scene.ended && !asked) return ''
  const facts = scene.entries.map(e=>'· '+e.fact).join('\n')
  if (scene.ended) return '【已完结的旧事·'+scene.title+'】'+scene.legacy+'\n'+facts+
    (book.postscript ? '\n后来：'+scene.postscript.text : '')+'\n此事已有结果，遇到相关人事可写余波。'
  return '【可自由离开的长篇·'+letterTitle+' / '+scene.chapter+'】\n'+
    (facts?'已发生的前情（保留玩家的条件；每个人只知道自己见过或听说的部分）：\n'+facts+'\n':'')+
    (scene.here ? scene.scene : '下一条线索在'+placeName(scene.place)+'。此地只保留前情和目的地。')+
    '\n跟随玩家此刻的兴趣。玩家另有打算时让这条线等着。一次只演眼前一件事，给玩家留下改变处理方式的机会。'
}
