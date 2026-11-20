import { createParticles, EL_COLORS } from 'silly-teyvat/battle-fx'
import {createWeaponFx} from 'silly-teyvat/battle-weapons'
import weaponCss from 'teyvat-weapon-css'

const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
const elements = { 风:'Anemo', 火:'Pyro', 水:'Hydro', 冰:'Cryo', 雷:'Electro', 岩:'Geo', 草:'Dendro' }
const active = new WeakMap()

export function exchangeText(event) {
  if (event.ward) return event.target + (event.amount > 0 ? '获得 ' : '失去 ') + Math.abs(event.amount) + ' 点护盾'
  if (event.heal) return event.target + '恢复 ' + event.amount + ' 点生命'
  return event.target + '受到 ' + event.amount + ' 点' + event.element + '伤害' +
    (event.shield ? '，护盾吸收 ' + event.shield + ' 点' : '') + (event.reaction ? '（' + event.reaction + '）' : '')
}

// Read the positions at impact time so phone rotation and scrolling keep the hit on the card.
export async function playExchange(board, events, audio, reduced, onBurst) {
  if (!board || !events?.length) return
  active.get(board)?.()
  const nodes = new Map(Array.from(board.querySelectorAll('[data-fighter]'), node => [node.dataset.fighter, node]))
  for (const [id,node] of nodes) node.dataset.id=id
  if (!board.ownerDocument.querySelector('style[data-teyvat-weapons]')) {
    const style=board.ownerDocument.createElement('style')
    style.dataset.teyvatWeapons=''
    style.textContent=weaponCss
    board.ownerDocument.head.append(style)
  }
  board.classList.add('teyvat-weapon-fx')
  board.style.setProperty('--ch',(nodes.values().next().value?.getBoundingClientRect().height || 140)+'px')
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden','true')
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3'
  let fx
  if (!reduced && !document.hidden && canvas.getContext('2d')) {
    board.append(canvas)
    fx = createParticles(canvas)
    fx.fit()
  }
  function dispose() {
    fx?.dispose()
    canvas.remove()
    if (active.get(board) === dispose) active.delete(board)
  }
  active.set(board, dispose)
  function center(node) {
    const area = board.getBoundingClientRect(), rect = node.getBoundingClientRect()
    return {x:rect.left + rect.width/2 - area.left, y:rect.top + rect.height*0.42 - area.top}
  }
  const current=()=>board.isConnected && active.get(board)===dispose && !document.hidden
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
          actor.animate([{transform:'none'},{offset:.3,transform:'translate('+(-dx*.08)+'px,'+(-dy*.08)+'px) rotate('+(-tilt*.5)+'deg) scale(1.08)'},
            {offset:.62,transform:'translate('+dx+'px,'+dy+'px) rotate('+tilt+'deg) scale(1.14)'},{transform:'none'}],
            {duration,easing:'cubic-bezier(.3,.1,.3,1)'})
          await wait(duration*.6)
        }
      }
      if(actor && unit && event.cast && event.weapon && damage && current())await weapons.strike(fighter,event.cast,[event.targetId],el,event.cast==='burst')
      if (!board.isConnected || active.get(board) !== dispose || document.hidden) break
      if (damage) audio.hit({element:el,amount:event.amount,crit:event.crit,reaction:event.reactionKey,party:event.side==='party',
        big:event.cast==='burst',pan:unit ? (center(unit).x/Math.max(1,board.clientWidth)-.5)*1.4 : 0})
      else audio.cue(kind)
      if (!unit) continue
      if (fx) {
        const {x,y} = center(unit)
        if (event.cast === 'burst') fx.burst(el,{origin:actor ? center(actor) : {x,y},targets:[{x,y}]})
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
          board.classList.remove('gb-quake','gb-quake-big')
          void board.offsetWidth
          board.classList.add(big?'gb-quake-big':'gb-quake')
        }
        const art=unit.querySelector('img') || unit
        if(fx)art.animate(big ? [{transform:'scale(1.08)',filter:'brightness(2.4) saturate(.3)'},{offset:.12,transform:'translate(-10px,4px) rotate(-3deg) scale(1.04)'},{offset:.3,transform:'translate(9px,-3px) rotate(2deg)'},{offset:.5,transform:'translate(-5px,2px)'},{offset:.7,transform:'translateX(3px)'},{transform:'none'}]
          : [{transform:'none'},{offset:.15,transform:'translateX(-6px) rotate(-1.5deg)'},{offset:.35,transform:'translateX(5px) rotate(1deg)'},{offset:.55,transform:'translateX(-3px)'},{offset:.75,transform:'translateX(2px)'},{transform:'none'}],
          {duration:big?560:380,easing:big?'cubic-bezier(.2,.8,.3,1)':'ease'})
      }
      unit.dataset.impact = kind
      unit.querySelector('.impact')?.remove()
      const label = document.createElement('span')
      label.className = 'impact'
      label.dataset.kind = kind
      const amount = event.ward ? '盾 ' + (event.amount > 0 ? '+' : '−') + Math.abs(event.amount) :
        (event.heal ? '+' : '−') + event.amount + (event.shield ? ' · 盾 −' + event.shield : '')
      label.textContent = (event.reaction ? event.reaction + ' ' : '') + amount
      unit.append(label)
      const life = unit.querySelector('[data-life]')
      if (life && Number.isFinite(event.hpAfter)) life.textContent = event.hpAfter
      setTimeout(() => {
        if (label.isConnected) { label.remove(); delete unit.dataset.impact }
      }, 850)
      if (fx) await wait(event.cast==='burst' ? 560 : 380)
    }
  } finally {
    setTimeout(dispose, 850)
  }
}
