import {letterPrompt,letterScene,advanceLetter,currentLetter} from './letters.mjs'
import {availableThreads,updateThread,pairs} from './threads.mjs'
import {readFile} from 'node:fs/promises'

export const name = 'dsh-card-silly-teyvat'
export const inject = ['tavern']
const invitationKinds = ['duel', 'outing', 'seelie', 'commission']

export function apply(ctx) {
  const tavern = ctx.tavern
  const pending = new Map()
  const load = () => import('./journey.mjs')
  let scenesPromise
  const scenes = () => scenesPromise ||= readFile(new URL('./assets/stage-scenes.json',import.meta.url),'utf8')
    .then(JSON.parse).catch(error => { if (error.code === 'ENOENT') return null; throw error })
  const get = async (gameId, game) => {
    if (typeof gameId !== 'string' || !gameId.trim()) throw Error('请先打开本卡的一局游戏。')
    const stored = await tavern.readGameData({ gameId })
    if (stored) return stored
    const [opening] = await tavern.getHistory({ gameId, from: 1, to: 1 })
    return game.initial(opening?.rawText || opening?.text)
  }
  async function storyData(gameId, turn) {
    const head = turn ?? (await tavern.getTurnState({ gameId })).turn
    return head > 0 ? (await tavern.readTurnData({ gameId, turn: head }))?.data || {} : {}
  }
  function sceneEntry(catalog,id) {
    if (!catalog || typeof id !== 'string' || !Object.hasOwn(catalog.rules,id)) throw Error('找不到这张场景插画。')
    return catalog.rules[id]
  }
  const sceneRule = (state, scene, id) => state.cgConditions?.[id] || scene.condition
  tavern.handle(name + '/cg-settings',async ({gameId,id}) => {
    const [game,catalog] = await Promise.all([load(),scenes()])
    const scene = sceneEntry(catalog,id), state = await get(gameId,game), rule = sceneRule(state,scene,id)
    const story = await storyData(gameId)
    return {revision:state.revision,...rule,
      eligible:game.sceneConditionHolds(state,story.trust || {},scene,rule),
      characters:game.sceneCharacterNames(rule.characters),places:game.sceneConditionOptions()}
  })
  tavern.stageCgPolicy?.({exclude:async ({gameId,turn}) => {
    const catalog = await scenes()
    if (!catalog) return []
    const game = await load(), state = await get(gameId,game)
    const story = await storyData(gameId,Math.max(0,(Number(turn)||0)-1))
    const current = game.narrativeState(state,story.arrival)
    return Object.entries(catalog.rules).flatMap(([id,scene])=>
      game.sceneConditionHolds(current,story.trust || {},scene,sceneRule(state,scene,id)) ? [] : [{packId:catalog.packId,assetId:id}])
  }})
  tavern.handle(name + '/ready', () => true)
  tavern.handle(name + '/rivals', async ({gameId}) => {
    const game = await load()
    return game.rivalCatalogue(await get(gameId,game))
  })
  tavern.handle(name + '/rival-detail', async ({gameId,id}) => {
    const game = await load()
    const state = await get(gameId,game)
    return {story:game.rivalStory(state,id),profile:game.rivalProfile(id)}
  })
  tavern.handle(name + '/rival-map', async ({gameId}) => {
    const game = await load()
    return game.rivalMapEvents(await get(gameId,game))
  })
  tavern.handle(name + '/card-catalogue', async () => (await load()).cardCatalogue())
  tavern.handle(name + '/deck-view', async ({gameId}) => {
    const game = await load()
    return game.deckView(await get(gameId,game))
  })
  tavern.handle(name + '/view', async ({ gameId }) => {
    const game = await load()
    const [state,story] = await Promise.all([get(gameId,game),storyData(gameId)])
    return game.project(state, story.trust, story.arrival, story.memories, story.book, story.threads)
  })
  tavern.handle(name + '/cue', async ({gameId,turn,kind}) => {
    const head = await tavern.getTurnState({gameId})
    if (!Number.isInteger(turn) || turn < 1 || turn !== head.turn || !head.settled || head.busy) return null
    const game = await load()
    const [state, record] = await Promise.all([get(gameId,game),tavern.readTurnData({gameId,turn})])
    if (state.battle) return null
    if (kind === 'commission') return game.availableCommission(state)
      ? {kind:'commission',textVersion:head.textVersion} : null
    const data = record?.turn === turn && record.textVersion === head.textVersion ? record.data : null
    if (kind === 'story') {
      const book = currentLetter(state.letter,data?.book)
      const story = letterScene(book,state.place)
      if (story.ended || !story.here || (!head.greeting && !book)) return null
      return {kind:'story',opening:!book,textVersion:head.textVersion}
    }
    let cue = data?.cue
    if (cue?.kind === 'commission') return null
    if (!cue && head.greeting && !state.lakePractice) {
      const [greeting] = await tavern.getHistory({gameId,from:turn,to:turn})
      const opening = game.authoredOpening(greeting?.rawText || greeting?.text)
      if (opening?.person === 'Klee' && state.place === opening.place) cue = {kind:'duel',person:opening.person}
    }
    if (!cue) return null
    const actor = game.companions(state).find(person=>person.id===cue.person)
    return actor ? {kind:cue.kind,person:actor.id,label:actor.label,textVersion:head.textVersion} : null
  })
  async function act({ gameId, revision, action }) {
    // Compare against disk inside the per-session queue, including after reload.
    const write = (pending.get(gameId) || Promise.resolve())
      .catch(() => {})
      .then(async () => {
        const game = await load(),
          state = await get(gameId, game)
        if (state.revision !== revision) throw Error('旅程已在另一处更新，请刷新面板。')
        const story = await storyData(gameId)
        if (action?.type === 'cg-condition') {
          sceneEntry(await scenes(),action.id)
          action = {...action,rule:game.normalizeSceneCondition(action.rule)}
        }
        game.act(state, action, story.trust, story.book)
        await tavern.saveGameData({ gameId, data: state })
        return game.project(state, story.trust, story.arrival, story.memories, story.book, story.threads)
      })
    pending.set(gameId, write)
    try {
      return await write
    } finally {
      if (pending.get(gameId) === write) pending.delete(gameId)
    }
  }
  tavern.handle(name + '/act', act)
  tavern.handle(name + '/travel', ({gameId,revision,destination,explore}) =>
    act({gameId,revision,action:{type:explore===true?'explore':'travel',id:destination}}))
  tavern.handle(name + '/map-marker', ({gameId,revision,operation,id,label,x,y}) =>
    act({gameId,revision,action:{type:'map-marker',operation,id,label,x,y}}))
  tavern.handle(name + '/trace-card', ({gameId,revision,id,card}) =>
    act({gameId,revision,action:{type:'trace-card',id,card}}))
  tavern.handle(name + '/cg-condition', ({gameId,revision,id,rule}) =>
    act({gameId,revision,action:{type:'cg-condition',id,rule}}))
  tavern.handle(name + '/map-action', ({gameId,revision,action}) => {
    if (action !== 'resonate' && action !== 'encounter') throw Error('此操作无法从地图触发。')
    return act({gameId,revision,action:{type:action}})
  })
  tavern.turnSection({
    name: 'journey',
    text: async ({ gameId, turn, input }) => {
      const game = await load()
      const [state,story] = await Promise.all([get(gameId,game),storyData(gameId,turn)])
      const scene = game.narrativeState(state,story.arrival), cast = game.companions(scene)
      const threads = story.threads || []
      const available = availableThreads(threads,cast)
      const named = t => (input || '').includes(t.title) || (input || '').includes(game.personName(t.who))
      const recent = [...available].reverse().sort((a,b)=>Number(named(b))-Number(named(a)) || Number(!!b.opened)-Number(!!a.opened))
      const loreIndex = '当前资料索引：「地点 · '+game.placeName(scene.place)+'」'+
        (cast.length?'；可查人物：'+cast.slice(0,5).map(({label})=>label).join('、'):'')+
        '。新人物、地点或机制影响本轮时，可用世界书按全名查阅；已知内容直接沿用。'
      const personal = recent.slice(0,2).map(t => game.personName(t.who)+' · '+t.title+'。'+
        (t.opened?'起因：'+t.origin+' 上次实际发生：'+t.fact+'。':'玩家追问人物自己的事情时，可从此处开篇。')+
        (t.next?' 未了的事：'+t.next+'。':'')+' 本场素材：'+t.prompt)
      for (const t of threads.filter(t=>t.done && named(t) && cast.some(p=>p.id===t.who || p.id===t.owner)).slice(-2))
        personal.push('已经收束的「'+t.title+'」：'+t.fact)
      return (
        '【提瓦特旅程】' +
        game.description(scene, story.trust, story.memories) + '\n'+loreIndex+'\n'+game.castBackground(scene,input) +
        '\n'+letterPrompt(currentLetter(state.letter,story.book),scene.place,input,game.placeName,turn)+
        (personal.length?'\n【伙伴自己的事】\n'+personal.join('\n'):'')+
        '\n当玩家把注意力给某位伙伴，从其职业、已知关系和本局的实际经历中发展她自己的难题。主线和人物故事各自等待玩家，别同时抛出多件差事。人物不在场就留待相见。未经历的材料只在玩家触及时逐步演出，不预演下一幕。'+
        '\n用简体中文扮演在场人物。让对方先接住玩家刚才的动作或话，再顺着角色自己的打算回应。遇到与眼前有关的旧约或物件时，可以自然提起。将答复原话和共同经历作为故事事实。把旅行者下一步的言行留给玩家。'
      )
    }
  })
  tavern.settlementSection({
    name: 'trust',
    text: async ({gameId,turn}) => {
      const game=await load()
      const [stored,previous]=await Promise.all([get(gameId,game),storyData(gameId,turn-1)])
      const state=game.narrativeState(stored,previous.arrival)
      const chapter=letterScene(currentLetter(stored.letter,previous.book),state.place)
      const threads=previous.threads || []
      const leads=availableThreads(threads,game.companions(state))
      return '本轮有实际抵达、信赖变化、重要记事、故事进展或明确邀约时合并调用一次 teyvat_trust。记事只写确实发生的事实，保留玩家的方法和条件。计划出发不能记作抵达。普通寒暄跳过。\n'+
        '只有本轮末尾在场伙伴亲口邀请玩家现在做一件事，才填 invitation 和 invitation_character。曾经的约定、转述、拒绝、随口提起和只说改天的不填。邀约用来显示可选行动，不能记作已经发生。\n'+
        '使用工具定义中的英文字段名，地点、人物、节点和记事用中文填写。阶段 stage 使用 open、advance 或 close。\n'+
        (chapter.events?'长篇本幕地点：'+game.placeName(chapter.place)+'。只在现场（含本轮确实抵达）已经发生下列事实时填一个回信节点：'+Object.entries(chapter.events).map(([k,v])=>k+'＝'+v).join('；')+'。':'')+
        '\n伙伴确实和玩家开始处理自己的长期难题才记人物线开篇。新证据、承诺、关系转折记推进；有实际结果才收束。填写人物、线名和记事；未收束时补下一件事。使用已有线名。普通聊天无需开线。'+
        '\n手写人物线（相关人物在场时才记录）：'+leads.filter(t=>pairs.some(p=>p.title===t.title)).map(t=>game.personName(t.who)+'／'+t.title+'／'+(!t.step?'开篇':t.step===1?'推进':'收束')).join('、')+
        '\n在途线名和当前接手人：'+threads.filter(t=>!t.done).map(t=>t.title+'／'+game.personName(t.who)).join('、')
    }
  })
  tavern.settlementTool({
    name: 'teyvat_trust',
    description: '记录本轮实际抵达、记忆、信赖变化或末尾明确邀约。礼物已在背包中结算。',
    parameters: {
      type: 'object',
      properties: {
        destination: { type: 'string', description:'本轮实际抵达的完整中文地点名。' },
        character: { type: 'string', description:'在场伙伴的中文名字。' },
        invitation: {type:'string',enum:invitationKinds,description:'轮末明确邀请现在打牌、同行、引仙灵或做当地委托。'},
        invitation_character: {type:'string',description:'发出邀约的在场伙伴的完整中文名字。'},
        fact: { type: 'string', maxLength: 100, description:'本轮确实发生的经历。' },
        letter_step:{type:'string',description:'本轮已实现的当前长篇节点，沿用结算说明中的名称。'},
        stage:{type:'string',enum:['open','advance','close'],description:'人物线开篇、推进或收束。'},
        thread:{type:'string',maxLength:24,description:'已有或新开的人物线名称。'},
        next:{type:'string',maxLength:90,description:'人物线下一件待办的事。'},
        trust_delta: { type: 'number', enum: [-0.5, -0.2, 0.2, 0.5], description:'伙伴对旅行者的信赖变化。' }
      }
    },
    async execute({ gameId, turn, textVersion, arguments: args = {} }) {
      const game = await load(),
        state = await get(gameId, game)
      const place = args.destination ?? args.抵达地点
      const character = args.character ?? args.人物
      const memory = args.fact ?? args.记事
      const letter = args.letter_step ?? args.回信节点
      const chapter = args.stage === undefined ? args.人物线 : {open:'开篇',advance:'推进',close:'收束'}[args.stage]
      const delta = args.trust_delta ?? args.变化
      if (args.stage !== undefined && !chapter) return {ok:false,error:'请选择有效的人物线阶段。'}
      const destination = game.findPlace(place)
      if (place && !destination) return { ok: false, error: '请填写图鉴中的完整中文地点名。' }
      const previous = await storyData(gameId, turn - 1)
      const arrival = destination ? {id:destination,from:state.place,revision:state.travelRevision||0} : previous.arrival
      const scene=game.narrativeState(state,arrival)
      const id=game.companions(scene).find(p=>p.label===character)?.id
      let cue
      if (args.invitation !== undefined || args.invitation_character !== undefined) {
        const speaker = game.companions(scene).find(p=>p.label===args.invitation_character)
        if (!invitationKinds.includes(args.invitation) || !speaker)
          return {ok:false,error:'邀约须指定行动和发出邀约的在场伙伴。'}
        cue = {kind:args.invitation,person:speaker.id}
      }
      const fact = typeof memory === 'string' ? memory.trim() : ''
      if (memory !== undefined && (!fact || fact.length > 100))
        return { ok: false, error: '请用 1 至 100 个字记录本轮的共同经历。' }
      if ((character || (fact && !letter) || chapter || delta !== undefined) && !id)
        return { ok: false, error: '请选择在场伙伴。' }
      if (delta !== undefined && ![-0.5, -0.2, 0.2, 0.5].includes(delta))
        return { ok: false, error: '请选择有效的信赖变化量。' }
      if (!destination && !fact && delta === undefined && !cue) return { ok: false, error: '请填写本轮发生的变化或明确邀约。' }
      let book=currentLetter(state.letter,previous.book), threads=previous.threads || []
      if (letter) {
        book=fact && advanceLetter(book,scene.place,letter,fact,turn)
        if (!book) return {ok:false,error:'本轮须在本幕地点完成当前节点，记事保留玩家实际所做的事。'}
      }
      if (chapter) {
        threads=updateThread(threads,id,args.thread ?? args.线名,chapter,fact,args.next ?? args.下一件事,turn)
        if (!threads) return {ok:false,error:'请核对人物、当前阶段和原线名，保留已发生的事及未解的问题。'}
      }
      const trust = { ...previous.trust }
      if (id && delta !== undefined) {
        const gift = game.companionTrust(state,id)
        trust[id] = Math.max(0, Math.min(5, (trust[id] || 0) + gift + delta)) - gift
      }
      const memories = previous.memories || []
      const updated = id && fact && !chapter && !letter ? [...memories.filter(m => m.person !== id || m.fact !== fact), { person: id, fact }].slice(-32) : memories
      await tavern.saveTurnData({ gameId, turn, textVersion, data: { trust, memories: updated, threads, ...(book?{book}:{}), ...(arrival ? { arrival } : {}), ...(cue ? {cue} : {}) } })
      return { ok: true }
    }
  })
}
