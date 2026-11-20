import {letterPrompt,letterScene,advanceLetter} from './letters.mjs'
import {availableThreads,updateThread,pairs} from './threads.mjs'

export const name = 'dsh-card-silly-teyvat'
export const inject = ['tavern']

export function apply(ctx) {
  const tavern = ctx.tavern
  const pending = new Map()
  const load = () => import('./journey.mjs')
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
  tavern.handle(name + '/view', async ({ gameId }) => {
    const game = await load()
    const state = await get(gameId, game)
    const story = await storyData(gameId)
    return game.project(state, story.trust, story.arrival, story.memories, story.book, story.threads)
  })
  tavern.handle(name + '/act', async ({ gameId, revision, action }) => {
    // Compare against disk inside the per-session queue, including after reload.
    const write = (pending.get(gameId) || Promise.resolve())
      .catch(() => {})
      .then(async () => {
        const game = await load(),
          state = await get(gameId, game)
        if (state.revision !== revision) throw Error('旅程已在另一处更新，请刷新面板。')
        const story = await storyData(gameId)
        game.act(state, action, story.trust)
        await tavern.saveGameData({ gameId, data: state })
        return game.project(state, story.trust, story.arrival, story.memories, story.book, story.threads)
      })
    pending.set(gameId, write)
    try {
      return await write
    } finally {
      if (pending.get(gameId) === write) pending.delete(gameId)
    }
  })
  tavern.turnSection({
    name: 'journey',
    text: async ({ gameId, turn, input }) => {
      const game = await load()
      const story = await storyData(gameId, turn)
      const scene = game.narrativeState(await get(gameId,game),story.arrival), cast = game.companions(scene)
      const threads = story.threads || []
      const available = availableThreads(threads,cast)
      const named = t => (input || '').includes(t.title) || (input || '').includes(game.personName(t.who))
      const recent = [...available].reverse().sort((a,b)=>Number(named(b))-Number(named(a)) || Number(!!b.opened)-Number(!!a.opened))
      const personal = recent.slice(0,2).map(t => game.personName(t.who)+' · '+t.title+'。'+
        (t.opened?'起因：'+t.origin+' 上次实际发生：'+t.fact+'。':'玩家追问人物自己的事情时，可从此处开篇。')+
        (t.next?' 未了的事：'+t.next+'。':'')+' 本场素材：'+t.prompt)
      for (const t of threads.filter(t=>t.done && named(t) && cast.some(p=>p.id===t.who || p.id===t.owner)).slice(-2))
        personal.push('已经收束的「'+t.title+'」：'+t.fact)
      return (
        '【提瓦特旅程】' +
        game.description(scene, story.trust, story.memories) + '\n'+game.castBackground(scene,input) +
        '\n'+letterPrompt(story.book,scene.place,input,game.placeName,turn)+
        (personal.length?'\n【伙伴自己的事】\n'+personal.join('\n'):'')+
        '\n当玩家把注意力给某位伙伴，从其职业、已知关系和本局的实际经历中发展她自己的难题。主线和人物故事各自等待玩家，别同时抛出多件差事。人物不在场就留待相见。未经历的材料只在玩家触及时逐步演出，不预演下一幕。'+
        '\n用简体中文扮演在场人物。让对方先接住玩家刚才的动作或话，再顺着角色自己的打算回应。遇到与眼前有关的旧约或物件时，可以自然提起。将答复原话和共同经历作为故事事实。把旅行者下一步的言行留给玩家。'
      )
    }
  })
  tavern.settlementSection({
    name: 'trust',
    text: async ({gameId,turn}) => {
      const game=await load(), previous=await storyData(gameId,turn-1)
      const state=game.narrativeState(await get(gameId,game),previous.arrival)
      const chapter=letterScene(previous.book,state.place)
      const threads=previous.threads || []
      const leads=availableThreads(threads,game.companions(state))
      return '本轮有实际抵达、信赖变化、重要记事或故事进展时合并调用一次 teyvat_trust。记事只写确实发生的事实，保留玩家的方法和条件。计划出发不能记作抵达。普通寒暄跳过。\n'+
        (chapter.events?'长篇本幕地点：'+game.placeName(chapter.place)+'。只在现场（含本轮确实抵达）已经发生下列事实时填一个回信节点：'+Object.entries(chapter.events).map(([k,v])=>k+'＝'+v).join('；')+'。':'')+
        '\n伙伴确实和玩家开始处理自己的长期难题才记人物线开篇。新证据、承诺、关系转折记推进；有实际结果才收束。填写人物、线名和记事；未收束时补下一件事。使用已有线名。普通聊天无需开线。'+
        '\n手写人物线（相关人物在场时才记录）：'+leads.filter(t=>pairs.some(p=>p.title===t.title)).map(t=>game.personName(t.who)+'／'+t.title+'／'+(!t.step?'开篇':t.step===1?'推进':'收束')).join('、')+
        '\n在途线名和当前接手人：'+threads.filter(t=>!t.done).map(t=>t.title+'／'+game.personName(t.who)).join('、')
    }
  })
  tavern.settlementTool({
    name: 'teyvat_trust',
    description: '记录本轮实际抵达地点、在场伙伴的一句共同记忆或信赖变化。可只记事。礼物已在背包中结算。',
    parameters: {
      type: 'object',
      properties: {
        抵达地点: { type: 'string' },
        人物: { type: 'string' },
        记事: { type: 'string', maxLength: 100 },
        回信节点:{type:'string',description:'本轮已实现的当前长篇节点，沿用结算说明中的名称。'},
        人物线:{type:'string',enum:['开篇','推进','收束']},
        线名:{type:'string',maxLength:24},
        下一件事:{type:'string',maxLength:90},
        变化: { type: 'number', enum: [-0.5, -0.2, 0.2, 0.5] }
      }
    },
    async execute({ gameId, turn, textVersion, arguments: args }) {
      const game = await load(),
        state = await get(gameId, game)
      const destination = game.findPlace(args.抵达地点)
      if (args.抵达地点 && !destination) return { ok: false, error: '请填写图鉴中的完整中文地点名。' }
      const previous = await storyData(gameId, turn - 1)
      const arrival = destination ? {id:destination,from:state.place,revision:state.travelRevision||0} : previous.arrival
      const scene=game.narrativeState(state,arrival)
      const id=game.companions(scene).find(p=>p.label===args.人物)?.id
      const fact = typeof args.记事 === 'string' ? args.记事.trim() : ''
      if (args.记事 !== undefined && (!fact || fact.length > 100))
        return { ok: false, error: '请用 1 至 100 个字记录本轮的共同经历。' }
      if ((args.人物 || (fact && !args.回信节点) || args.人物线 || args.变化 !== undefined) && !id)
        return { ok: false, error: '请选择在场伙伴。' }
      if (args.变化 !== undefined && ![-0.5, -0.2, 0.2, 0.5].includes(args.变化))
        return { ok: false, error: '请选择有效的信赖变化量。' }
      if (!destination && !fact && args.变化 === undefined) return { ok: false, error: '请填写本轮发生的变化。' }
      let book=previous.book, threads=previous.threads || []
      if (args.回信节点) {
        book=fact && advanceLetter(book,scene.place,args.回信节点,fact,turn)
        if (!book) return {ok:false,error:'本轮须在本幕地点完成当前节点，记事保留玩家实际所做的事。'}
      }
      if (args.人物线) {
        threads=updateThread(threads,id,args.线名,args.人物线,fact,args.下一件事,turn)
        if (!threads) return {ok:false,error:'请核对人物、当前阶段和原线名，保留已发生的事及未解的问题。'}
      }
      const trust = { ...previous.trust }
      if (id && args.变化 !== undefined) {
        const gift = game.companionTrust(state,id)
        trust[id] = Math.max(0, Math.min(5, (trust[id] || 0) + gift + args.变化)) - gift
      }
      const memories = previous.memories || []
      const updated = id && fact && !args.人物线 && !args.回信节点 ? [...memories.filter(m => m.person !== id || m.fact !== fact), { person: id, fact }].slice(-32) : memories
      await tavern.saveTurnData({ gameId, turn, textVersion, data: { trust, memories: updated, threads, ...(book?{book}:{}), ...(arrival ? { arrival } : {}) } })
      return { ok: true }
    }
  })
}
