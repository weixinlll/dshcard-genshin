import {rivalEpisodes} from './rival-episodes.mjs'

export const rivalCards = {
  'teyvat-last-round':{name:'打烊前一杯',kind:'event',cost:1,target:'active',rarity:2,
    text:'当前出战角色获得 3 点护盾，抽 1 张牌。',effects:[{type:'shield',target:'self',amount:3},{type:'draw',amount:1}]},
  'teyvat-shadow-ticket':{name:'咏夜入场券',kind:'event',cost:2,target:'none',rarity:2,
    text:'召唤暮影。结束阶段造成 2 点雷伤害，持续 2 回合。',effects:[{type:'summon',name:'暮影',element:'Electro',power:2,rounds:2}]},
  'teyvat-tide-knot':{name:'船尾双结',kind:'event',cost:1,target:'active',rarity:2,
    text:'当前出战角色获得 4 点护盾与 1 点能量。',effects:[{type:'shield',target:'self',amount:4},{type:'energy',target:'self',amount:1}]},
  'teyvat-oath-die':{name:'沙席上的誓言',kind:'event',cost:2,target:'active',rarity:2,
    text:'当前出战角色获得 2 点能量。',effects:[{type:'energy',target:'self',amount:2}]},
  'teyvat-midnight-margin':{name:'午夜页边',kind:'event',cost:1,target:'active',rarity:2,
    text:'当前出战角色移除减益和冻结等控制状态，抽 1 张牌。',effects:[{type:'cleanse',target:'self'},{type:'draw',amount:1}]},
  'teyvat-draft-revision':{name:'值得再写一遍',kind:'event',cost:2,target:'none',rarity:2,
    text:'抽 2 张牌，获得 1 枚雷元素骰。',effects:[{type:'draw',amount:2},{type:'dice',face:'Electro',amount:1}]},
  'teyvat-gale-relay':{name:'长风接力',kind:'event',cost:2,target:'active',rarity:2,foil:'anemo',
    text:'当前出战角色获得 1 点能量。抽 1 张牌。',effects:[{type:'energy',target:'self',amount:1},{type:'draw',amount:1}]},
  'teyvat-dawn-camp':{name:'曙色还营',kind:'event',cost:2,target:'active',rarity:2,foil:'geo',
    text:'当前出战角色恢复 2 点生命并获得 2 点护盾。',effects:[{type:'heal',target:'self',amount:2},{type:'shield',target:'self',amount:2}]},
  'teyvat-night-lantern':{name:'巡灯小夜曲',kind:'event',cost:2,target:'none',rarity:2,foil:'electro',
    text:'召唤巡灯。结束阶段造成 1 点雷伤害，持续 3 回合。',effects:[{type:'summon',name:'巡灯',element:'Electro',power:1,rounds:3}]},
  'teyvat-chorus-echo':{name:'远行曲终',kind:'event',cost:2,target:'active',rarity:2,foil:'hydro',
    text:'当前出战角色恢复 2 点生命，移除减益及冻结等控制状态。',effects:[{type:'heal',target:'self',amount:2},{type:'cleanse',target:'self'}]},
  'teyvat-star-calibration':{name:'星盘复刻',kind:'event',cost:2,target:'none',rarity:2,foil:'cryo',
    text:'抽 1 张牌，获得 1 枚万能元素骰。',effects:[{type:'draw',amount:1},{type:'dice',face:'Omni',amount:1}]},
  'teyvat-firebreak':{name:'烬火借势',kind:'event',cost:3,target:'active',rarity:2,foil:'pyro',
    text:'当前出战角色获得 1 点护盾。召唤余烬，结束阶段造成 2 点火伤害，持续 2 回合。',
    effects:[{type:'shield',target:'self',amount:1},{type:'summon',name:'余烬',element:'Pyro',power:2,rounds:2}]}
}

const episodeRewards = {
  Varka:'teyvat-gale-relay',Jean:'teyvat-dawn-camp',Flins:'teyvat-night-lantern',
  Barbara:'teyvat-chorus-echo',Mona:'teyvat-star-calibration',Kinich:'teyvat-firebreak'
}

