import { createParticles, EL_COLORS } from 'silly-teyvat/battle-fx'
import {createWeaponFx} from 'silly-teyvat/battle-weapons'
import weaponCss from 'teyvat-weapon-css'

const elements = { 风:'Anemo', 火:'Pyro', 水:'Hydro', 冰:'Cryo', 雷:'Electro', 岩:'Geo', 草:'Dendro' }
const active = new WeakMap()
const cardFlights = new WeakMap()
const quake = [
  {translate:'0 0'},{translate:'3px -2px'},{translate:'-3px 2px'},
  {translate:'2px 1px'},{translate:'-1px -1px'},{translate:'0 0'}
]
const burstQuake = [
  {translate:'0 0',scale:1},{offset:.08,translate:'10px -7px',scale:1.012},{offset:.18,translate:'-11px 6px'},
  {offset:.3,translate:'8px 5px'},{offset:.44,translate:'-6px -4px'},{offset:.6,translate:'4px 2px'},
  {offset:.78,translate:'-2px -1px'},{translate:'0 0',scale:1}
]

export function stopTableEffects(board) {
  cardFlights.get(board)?.cancel()
  active.get(board)?.()
}

export function tossDice(nodes, indices) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  Array.from(nodes).forEach((die,i) => {
    if (indices && !indices.includes(i)) return
    const direction = i % 2 ? 1 : -1
    die.animate([
      {transform:'translate('+(direction*18)+'px,-24px) rotateX(160deg) rotateZ('+(direction*75)+'deg)',opacity:.25},
      {offset:.58,transform:'translateY(3px) rotateX(-22deg)',opacity:1},
      {offset:.8,transform:'translateY(-5px)'},
      {transform:'none'}
    ],{duration:450,delay:(i%4)*28,easing:'ease-out'})
  })
}

