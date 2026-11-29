import {letterPrompt,letterScene,advanceLetter,currentLetter} from './letters.mjs'
import {campaignActions,campaignInputActions,campaignNotes,campaignPrompt} from './campaign.mjs'
import {availableThreads,updateThread,pairs} from './threads.mjs'
import {acceptsCommission,asksForCommission,commissionProgress,declinesCommission,roamingArrival,roamingArrivalFromOpening,roamingCommissionOffer,roamingDirection,roamingDuelOffer,roamingDuelReceipt,roamingPressure,roamingSpeakers} from './roaming.mjs'
import {advanceRoamingPlot,plotJournal,plotPerformance,plotPrompt,plotSceneForInput} from './roaming-plot.mjs'
import {cgActionOccurs,cgCast,effectiveCgRule,plotCgIds} from './stage-cg.mjs'
import {readFile} from 'node:fs/promises'

export const name = 'dsh-card-silly-teyvat'
export const inject = ['tavern']
const invitationKinds = ['duel', 'outing', 'commission']

export function apply(ctx) {
  const tavern = ctx.tavern
  const pending = new Map()
  let gamePromise
  const load = () => gamePromise ||= import('./journey.mjs')
  let scenesPromise
  let roamingIndexPromise
  const roamingIndex = () => roamingIndexPromise ||= readFile(new URL('./assets/roaming-index.json',import.meta.url),'utf8')
    .then(JSON.parse).catch(error => { if (error.code === 'ENOENT') return {speakers:{},lore:{}}; throw error })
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
  async function roamingPlace(gameId,game,state,turn,story,previous,reply) {
    const recorded = story.roamingPlace
    const revision = state.travelRevision || 0
    if (recorded && recorded.turn===turn) return recorded.revision===revision ? recorded.id : state.place
    if (turn<=1) return state.place
    if (!previous) {
      [[reply],previous] = await Promise.all([
        tavern.getHistory({gameId,from:turn,to:turn}),storyData(gameId,turn-1)
      ])
    }
    const last = previous.roamingPlace
    const place = last?.revision===revision ? last.id : state.place
    const text = reply?.rawText || reply?.text
    return roamingArrival(text,game.findPlace) ||
      roamingArrivalFromOpening(text,reply?.input,game.roamingLocations(place,reply?.input),game.findPlace) || place
  }
  async function roamingDuelCue(gameId,game,state,head) {
    if (head.greeting || !head.settled || head.busy) return null
    const previous = state.roamingDuel
    if (previous?.textVersion===head.textVersion && previous.turn===head.turn) {
      return previous.outcome ? null : {...previous,kind:'duel',roaming:true,resume:true}
    }
    if (state.battle) return null
    const reply = await tavern.getTurn({gameId,turn:head.turn})
    const offer = roamingDuelOffer(reply?.rawText || reply?.text)
    if (!offer || !Object.hasOwn((await roamingIndex()).speakers,offer.label)) return null
    const person = game.roamingDuelOpponent(offer.label)
    return person ? {kind:'duel',roaming:true,person,...offer,turn:head.turn,textVersion:head.textVersion} : null
  }
  function recordRoamingDuel(game,state,head) {
    const {rival,place,outcome,round,finalHit} = state.lastDuel
    const result = {person:rival,label:game.personName(rival),place,outcome,round,finalHit,
      finishedAt:head.turn,finishedVersion:head.textVersion}
    state.lastDuel.roamingReported = true
    state.roamingDuelResult = result
    return result
  }
  function namedCommission(input,state,game) {
    if (!asksForCommission(input) || declinesCommission(input) || state.commission || state.battle) return null
    const matches = game.mapCommissions(state).filter(job=>input.includes(job.label))
    return matches.length===1 ? {...matches[0],map:true} : null
  }
  tavern.onTurnSettled(async ({gameId,turn,textVersion,greeting})=>{
    if (greeting) return
    const game = await load()
    const state = await get(gameId,game)
    if (!state.roaming) return
    const [story,previous,[reply]] = await Promise.all([
      storyData(gameId,turn),storyData(gameId,turn-1),tavern.getHistory({gameId,from:turn,to:turn})
    ])
    const id = await roamingPlace(gameId,game,state,turn,story,previous,reply)
    const fromPlace = await roamingPlace(gameId,game,state,turn-1,previous)
    const text = reply?.rawText || reply?.text
    const input = reply?.input
    const selected = namedCommission(input,state,game)
    const offered = selected || previous.roamingCommissionOffer
    const eligible = offered && (offered.map ? game.mapCommissions(state).some(job=>!job.active && job.id===offered.id)
      : game.roamingCommission({...state,place:fromPlace})?.id===offered.id)
    const accept = eligible && acceptsCommission(input,offered,!offered.map && previous.roamingCommissionFresh!==false)
    let action
    if (accept) action = {type:'accept-map-commission',id:offered.id}
    else if (state.commission && !state.battle) {
      if (/^(?:我(?:们)?(?:把|要|就)?|还是|那就)?(?:放回|取消)(?:这份|这张|这单|当前|手上这份)?(?:委托|差事)/u.test(input || '') &&
        !/[?？]|如果|暂时不|先不/u.test(input)) action = {type:'cancel-commission'}
      else if (!state.commissionCard) {
        action = commissionProgress(input,text,id===state.commission)
        if (action?.type==='report-commission' && !state.commissionClue) action = undefined
      }
    }
    if (action) {
      // Ignore a proposal already applied by a same-turn retry or superseded by a map action.
      await act({gameId,revision:state.revision,action})
        .catch(error=>{ if (error.message!=='旅程已在另一处更新，请刷新面板。') throw error })
    }
    const freshOffer = !offered?.map && !action && !declinesCommission(input) && asksForCommission(input) &&
      !game.reportedCommission(state,input)
      ? roamingCommissionOffer(text,game.roamingCommission({...state,place:id})) : null
    const offer = freshOffer || (!action && eligible && (offered.map || game.localRegion(id)===game.localRegion(fromPlace)) &&
      !declinesCommission(input) ? offered : null)
    const priorPlot = previous.roamingPlot ?? state.roamingPlot
    const roamingPlot = advanceRoamingPlot(priorPlot,{input:reply?.input,text,place:id,fromPlace,placeName:game.placeName})
    const performance = plotPerformance(priorPlot,roamingPlot,id)
    const matches = plotCgIds.filter(cgId=>cgActionOccurs(cgId,text))
    let cg
    if (matches.length) {
      const catalog = await scenes()
      const local = {...state,place:id}
      cg = matches.find(cgId=>{
        const scene = catalog?.rules[cgId]
        if (!scene) return false
        const rule = effectiveCgRule(state,scene,cgId)
        const cast = cgCast(text,[...new Set([scene.owner,...rule.characters])].map(person=>[person,game.personName(person)]))
        return game.sceneConditionHolds(local,previous.trust || {},scene,rule,cast)
      })
    }
    await tavern.saveTurnData({gameId,turn,textVersion,data:{
      ...story,roamingPlace:{id,turn,revision:state.travelRevision || 0},roamingPlot,roamingCommissionOffer:offer,roamingCommissionFresh:Boolean(freshOffer),
      roamingSpeakers:roamingSpeakers(text).slice(0,8),
      roamingPlotPerformance:cg ? {...performance,cg} : performance
    }})
  })
  function sceneEntry(catalog,id) {
    if (!catalog || typeof id !== 'string' || !Object.hasOwn(catalog.rules,id)) throw Error('找不到这张场景插画。')
    return catalog.rules[id]
  }
  tavern.handle(name + '/cg-settings',async ({gameId,id}) => {
    const [game,catalog] = await Promise.all([load(),scenes()])
    const scene = sceneEntry(catalog,id), state = await get(gameId,game), rule = effectiveCgRule(state,scene,id)
    const {turn} = await tavern.getTurnState({gameId})
    const story = await storyData(gameId,turn)
    const current = state.roaming ? {...state,place:await roamingPlace(gameId,game,state,turn,story)} : game.narrativeState(state,story.arrival)
    const [reply] = state.roaming && turn > 0 ? await tavern.getHistory({gameId,from:turn,to:turn}) : []
    const cast = state.roaming ? cgCast(reply?.rawText || reply?.text,rule.characters.map(id=>[id,game.personName(id)])) : undefined
    return {revision:state.revision,...rule,
      eligible:(!state.roaming || cgActionOccurs(id,reply?.rawText || reply?.text)) &&
        game.sceneConditionHolds(current,story.trust || {},scene,rule,cast),
      characters:game.sceneCharacterNames(rule.characters),places:game.sceneConditionOptions()}
  })
  tavern.stageCgPolicy?.({exclude:async ({gameId,turn,text,input}) => {
    const catalog = await scenes()
    if (!catalog) return []
    const game = await load(), state = await get(gameId,game)
    const story = await storyData(gameId,Math.max(0,(Number(turn)||0)-1))
    const previousTurn = Math.max(0,(Number(turn)||0)-1)
    const previousPlace = state.roaming ? await roamingPlace(gameId,game,state,previousTurn,story) : null
    const current = state.roaming
      ? {...state,place:roamingArrival(text,game.findPlace) ||
          roamingArrivalFromOpening(text,input,game.roamingLocations(previousPlace,input),game.findPlace) || previousPlace}
      : game.narrativeState(state,story.arrival)
    const rows = Object.entries(catalog.rules).map(([id,scene])=>[id,scene,effectiveCgRule(state,scene,id)])
    const ids = new Set(rows.flatMap(([,scene,rule])=>[scene.owner,...rule.characters]))
    const cast = state.roaming ? cgCast(text,[...ids].map(id=>[id,game.personName(id)])) : undefined
    return rows.flatMap(([id,scene,rule])=>{
      return cgActionOccurs(id,text) &&
        game.sceneConditionHolds(current,story.trust || {},scene,rule,cast) ? [] : [{packId:catalog.packId,assetId:id}]
    })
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
  tavern.handle(name + '/view', async ({ gameId, table, atlas }) => {
    const game = await load()
    const headPromise = tavern.getTurnState({gameId})
    const [state,head,record] = await Promise.all([get(gameId,game),headPromise,
      headPromise.then(({turn})=>turn>0 ? tavern.readTurnData({gameId,turn}) : null)])
    const story = record?.data || {}
    if (state.roaming) {
      const [place,duelCue] = await Promise.all([
        roamingPlace(gameId,game,state,head.turn,story),
        table && !state.battle ? roamingDuelCue(gameId,game,state,head) : null
      ])
      const local = {...state,place}
      return {...game.project(local),duelCue,...(atlas ? {mapCommissions:game.mapCommissions(local)} : {})}
    }
    const campaign = state.campaign
    const saved = story.campaignNote
    let note = saved?.action && record.turn!==head.turn ? {...saved,action:undefined} : saved
    if (head.settled && head.turn>campaign?.stageTurn && !note?.action) {
      const candidates = campaignInputActions(campaign)
      if (candidates.length) {
        // Default DSHT settings may skip model settlement. Offer one confirmation for clear input.
        const [row] = await tavern.getHistory({gameId,from:head.turn,to:head.turn})
        const clauses = row?.input?.split(/[，,。！？!?；;\n]/u).map(line=>line.trim()) || []
        const matches = candidates.filter(({pattern})=>clauses.some(line=>pattern.test(line)))
        if (matches.length===1) note = {id:campaign.next,facts:campaignNotes(campaign,note),action:matches[0].id}
      }
    }
    return game.project(state, story.trust, story.arrival, story.memories, story.book, story.threads, note)
  })
  tavern.handle(name + '/travel-status',async ({gameId})=>{
    const game = await load()
    const [state,{turn},playerName] = await Promise.all([get(gameId,game),tavern.getTurnState({gameId}),tavern.getPlayerName({gameId})])
    const place = state.roaming ? await roamingPlace(gameId,game,state,turn,await storyData(gameId,turn)) : state.place
    const identity = state.roamingIdentity ?? (await tavern.getTurn({gameId,turn:1}))?.variables?.stat_data?.teyvat_roaming_identity
    return {...game.travelStatus({...state,place}),placeId:place,playerName,
      identity:typeof identity==='string' ? identity : ''}
  })
  tavern.handle(name + '/scene-reply', async ({gameId,turn,textVersion}) => {
    const reply = await tavern.getTurn({gameId,turn})
    return reply?.textVersion === textVersion ? reply.text : null
  })
  tavern.handle(name + '/plot-journal', async ({gameId}) => {
    const game = load()
    const headRequest = tavern.getTurnState({gameId})
    const [state,head,story] = await Promise.all([game.then(value=>get(gameId,value)),headRequest,
      headRequest.then(({turn})=>storyData(gameId,turn))])
    if (!state.roaming) return null
    const runtime = await game
    const place = await roamingPlace(gameId,runtime,state,head.turn,story)
    return {...plotJournal(story.roamingPlot ?? state.roamingPlot,runtime.placeName,place),busy:head.busy || Boolean(state.battle)}
  })
  tavern.handle(name + '/scene-history', async ({gameId,scene}) => {
    const game = await load()
    const [state, head] = await Promise.all([get(gameId,game),tavern.getTurnState({gameId})])
    const book = state.campaign
    if (!book || typeof scene !== 'string' || book.next !== scene || book.paused ||
      !Number.isInteger(book.stageTurn)) return []
    const spans = [...(book.stageSpans || []),[book.stageTurn+1,head.turn]]
    const ranges = []
    let remaining = 8
    let through = head.turn
    for (const [first,last] of spans.toReversed()) {
      const to = Math.min(last,through)
      if (first > to) continue
      const from = Math.max(first,to-remaining+1)
      ranges.unshift({from,to})
      through = from-1
      remaining -= to-from+1
      if (!remaining) break
    }
    const rows = (await Promise.all(ranges.map(range=>tavern.getHistory({gameId,...range})))).flat()
    return rows.filter(row=>row.input?.trim() && row.text?.trim()).map(({turn,input,text})=>({turn,input,text}))
  })
  async function roundCues({gameId,turn}) {
    const head = await tavern.getTurnState({gameId})
    if (!Number.isInteger(turn) || turn < 1 || turn !== head.turn || head.generating) return {}
    const ready = head.settled && !head.busy
    const game = await load()
    const [state, record] = await Promise.all([get(gameId,game),tavern.readTurnData({gameId,turn})])
    const current = record?.turn===turn && record.textVersion===head.textVersion ? record.data : null
    if (state.roaming) {
      const plot = current?.roamingPlotPerformance
      const duel = ready ? await roamingDuelCue(gameId,game,state,head) : null
      const offer = ready && current?.roamingCommissionOffer
      const available = offer && game.roamingCommission({...state,place:await roamingPlace(gameId,game,state,turn,current)})
      const commission = offer && current.roamingCommissionFresh!==false && available?.id===offer.id
        ? {kind:'roamingCommission',...offer,textVersion:head.textVersion} : null
      if (!current && !head.greeting && !duel) return {primary:{plotPending:true}}
      const action = duel || commission
      return {primary:plot ? {...action,textVersion:head.textVersion,plot} : action}
    }
    if (!ready || state.battle) return {}
    const cues = {}
    const {textVersion} = head
    if (game.availableCommission(state)) cues.commission = {kind:'commission',textVersion}
    if (state.campaign?.next || head.greeting) cues.story = {kind:'story',opening:!state.campaign,textVersion}
    let cue = current?.cue
    if (cue?.kind === 'commission') return cues
    if (!cue && head.greeting && !state.lakePractice) {
      const [greeting] = await tavern.getHistory({gameId,from:turn,to:turn})
      const opening = game.authoredOpening(greeting?.rawText || greeting?.text)
      if (opening?.person === 'Klee' && state.place === opening.place) cue = {kind:'duel',person:opening.person}
    }
    if (!cue) return cues
    const actor = game.companions(state).find(person=>person.id===cue.person)
    if (actor) cues.primary = {kind:cue.kind,person:actor.id,label:actor.label,textVersion}
    return cues
  }
  tavern.handle(name + '/round-cues', roundCues)
  tavern.handle(name + '/cue', async args => {
    const key = ['story','commission'].includes(args.kind) ? args.kind : 'primary'
    return (await roundCues(args))[key] ?? null
  })
  async function act({ gameId, revision, action }) {
    // Compare against disk inside the per-session queue, including after reload.
    const write = (pending.get(gameId) || Promise.resolve())
      .catch(() => {})
      .then(async () => {
        const game = await load()
        const [state,head] = await Promise.all([get(gameId,game),tavern.getTurnState({gameId})])
        if (state.revision !== revision) throw Error('旅程已在另一处更新，请刷新面板。')
        const campaign = state.campaign
        const changesScene = action?.type === 'campaign-start' || action?.type === 'campaign-advance'
          || action?.type === 'campaign-focus' && state.campaign?.paused !== action.paused
        if (changesScene && head.busy) throw Error('请等当前一轮演完，再调整主线场景。')
        const story = await storyData(gameId, head.turn)
        if (state.roaming) state.place = await roamingPlace(gameId,game,state,head.turn,story)
        if (action?.type==='roaming-duel-report') {
          if (!state.roaming || state.battle || !state.lastDuel?.outcome) throw Error('找不到可以带回舞台的牌局。')
          if (!state.lastDuel.roamingReported) {
            // Older saves may already carry a contextual result for the same finished game.
            const previous = state.roamingDuel
            if (previous?.outcome && previous.person===state.lastDuel.rival && previous.outcome===state.lastDuel.outcome &&
              previous.round===state.lastDuel.round && previous.place===state.lastDuel.place && previous.finishedAt===head.turn) {
              state.lastDuel.roamingReported = true
            } else recordRoamingDuel(game,state,head)
            state.revision++
            await tavern.saveGameData({gameId,data:state})
          }
          return game.project(state)
        }
        if (action?.type==='roaming-duel') {
          const cue = state.roaming && await roamingDuelCue(gameId,game,state,head)
          if (!cue || cue.resume || cue.person!==action.id || cue.textVersion!==action.textVersion)
            throw Error('这轮的牌局邀约已变化，请回舞台继续。')
          state.roamingDuel = {person:cue.person,label:cue.label,turn:cue.turn,textVersion:cue.textVersion,place:state.place}
        }
        const wasDuel = state.battle?.round?.state.duel ?? state.battle?.state?.duel
        const storyBattle = wasDuel && state.roamingDuel && !state.roamingDuel.outcome
        if (action?.type === 'cg-condition') {
          sceneEntry(await scenes(),action.id)
          action = {...action,rule:game.normalizeSceneCondition(action.rule)}
        }
        game.act(state, action, story.trust, story.book, story.campaignNote)
        if (state.roaming && wasDuel && !state.battle && state.lastDuel) {
          const result = recordRoamingDuel(game,state,head)
          if (storyBattle && result.person===state.roamingDuel.person)
            state.roamingDuel = {...state.roamingDuel,outcome:result.outcome,round:result.round,finishedAt:head.turn,finalHit:result.finalHit}
        }
        const nextCampaign = state.campaign
        if (head.busy && campaign?.paused!==nextCampaign?.paused) throw Error('请等当前一轮演完，再离开主线地点。')
        if (nextCampaign?.paused && !campaign?.paused && Number.isInteger(campaign?.stageTurn) && campaign.stageTurn<head.turn)
          nextCampaign.stageSpans = [...(campaign.stageSpans || []),[campaign.stageTurn+1,head.turn]].slice(-8)
        if (changesScene && nextCampaign?.next && !nextCampaign.paused) nextCampaign.stageTurn = head.turn
        await tavern.saveGameData({ gameId, data: state })
        return game.project(state, story.trust, story.arrival, story.memories, story.book, story.threads, story.campaignNote)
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
  tavern.promptSection({name:'roaming-direction',text:async ({gameId})=>
    (await get(gameId,await load())).roaming ? '【提瓦特漫游】\n'+roamingDirection : ''})
  tavern.turnSection({
    name: 'journey',
    position: 'last',
    text: async ({ gameId, turn, input }) => {
      const game = await load()
      const [state,story] = await Promise.all([get(gameId,game),storyData(gameId,turn)])
      if (state.roaming) {
        const place = await roamingPlace(gameId,game,state,turn,story)
        const locations = game.roamingLocations(place,input)
        const pressure = roamingPressure(game.localRegion(place))
        const {speakers,lore} = await roamingIndex()
        const previous = await storyData(gameId,turn-1)
        const progress = previous.roamingPlot ?? state.roamingPlot
        const plot = plotPrompt(progress,input,game.placeName(place),game.placeName)
        const current = plot ? plotSceneForInput(progress,input) : null
        const named = input ? Object.keys(speakers).filter(person=>input.includes(person)) : []
        const destinations = input ? locations.filter(location=>input.includes(location)).slice(0,3) : []
        const recentVoices = previous.roamingPlace?.id===place && previous.roamingPlace.revision===(state.travelRevision || 0)
          ? previous.roamingSpeakers || [] : []
        const knownVoices = recentVoices.filter(person=>Object.hasOwn(speakers,person))
        const people = [...new Set([...named,...destinations.flatMap(location=>game.roamingResidents(game.findPlace(location))),
          ...(current ? [current.speaker,...(current.cast || [])] : []),
          ...knownVoices,...game.roamingResidents(place)])].slice(0,8)
        const roster = people.flatMap(person=>{
          if (!Object.hasOwn(speakers,person)) return []
          const {id,emotions} = speakers[person]
          return [id+'|'+person+'  表情：'+emotions.join('、')]
        })
        const placeName = game.placeName(place)
        const grounded = [...new Set([placeName,...destinations,...people.slice(0,4)])]
          .filter(label=>Object.hasOwn(lore,label)).map(label=>label+'：'+lore[label])
        const duel = state.roamingDuelResult || state.roamingDuel
        const result = duel?.outcome && duel.finishedAt+1===turn && await tavern.getTurn({gameId,turn:duel.finishedVersion ? duel.finishedAt : duel.turn})
        const receipt = result && result.textVersion===(duel.finishedVersion || duel.textVersion)
          ? '\n'+roamingDuelReceipt(duel,game.placeName(duel.place)) : ''
        const openingIdentity = state.roamingIdentity ??
          (await tavern.getTurn({gameId,turn:1}))?.variables?.stat_data?.teyvat_roaming_identity
        const identity = typeof openingIdentity==='string' ? openingIdentity : ''
        const playerName = typeof openingIdentity==='string' ? await tavern.getPlayerName({gameId}) : ''
        const selected = namedCommission(input,state,game)
        const offered = selected || previous.roamingCommissionOffer
        const commission = offered?.map
          ? game.mapCommissions(state).find(job=>!job.active && job.id===offered.id)
          : (asksForCommission(input) || offered) && game.roamingCommission({...state,place})
        const confirms = commission && offered?.id===commission.id &&
          acceptsCommission(input,offered,!offered.map && previous.roamingCommissionFresh!==false)
        const completedJob = asksForCommission(input) && game.reportedCommission(state,input)
        const commissionTalk = completedJob ? '\n【协会档案】'+game.placeName(completedJob)+
          '的委托已交付。让在场人说明进度或查到的回执。' : confirms
          ? '\n【协会答复】玩家已明确接下'+commission.label+'的委托。按现场回应登记，交代已有的缘由和路线；何时出发由玩家决定。'
          : commission && offered?.id===commission.id
            ? '\n【'+(offered.map?'地图上的协会告示':'待答复的协会委托')+'】'+commission.label+'：'+commission.lead+'。如果玩家问细节或商量，接着谈，保持尚未登记。只让实际在场的人回答。'
            : commission && asksForCommission(input)
              ? '\n【协会备选委托】'+commission.label+'：'+commission.lead+
                '。如果凯瑟琳确实当面邀请玩家接下这件事，让她在对白里说清地点与缘由，然后另起一行写〔协会委托：'+commission.label+'〕。在其他地方可以听见相关传闻。'
              : ''
        return '【漫游现场】\n确认的地点：'+placeName+'。简短动作也要交代可用的发现、现场反应和实际变化。只观察时，保持玩家原来的站位。角色可以开条件，实际交付、付款与承诺等玩家明说。'+
          (playerName?'\n本局玩家称呼：'+JSON.stringify(playerName)+'。按角色实际知道的称呼对话。':'')+
          (identity?'\n玩家开局自述的身份或来历：'+JSON.stringify(identity)+'。作为这局的角色背景，是否向当地人透露由玩家决定。':'')+
          (pressure?'\n当地背景，按本局时序和玩家关心的事取用：'+pressure:'')+
          '\n舞台地点名：'+[...new Set([placeName,...locations,...(current ? [game.placeName(current.place)] : [])])].join('、')+'。从玩家最后实际行动或说话的地标开场。若地点变了，先单独写一行〔抵达：完整地点名〕，再写现场。'+
          (grounded.length?'\n本轮参考资料，以实际到场和经历为准。\n'+grounded.join('\n'):'')+
          (knownVoices.length?'\n上一轮在此地曾发言：'+knownVoices.join('、')+'。继续回应称呼和前情，按已经演出的进退场决定谁仍在这里。':'')+
          (plot?'\n'+plot:'')+
          game.commissionPrompt({...state,place},input)+
          commissionTalk+
          receipt+
          (roster.length?'\n本轮可能遇到的人物。按实际到场情况使用。每次开口单独写成一条舞台气泡，用下面的标识和人名，格式 @bubble:标识|人名|表情|[台词]。较长的交谈按自然停顿分行，留给玩家回应。\n'+roster.join('\n'):'')
      }
      const campaign = campaignPrompt(state.campaign,game.placeName,story.campaignNote)
      if (campaign) return campaign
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
        game.commissionPrompt(state,input) +
        '\n'+letterPrompt(currentLetter(state.letter,story.book),scene.place,input,game.placeName,turn)+
        (personal.length?'\n【伙伴自己的事】\n'+personal.join('\n'):'')+
        '\n当玩家把注意力给某位伙伴，从其职业、已知关系和本局的实际经历中发展她自己的难题。主线和人物故事各自等待玩家，别同时抛出多件差事。人物不在场就留待相见。未经历的材料只在玩家触及时逐步演出，不预演下一幕。'+
        '\n用简体中文扮演在场人物。让对方先接住玩家刚才的动作或话，再顺着角色自己的打算回应。遇到与眼前有关的旧约或物件时，可以自然提起。将答复原话和共同经历作为故事事实。把旅行者下一步的言行留给玩家。'
      )
    }
  })
  tavern.compactionSection({name:'roaming-continuity',text:async ({gameId})=>{
    if (!(await get(gameId,await load())).roaming) return ''
    return '保留玩家亲自交代的称谓和来历、最近确实抵达的地点和在场人物。记下正在处理的事及其现状，包括随身的重要物件、尚待履行的承诺、约定的报酬和已经发生的结果。保留改变本局局势的证据、关系与时间顺序。区分玩家放下的线索、旁人转述的消息和已核实的事实。'
  }})
  tavern.settlementSection({
    name: 'trust',
    text: async ({gameId,turn}) => {
      const game=await load()
      const [stored,previous]=await Promise.all([get(gameId,game),storyData(gameId,turn-1)])
      if (stored.roaming) return ''
      if (stored.campaign?.next && !stored.campaign.paused) {
        const routes = campaignActions(stored.campaign)
        return '本轮在「循迹提瓦特」。如有新线索、实际行动及其结果、达成的约定或关系转折，调用一次 teyvat_trust，fact 用 100 字以内记录已经发生的事。'+
          (routes.length ? '\n玩家本轮明确决定下列行动时，同时写 campaign_action，只填对应 ID：'+routes.map(action=>action.id+'='+action.label).join('；')+'。否定、猜测或 NPC 的提议都不算决定。换景的结果尚未发生；若没有已经发生的事实，可以只填 campaign_action。' : '')+
          '闲聊时跳过。'
      }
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
    enabledFor:async ({gameId})=>!(await get(gameId,await load())).roaming,
    description: '记录本轮实际抵达、记忆、信赖变化或末尾明确邀约。编年可记录见闻和待玩家确认的舞台行动。',
    parameters: {
      type: 'object',
      properties: {
        destination: { type: 'string', description:'本轮实际抵达的完整中文地点名。' },
        character: { type: 'string', description:'在场伙伴的中文名字。' },
        invitation: {type:'string',enum:invitationKinds,description:'轮末明确邀请现在打牌、同行或做当地委托。'},
        invitation_character: {type:'string',description:'发出邀约的在场伙伴的完整中文名字。'},
        fact: { type: 'string', maxLength: 100, description:'本轮确实发生的经历。' },
        campaign_action:{type:'string',description:'编年中由玩家明确提出、待玩家确认的当前舞台行动 ID。'},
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
      if (state.campaign?.next && !state.campaign.paused) {
        const fact = typeof args.fact==='string' ? args.fact.trim() : ''
        const action = args.campaign_action
        if ((args.fact !== undefined && (!fact || fact.length>100)) || (!fact && !action) ||
          (action !== undefined && !campaignActions(state.campaign).some(item=>item.id===action)) ||
          Object.keys(args).some(key=>key!=='fact' && key!=='campaign_action'))
          return {ok:false,error:'请记录 1 至 100 字的实际见闻，或填写当前可确认的舞台行动。'}
        const {cue,campaignNote,...previous} = await storyData(gameId,turn-1)
        const notes = campaignNotes(state.campaign,campaignNote)
        const facts = fact ? [...notes.filter(note=>note!==fact),fact].slice(-3) : notes
        await tavern.saveTurnData({gameId,turn,textVersion,data:{...previous,campaignNote:{id:state.campaign.next,facts,action}}})
        return {ok:true}
      }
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
      await tavern.saveTurnData({ gameId, turn, textVersion, data: { trust, memories: updated, threads, ...(book?{book}:{}), ...(arrival ? { arrival } : {}), ...(cue ? {cue} : {}), ...(previous.campaignNote ? {campaignNote:previous.campaignNote} : {}) } })
      return { ok: true }
    }
  })
}