export const rivalStyles = {
  Klee:{label:'快攻', hint:'频繁使用火元素战技。趁爆发前出牌，别把好骰子都留到下回合。', basic:1, cooldown:2},
  Diona:{label:'护盾与治疗', hint:'常先叠护盾，间隔数回合会治疗。可以留一组高伤害骰，再集中破盾。', basic:1, cooldown:3},
  Fischl:{label:'召唤牵制', hint:'先布置夜鸦。即使提前结束，夜鸦仍会在回合结束时造成雷伤害。', basic:1, cooldown:3},
  Beidou:{label:'架盾反击', hint:'捉浪同时获得护盾并反击。先削盾，再用爆发争取打穿。', basic:1, cooldown:3},
  Cyno:{label:'爆发压制', hint:'短间隔连续进攻。留护盾应对爆发，抢在他之前结束回合可争取下轮先手。', basic:1, cooldown:2},
  Layla:{label:'护盾与召唤', hint:'先靠护盾站住，再让召唤物接手。拖到回合结束会承受额外伤害。', basic:1, cooldown:3},
  'Yae Miko':{label:'召唤牵制', hint:'布置杀生樱后，即使她结束行动，回合末也要留意召唤伤害。', basic:1, cooldown:3},
  Varka:{label:'连续攻势',hint:'法尔伽很快就会再次使用战技。留出护盾或准备在他之前结束回合。',basic:1,cooldown:2}
}