export async function playCardFlight(board,index) {
  if (!board?.isConnected || board.ownerDocument.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const card=board.querySelector(`[data-hand-index="${index}"]`)
  if (!card) return
  const from=card.getBoundingClientRect(), area=board.getBoundingClientRect()
  const art=card.querySelector('img')
  const token=art ? art.cloneNode() : board.ownerDocument.createElement('span')
  if (!art) token.textContent=card.textContent
  Object.assign(token.style,{position:'absolute',left:(from.left-area.left)+'px',top:(from.top-area.top)+'px',
    width:from.width+'px',height:from.height+'px'})
  token.className='teyvat-card-flight'
  token.setAttribute('aria-hidden','true')
  board.append(token)
  const dx=(area.width-from.width)/2-(from.left-area.left)
  const dy=area.height*.45-from.height/2-(from.top-area.top)
  cardFlights.get(board)?.cancel()
  const animation=token.animate([{opacity:.6},{offset:.67,opacity:1,transform:`translate(${dx}px,${dy}px) scale(1.26)`},
    {opacity:0,transform:`translate(${dx}px,${dy-6}px) scale(1.13)`}],{duration:220,easing:'ease-out'})
  cardFlights.set(board,animation)
  try { await animation.finished }
  catch (error) { if (error.name!=='AbortError') throw error }
  finally {
    token.remove()
    if (cardFlights.get(board)===animation) cardFlights.delete(board)
  }
}

export function exchangeText(event) {
  if (event.ward) return event.target + (event.amount > 0 ? '获得 ' : '失去 ') + Math.abs(event.amount) + ' 点护盾'
  if (event.heal) return event.target + '恢复 ' + event.amount + ' 点生命'
  return event.target + '受到 ' + event.amount + ' 点' + event.element + '伤害' +
    (event.shield ? '，护盾吸收 ' + event.shield + ' 点' : '') + (event.reaction ? '（' + event.reaction + '）' : '')
}

// Read the positions at impact time so phone rotation and scrolling keep the hit on the card.
export async function playExchange(board, events, audio, reduced, onBurst, onBeat) {
  if (!board?.isConnected || !events?.length || board.ownerDocument.hidden) return
  const doc = board.ownerDocument
  active.get(board)?.()
  const nodes = new Map(Array.from(board.querySelectorAll('[data-fighter]'), node => [node.dataset.fighter, node]))
  for (const [id,node] of nodes) node.dataset.id=id
  const hasDamage = events.some(event=>!event.heal && !event.ward)
  let canvas, fx, shake, cleanupTimer, pauseTimer, releasePause
  const artAnimations = new Set(), impactLabels = new Map()
  if (!reduced && nodes.size) {
    if (hasDamage && !doc.querySelector('style[data-teyvat-weapons]')) {
      const style=doc.createElement('style')
      style.dataset.teyvatWeapons=''
      style.textContent=weaponCss
      doc.head.append(style)
    }
    if (hasDamage) {
      board.classList.add('teyvat-weapon-fx')
      board.style.setProperty('--ch',(nodes.values().next().value.getBoundingClientRect().height || 140)+'px')
    }
    canvas = doc.createElement('canvas')
    canvas.setAttribute('aria-hidden','true')
    canvas.className='teyvat-impact-canvas'
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3'
    if (canvas.getContext('2d')) {
      board.append(canvas)
      fx = createParticles(canvas,1500000)
      fx.fit()
    }
  }
  function wait(ms) {
    return new Promise(resolve=>{
      releasePause=()=>{clearTimeout(pauseTimer);releasePause=null;resolve()}
      pauseTimer=setTimeout(releasePause,ms)
    })
  }
  function dispose() {
    if (active.get(board) !== dispose) return
    active.delete(board)
    clearTimeout(cleanupTimer)
    releasePause?.()
    doc.removeEventListener('visibilitychange',onVisibility)
    shake?.cancel()
    for (const animation of artAnimations) animation.cancel()
    for (const [unit,{label,timer}] of impactLabels) {
      clearTimeout(timer)
      label.remove()
      delete unit.dataset.impact
    }
    impactLabels.clear()
    fx?.dispose()
    canvas?.remove()
  }
  active.set(board, dispose)
  function onVisibility() { if (doc.hidden) dispose() }
  doc.addEventListener('visibilitychange',onVisibility)
  function center(node, area=board.getBoundingClientRect()) {
    const rect = node.getBoundingClientRect()
    return {x:rect.left + rect.width/2 - area.left, y:rect.top + rect.height*0.42 - area.top}
  }
  const current=()=>board.isConnected && active.get(board)===dispose && !doc.hidden
  const track = animation => {
    artAnimations.add(animation)
    animation.onfinish=()=>artAnimations.delete(animation)
  }
  const sound=audio.combat
  const weapons=createWeaponFx({dialog:board,cards:nodes,centerOf:id=>center(nodes.get(id)),particles:fx,
    sound,colors:EL_COLORS,speed:()=>1,effectsOn:()=>Boolean(fx) && current(),skipped:()=>!current()})
  try {
    for (const event of events) {
      const unit = nodes.get(event.targetId)
      if (!current()) break
      const actor = nodes.get(event.actorId), el = elements[event.element] || event.castElement || 'Physical'
      const color = EL_COLORS[el], kind = event.heal ? 'heal' : event.ward || event.shield ? 'shield' : event.reaction ? 'reaction' : 'hit'
      const fighter={id:event.actorId,side:event.actorSide,duel:event.duel,kit:{weapon:event.weapon}}
      const damage=!event.heal && !event.ward
      if (event.windup) {
        onBeat?.(event, false)
        if (!fx && onBeat) await wait(140)
      }
      if (!current()) break
      if(event.windup && event.cast==='burst'){
        onBurst?.(event.actorName,event.actorElement)
        sound.charge(el)
        if(fx && actor){
          const origin=center(actor)
          fx.charge(origin.x,origin.y,el,1.6)
          await wait(500)
        }
        if(!current())break
        sound.burstImpact(el)
        if(fx)await wait(1000*sound.lead('burstImpact'))
        if(!current())break
        weapons.burst(fighter,el,event.targetId)
      } else if(event.windup && damage){
        audio.attack(event.cast,el,event.actorSide==='enemy',event.weapon,Boolean(fx && actor))
        if(actor && event.weapon)await weapons.windup(fighter,event.cast,event.targetId,el)
        else if(fx && actor && unit && actor!==unit){
          const a=center(actor),b=center(unit), dx=(b.x-a.x)*.55,dy=(b.y-a.y)*.55,tilt=(dx>0?1:-1)*(event.cast==='normal'?14:8)
          const duration=event.cast==='normal'?520:620
          track(actor.animate([{transform:'none'},{offset:.3,transform:'translate('+(-dx*.08)+'px,'+(-dy*.08)+'px) rotate('+(-tilt*.5)+'deg) scale(1.08)'},
            {offset:.62,transform:'translate('+dx+'px,'+dy+'px) rotate('+tilt+'deg) scale(1.14)'},{transform:'none'}],
            {duration,easing:'cubic-bezier(.3,.1,.3,1)'}))
          await wait(duration*.6)
        }
      }
      if(actor && unit && event.cast && event.weapon && damage && current())await weapons.strike(fighter,event.cast,[event.targetId],el,event.cast==='burst')
      if (!current()) break
      onBeat?.(event, true)
      const area = unit && (fx || damage) ? board.getBoundingClientRect() : null
      const impact = area ? center(unit,area) : null
      if (damage) audio.hit({element:el,amount:event.amount,crit:event.crit,reaction:event.reactionKey,party:event.side==='party',
        big:event.cast==='burst',pan:impact ? (impact.x/Math.max(1,area.width)-.5)*1.4 : 0})
      else audio.cue(kind)
      if (!unit) continue
      if (fx) {
        const {x,y} = impact
        if (event.cast === 'burst') fx.burst(el,{origin:actor ? center(actor,area) : {x,y},targets:[impact]})
        if (kind === 'heal') fx.heal(x,y)
        else if (kind === 'shield') fx.shield(x,y)
        if (!event.heal && !event.ward && event.amount) {
          if (el === 'Physical' && !event.weapon) fx.slash(x,y,color)
          fx.impact(x,y,el,(event.crit ? 1.4 : 1)*(event.cast==='burst'?1.5:1))
        }
        if (event.reaction) fx.sparkle(x,y,color)
      }
      if (!event.heal && !event.ward) {
        const big=event.cast==='burst'
        if (fx) {
          shake?.cancel()
          const surface = board.id==='table' ? board.querySelector('#actors') || board : board
          shake=surface.animate(big?burstQuake:quake,{duration:big?620:260,easing:big?'cubic-bezier(.2,.7,.3,1)':'linear'})
        }
        const art=unit.querySelector('img') || unit
        if(fx)track(art.animate(big ? [{transform:'scale(1.08)',filter:'brightness(2.4) saturate(.3)'},{offset:.12,transform:'translate(-10px,4px) rotate(-3deg) scale(1.04)'},{offset:.3,transform:'translate(9px,-3px) rotate(2deg)'},{offset:.5,transform:'translate(-5px,2px)'},{offset:.7,transform:'translateX(3px)'},{transform:'none'}]
          : [{transform:'none'},{offset:.15,transform:'translateX(-6px) rotate(-1.5deg)'},{offset:.35,transform:'translateX(5px) rotate(1deg)'},{offset:.55,transform:'translateX(-3px)'},{offset:.75,transform:'translateX(2px)'},{transform:'none'}],
          {duration:big?560:380,easing:big?'cubic-bezier(.2,.8,.3,1)':'ease'}))
      }
      unit.dataset.impact = kind
      const previous = impactLabels.get(unit)
      if (previous) { clearTimeout(previous.timer); previous.label.remove() }
      const label = doc.createElement('span')
      label.className = 'impact'
      label.dataset.kind = kind
      const amount = event.ward ? '盾 ' + (event.amount > 0 ? '+' : '−') + Math.abs(event.amount) :
        (event.heal ? '+' : '−') + event.amount + (event.shield ? ' · 盾 −' + event.shield : '')
      label.textContent = (event.reaction ? event.reaction + ' ' : '') + amount
      unit.append(label)
      const life = unit.querySelector('[data-life]')
      if (life && Number.isFinite(event.hpAfter)) life.textContent = event.hpAfter
      const timer=setTimeout(() => {label.remove();delete unit.dataset.impact;impactLabels.delete(unit)},850)
      impactLabels.set(unit,{label,timer})
      if (fx || onBeat) await wait(fx ? (event.cast==='burst' ? 330 : 200) : 120)
    }
  } finally {
    if (current()) cleanupTimer=setTimeout(dispose,850)
    else dispose()
  }
}