const featuredStories = {
  Diona:{place:'starter-the-cat-s-tail',title:'给迟到的人留一桌',reward:'teyvat-last-round',scale:1,actions:2,
    summary:'迪奥娜给打烊后才来的常客留了一张牌桌。她想找个让对方愿意坐下的开场。',
    opening:'迪奥娜锁了一半的门，故意把角落的牌桌留着。「有个人总在收店后回来。他想等别人开口邀他，可他每次都来晚一步。你来试试，怎样开头才自然？」',
    choices:[
      {label:'摆好牌，谁来就陪打两回合',line:'迪奥娜把店里最大的垫杯翻过来放在空位前。「行。第一把我教，第二把换他来教我。」',ours:{shield:3},
        closing:'楼梯响了一声。那位常客看见另一副牌已经摊开，坐下问她能不能先看一轮。迪奥娜把牌推过去：「你抓，我看。」'},
      {label:'留一杯无酒精特调，再问他要不要坐',line:'迪奥娜在杯上塞了根多余的吸管，装出毫不在意的样子。「等会儿你就问他冰够不够。」',ours:{energy:1},
        closing:'常客摸了摸杯壁，问这杯多少钱。迪奥娜指指对面的空椅：「帮我试试新杯垫，坐着就能试。」'}
    ]},
  Fischl:{place:'map14-mondstadt-cider-lake',title:'湖边剧场的替补',reward:'teyvat-shadow-ticket',scale:1.05,actions:2,
    summary:'报幕人临场躲起来了。菲谢尔请你用一场牌局撑住演出，给她留一句谢幕词。',
    opening:'菲谢尔在湖边画出了一排看不见的座位，奥兹正忙着替她搬椅子。「报幕人怯场了。汝愿试演那一场跨越暮色的决斗，等她自行回来么？」',
    choices:[
      {label:'先替她报幕，给她保留最后一句',line:'菲谢尔把幕词交给你，自己站去只有一盏灯的侧翼。奥兹轻声说：「记得空出一个停顿，等她接上。」',ours:{energy:1},
        closing:'你在最后一句前停下来。剧场安静了一会儿，树后传来一个很轻但完整的声音。菲谢尔行礼时，朝那个方向多让了半步。'},
      {label:'邀请她坐前排，用牌局动作代替台词',line:'菲谢尔摆上两排牌当布景。「可以。听清骰子落地的声响，便知道下一幕在哪里开始。」',ours:{shield:2},
        closing:'演到谢幕时，那位报幕人主动举起手边的小灯。暮色里，大家都看见了是她给这一幕画上句号。'}
    ]},
  Beidou:{place:'home-the-alcor',title:'甲板上没有直线',reward:'teyvat-tide-knot',scale:1.1,actions:2,
    summary:'新水手只记住了顺风怎么走。北斗借牌桌演练回浪，请你决定是先撑住还是留手换位。',
    opening:'北斗用牌压住一卷要飞走的海图。「新来的水手只记住了顺风怎么走。给他看看，浪打过来时，是该现在撑住，还是留手等下一阵？」',
    choices:[
      {label:'在逆风的一侧演练停船',line:'北斗把你的座位调到迎风面。「先撑住。等我喊第二声，再一起松绳。」',ours:{shield:4},
        closing:'新水手第一次绑紧了船尾双结，第二次才松开。北斗没有替他伸手，只帮他挡住了最急的那阵风。'},
      {label:'先教他换位，留一手应对回浪',line:'北斗把钉住图纸的牌挪开两寸。「要是他能自己换位，就得给舵手留个说话的机会。」',ours:{energy:1},foe:{shield:2},
        closing:'回浪打回来前，那名水手先喊了自己的位置。北斗听见后才挪脚。两个人恰好把绳路让了出来。'}
    ]},
  Cyno:{place:'home-temple-of-silence',title:'只赢半局的人',reward:'teyvat-oath-die',scale:1.18,actions:3,
    summary:'一份棋谱停在优势最大的时候。赛诺想让学生看完一整局，再写下输赢。',
    opening:'赛诺桌上摆着记录到一半的棋谱。送谱来的学生说，自己每到优势时就被当成已经赢了。「他想让人看完一整局。今天你选一个起手办法，我会从头打到结算。」',
    choices:[
      {label:'让学生记下第一次放弃进攻的时机',line:'赛诺请学生在谱上留一个空格。「谁先结束，谁下轮先动。空着的那一步，有时就是赢面。」',ours:{shield:3},
        closing:'学生抄完最后一步，擦去了旧谱边上那个提早写下的胜字。赛诺让他把自己的判断写在那一格。'},
      {label:'请学生在爆发前替你数一次骰子',line:'赛诺把还没投出的骰子分成两堆。「报出能花的和必须留下的，下一步由你自己选。」',ours:{energy:1},foe:{shield:2},
        closing:'学生念完每组骰子的去向，把棋谱递过来。它第一次停在真正结束的那一行。赛诺给他留了张空白纸，等下一局。'}
    ]},
  Layla:{place:'map14-sumeru-pardis-dhyai',title:'页边的第二种笔迹',reward:'teyvat-midnight-margin',scale:1.04,actions:2,
    summary:'莱依拉发现自己写过一张完全记不得的牌谱。她想把关键的一轮重演。',
    opening:'莱依拉醒来时发现论文旁多了一张牌谱。收束顺序一字不差，唯独最后一行写着「该休息了」。「字是我的，可我一点都不记得。能和我把关键的一轮重演吗？」',
    choices:[
      {label:'先留护盾，用牌走完她记得的一轮',line:'莱依拉把空着的格子用细线圈起来。「这样即便我忘了顺序，也能从这里找回来。」',ours:{shield:3},
        closing:'莱依拉读到最后，认真把「该休息了」抄进自己的字里。那句提醒终于同时有了两种她写得出的笔迹。'},
      {label:'先用能量试一遍她完全没想到的走法',line:'莱依拉举起两页纸，看了半天才翻到背面。「也许另一种我会先这样做。」',ours:{energy:1},
        closing:'新的牌谱贴在原稿右边。莱依拉没把两份合在一起，给另一个自己留了一条从页边续写的缝。'}
    ]},
  'Yae Miko':{place:'starter-grand-narukami-shrine',title:'删掉第三句之后',reward:'teyvat-draft-revision',scale:1.1,actions:2,
    summary:'一份稿子连退两次。八重神子请你用牌局试演，看看反派的三句台词能留几句。',
    opening:'八重神子把一份退过两次的稿子压在茶碗下。「作者说反派一定会先讲完那三句台词。你来做可惜打断他的人，我来告诉她读者会在哪儿走掉。」',
    choices:[
      {label:'开场就拆穿骗局，让反派临场补救',line:'神子把前三句圈成一团。「好。就给你一句话的力气，看它够不够。」',ours:{energy:1},foe:{shield:3},
        closing:'年轻作者在第一段上画了两条线，留了第三句。神子把茶碗挪开，底下压着退稿时单独留下的一张新纸。'},
      {label:'等对方先落子，再让读者看见破绽',line:'神子用扇骨敲敲桌沿。「你知道它要来了，还得让前一页值得读。」',ours:{shield:3},
        closing:'作者把原来那段独白挪到决斗之后，反派终于有了说它的理由。神子替她把旧稿翻到空白一面。'}
    ]},
  Klee:{place:'expansion-starfell-lake',title:'寄给明天的寻宝图',reward:'treasure-seelie',scale:.94,actions:2,
    summary:'可莉沿湖留下了两种记号，约好明天让第一次来的人找宝藏。',
    opening:'可莉把地图压在牌盒下。一个箭头指向芦苇，一个指向旧栈桥。「这回不把答案画出来了。我们打局牌，试试哪种提示刚刚好！」',
    choices:[
      {label:'先试芦苇路，留一串容易辨认的记号',ours:{shield:3},line:'可莉把小鱼图案画得比路还宽。',closing:'第二天的寻宝人循着小鱼来到岸边，自己发现了桥下那只纸船。可莉等他走对最后一步才出来鼓掌。'},
      {label:'只画一条起跑线，让来的人自己找',ours:{energy:1},line:'可莉收回最后一张提示，把起跑线画到了牌盒边。',closing:'孩子们绕了一圈，从岸上回来把另一条路也补上了。可莉在图右下角添了他们的名字。'}]},
  Amber:{place:'home-prune-mondstadt-fountain',title:'风停前的报信人',reward:'red-feather-fan',scale:1,actions:2,
    summary:'安柏要给第一次送信的见习骑士做一张应急路图。她想用牌局演练风大的那段。',
    opening:'安柏用两枚骰子按住路图。「信比旗子轻。风太大时可以走街巷，也可以等人接应。我们各扮一边，让送信的人试着拿主意。」',
    choices:[
      {label:'走有屋檐的街巷',ours:{shield:3},line:'安柏让见习骑士标出两个可以歇脚的转角。',closing:'送信人从杂货铺屋檐下拐出，把信准时交到。她在第二个转角多画了一盏灯，留给下一个人。'},
      {label:'约好在屋顶换手接力',ours:{energy:1},line:'安柏在靠近钟楼的地方画了两名接应骑士。',closing:'第一阵风来时，送信人没有起跳。等第二面旗一举，她把信稳稳递到了接应者手里。'}]},
  Kaeya:{place:'starter-knights-of-favonius-headquarters',title:'封蜡上的第二个印',reward:'sacrificial-sword',scale:1.04,actions:2,
    summary:'骑士团收到一封盖了两次章的信。凯亚想找出哪一次才是收信人亲手盖的。',
    opening:'凯亚把两枚印压在灯下。「先沿着章找主人，或者先去问递信的人。同一手牌，起手不同，问出来的故事也会不同。」',
    choices:[
      {label:'比对旧封蜡的缺口',ours:{shield:3},line:'凯亚从备用抽屉取出一只边缘磨损的旧章。',closing:'缺口刚好拼合。收信人认出了自己年轻时盖坏的那一章，把迟了多年的回信封好。'},
      {label:'留出空位，等递信人把话说完',ours:{energy:1},line:'凯亚放开压住封蜡的手，请人给送信员倒一杯水。',closing:'递信人说，第一章是他在雨里补盖的。凯亚在送达簿里留了他的名字，让这段路也有人记得。'}]},
  Ningguang:{place:'starter-jade-chamber',title:'留给小摊的一格账',reward:'liyue-harbor-wharf',scale:1.1,actions:2,
    summary:'夜市有一块最好的摊位空出来了。凝光请你试两套分配办法，看谁能留下来。',
    opening:'凝光把账格画在牌桌旁。「试算时别只数最高出价。哪一张椅子留给第一次来的人，也要在账上看得见。」',
    choices:[
      {label:'先留一块摊位给新来的人',ours:{shield:4},line:'凝光把一枚空白竹签放在靠近入口处。',closing:'第一个新摊卖完了最后一笼点心。老摊主提议保留那枚竹签，下月再换一位愿意试的人。'},
      {label:'用轮值表把旺时分开',ours:{energy:1},foe:{shield:2},line:'凝光把最忙的两个时段拆开，请摊主各选其一。',closing:'轮值第一晚，有人主动把靠街的半个时辰让给了邻摊。凝光让人把临时换位也记进账。'}]},
  'Hu Tao':{place:'starter-wangsheng-funeral-parlor',title:'灯亮时念哪一句',reward:'iron-tongue-tian',scale:1,actions:2,
    summary:'一位客人想替故人留下一句话。胡桃想先请你试两个开场，让他开得了口。',
    opening:'胡桃把两张没有写字的牌放在灯边。「有的人想先说笑话，有的人想等一会儿。你给他挑个能坐下来的办法，桌上的牌我来摆。」',
    choices:[
      {label:'讲一件还能把大家逗笑的小事',ours:{energy:1},line:'胡桃把最不庄重的一把椅子端到灯旁。',closing:'客人笑完才想起那句话。他自己写在纸上，让胡桃把灯调暗一点，好慢慢念。'},
      {label:'先陪他坐一会儿，等他想说再开口',ours:{shield:3},line:'胡桃只挪近了灯，把剩下的位置留给沉默。',closing:'将要熄灯时，客人轻声说了故人的名字。胡桃把没写完的纸递给他，让他带回去续写。'}]},
  'Kamisato Ayaka':{place:'starter-kamisato-estate',title:'茶凉以前',reward:'changing-shifts',scale:1.04,actions:2,
    summary:'约好的客人来迟了，绫华记好的礼节却一句不剩。她想试试，能否用一场牌局代替正式开场。',
    opening:'绫华端起已经凉了的茶。她轻声说：「摆正式席，客人一定站起来道歉。还是先把这副牌发给她，让她决定怎么坐下？」',
    choices:[
      {label:'留好主位，先替客人重沏茶',ours:{shield:3},line:'绫华请人换一壶水，亲手把客人的坐垫放低些。',closing:'客人后来仍道了歉，但坐下后主动给绫华续了茶。两人才发现早就想聊同一件小事。'},
      {label:'把茶席空下来，先来一局牌',ours:{energy:1},line:'绫华把两套牌推到坐垫中间，等客人先选一副。',closing:'牌局打到第二轮才有人想起茶。绫华与客人索性一起去灶边重新烧水。'}]},
  Nahida:{place:'starter-sanctuary-of-surasthana',title:'一株植物的两种答案',reward:'seed-dispensary',scale:1.02,actions:2,
    summary:'两名学生对新芽会朝哪里长有不同猜想。纳西妲请你帮忙设计一个两个人都愿意做的实验。',
    opening:'纳西妲把花盆摆在两张牌之间。「先记住它今天的方向，或者把两半都留下来观察。猜错的人也应该能从这里带走一点东西。」',
    choices:[
      {label:'一起记录每天叶片的方向',ours:{shield:3},line:'纳西妲把记录纸压平，让两个名字并排写。',closing:'新芽最后偏向了窗框。两名学生一起划掉自己的第一条猜想，重新画了更准确的图。'},
      {label:'分两组改变光照，再交换记录',ours:{energy:1},line:'纳西妲把规律留空，请他们先交换两盆叶子的位置。',closing:'两盆叶子长出了不同方向。学生发现对方的猜想也能解释其中一盆，邀请彼此继续观察。'}]},
  Furina:{place:'map14-fontaine-fountain-of-lucine',title:'没有掌声的彩排',reward:'toss-up',scale:1.06,actions:2,
    summary:'剧团想排一场无声的落幕。芙宁娜得说服演员，幕落之后也可以听见故事。',
    opening:'芙宁娜把折起来的戏票压在骰盅下。「我可以帮你把气氛带起来。可如果演员想自己决定哪一刻停住，牌桌得为她留出那一拍。」',
    choices:[
      {label:'用一场慢局，把停顿留给演员',ours:{shield:3},line:'芙宁娜让所有人先看手里的牌，再一起抬头。',closing:'帘子落下时，演员没有等掌声。她按自己的节拍站住了，台下有人在安静里笑了一下。'},
      {label:'把第一次彩排交给观众投骰',ours:{energy:1},line:'芙宁娜请观众把骰子放在膝盖上，什么时候投由演员决定。',closing:'演员没有叫观众投骰，改叫他们把手里的戏票翻面。纸声像很远的一阵雨。'}]},
  Navia:{place:'starter-poisson',title:'给一条新路取旧名字',reward:'fish-and-chips',scale:1.08,actions:2,
    summary:'白淞镇的桥修好了，路牌还没有写。娜维娅想问问最常走这条路的人。',
    opening:'娜维娅把两块样牌立在桌边。「一块沿用旧名，一块让孩子们起名。先和我打局练习，别让声音最大的人先把牌抢走。」',
    choices:[
      {label:'把旧路牌留下，给修桥人留个位置',ours:{shield:4},line:'娜维娅用指腹擦掉旧牌边缘的灰。',closing:'恢复后的路牌多了一行小字，写的是扶着每个人过桥的人。老人顺着熟悉的牌走了第一趟。'},
      {label:'让两个最小的孩子各写一个字',ours:{energy:1},line:'娜维娅把墨水分进两个浅碟。',closing:'孩子选了一个绕口的名字。娜维娅保留了它，还请他们站在分岔口给人指了一整天的路。'}]},
  Mavuika:{place:'starter-stadium-of-the-sacred-flame',title:'最后一棒给谁',reward:'heavy-strike',scale:1.15,actions:3,
    summary:'接力队只剩一个位置。玛薇卡想让两名候选人的长处都有机会被看见。',
    opening:'玛薇卡把接力带放在牌桌中央。「最后冲刺的人跑得快，接稳第一棒的人也重要。今天先把名单空着，让我们打一局看他们怎么配合。」',
    choices:[
      {label:'先练稳稳交棒，再看终点用时',ours:{shield:4},line:'玛薇卡把终点线往后挪了一步，把交棒区画得更宽。',closing:'负责交棒的人最后也冲过了终点。他们决定按不同赛道分开报名，一人带一支队。'},
      {label:'换两个出发顺序，各跑一次',ours:{energy:1},foe:{shield:2},line:'玛薇卡把两张排位表分开钉好，请原来领跑的人最后出发。',closing:'没人再坚持第一张排位表。两位候选人把各自最快的一棒写下来，请下一队一起试试。'}]},
  Ineffa:{place:'starter-clink-clank-krumkake-craftshop',title:'迟一秒的答复',reward:'nre',scale:1.05,actions:2,
    summary:'工坊的一件小装置总抢在访客说完前答复。伊涅芙想从牌局里找准等候的时间。',
    opening:'伊涅芙把一排弹簧同骰子放在一个托盘里。「设定延迟一秒，或等到对方把牌放下。这两种方式，谁更能知道对方已经说完？」',
    choices:[
      {label:'先加一秒等待，再试几次',ours:{shield:3},line:'伊涅芙把节拍器调慢一格。',closing:'装置终于等到客人补完最后一句。伊涅芙在答复前添了一声很轻的提示音。'},
      {label:'让访客亲手给出「说完了」的信号',ours:{energy:1},line:'伊涅芙把一只不费力的按钮接到桌沿。',closing:'试用的孩子发现，不按按钮也可以多想一会儿。伊涅芙把这个发现写进工坊的使用说明。'}]},
  Tartaglia:{place:'map14-snezhnaya-zapolyarny-palace',title:'雪地里的半步',reward:'favonius-sword',scale:1.14,actions:3,
    summary:'训练场第一圈结了冰。达达利亚请你试着教新来的队员，何时冲锋，何时先站稳。',
    opening:'达达利亚把挡风板挪到练习桌旁。「脚下不稳，招式再好也用不上。我们先比一局，看看先站稳和抢先出手各能赢在哪里。」',
    choices:[
      {label:'先守好一段滑路，再找反击机会',ours:{shield:5},line:'达达利亚把第一圈的旗插低，让选手能看见脚下。',closing:'队员们回到起点重新排队。走得最慢的那个知道每处冰在哪里，于是被请到了最前面。'},
      {label:'用短距离起跑，练习随时停下',ours:{energy:1},foe:{shield:2},line:'达达利亚把旗分到两边，第一声口令只跑半步。',closing:'第二次练习有人跑过了头，先停下的人伸手把他拉回来。达达利亚把这一步写成新的及格条件。'}]}
}

export function buildRivalStories(roster) {
  const stories = {...featuredStories}
  const places = new Map(roster.map(({id,place})=>[id,place]))
  for (const row of rivalEpisodes.trim().split('\n')) {
    const [id,title,summary,first,firstEnding,second,secondEnding] = row.split('|')
    const place = places.get(id)
    if (!place || Object.hasOwn(stories,id) || !secondEnding) throw Error('Invalid rival episode: '+id)
    stories[id] = {
      place,title,summary,opening:summary,reward:episodeRewards[id] || 'sweet-madame',
      scale:id==='Varka'?1.1:1,actions:id==='Varka'?3:2,
      choices:[
        {label:first,ours:{shield:3},closing:firstEnding},
        {label:second,ours:{energy:1},closing:secondEnding}
      ]
    }
  }
  for (const {id} of roster) {
    if (!Object.hasOwn(stories,id)) throw Error('Missing rival episode: '+id)
  }
  return stories
}

export function rivalKit(kit, style) {
  const favored = kit.moves[style.basic]
  const special = kit.moves.find(move=>move.kind==='special')
  if (favored?.kind!=='basic' || !special) return kit
  const effects = favored.effects.flatMap(effect=>effect.type==='prepare'
    ? effect.effects.map(hit=>hit.type==='damage' ? {...hit,power:Math.ceil(hit.power/2)} : hit)
    : [effect])
  return {...kit,moves:[{...favored,effects},{...special,cooldown:style.cooldown}]}
}
