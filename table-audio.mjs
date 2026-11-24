import { createBattleSound } from 'silly-teyvat/battle-sound'
const chords = [
  [45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 59, 64], [43, 55, 62, 67],
  [45, 57, 60, 67], [41, 53, 60, 64], [50, 57, 62, 65], [40, 56, 59, 64]
]
const melody = [
  [76, 72, 74, 69], [72, 77, 76, 72], [71, 76, 79, 74], [74, 71, 67, 72],
  [76, 79, 81, 76], [77, 76, 72, 69], [74, 77, 76, 69], [71, 74, 68, 71]
]
const cues = {
  select: [0.10, [75]],
  draw: [0.10, [65, 72, 77]],
  roll: [0.075, [50, 63, 52, 71, 58, 77]],
  phase: [0.15, [60, 67, 72]],
  card: [0.12, [55, 69, 77]],
  hit: [0.13, [57, 47, 42]],
  shield: [0.16, [80, 73]],
  heal: [0.17, [66, 73, 78]],
  burst: [0.11, [47, 54, 66, 73, 78]],
  reaction: [0.13, [67, 75, 82]],
  win: [0.24, [60, 64, 67, 76, 79]],
  loss: [0.26, [68, 64, 57]]
}
const pitch = note => 440 * (2 ** ((note - 69) / 12))
let tableMusicBuffer

function pluckMusic(context) {
  const beat = 0.45, rate = 16000
  const buffer = context.createBuffer(1, Math.ceil(chords.length * 4 * beat * rate), rate)
  const samples = buffer.getChannelData(0)
  function add(note, start, span, gain) {
    const first = Math.round(start * rate), count = Math.round(span * rate)
    const angle = 2 * Math.PI * pitch(note) / rate
    for (let i = 0; i < count; i++) {
      const t = i / count
      const envelope = Math.min(1, i / 110) * (1 - t) ** 3
      const wave = Math.sin(i * angle) + 0.27 * Math.sin(i * angle * 2) + 0.13 * Math.sin(i * angle * 3)
      samples[(first + i) % samples.length] += wave * envelope * gain
    }
  }
  chords.forEach((chord, i) => {
    const bar = i * 4 * beat
    add(chord[0], bar, 1.6, 0.18)
    for (let j = 0; j < 8; j++) add(chord[1 + j % 3], bar + j * beat / 2, 0.74, 0.07)
    melody[i].forEach((note, j) => add(note, bar + j * beat, 0.93, 0.10))
  })
  return buffer
}

export function readVoiceEnabled() {
  try { return localStorage.getItem('dsh.teyvat.action-voice') !== 'off' } catch { return true }
}
export function writeVoiceEnabled(enabled) {
  try { localStorage.setItem('dsh.teyvat.action-voice',enabled?'on':'off') } catch { /* Sandboxed card page. */ }
}

export const audioDefaults = { music: 30, effects: 55 }
export function readTableVolumes() {
  try {
    const saved = JSON.parse(localStorage.getItem('dsh.teyvat.table-sound') || '{}')
    return Object.fromEntries(Object.entries(audioDefaults).map(([key, value]) => [
      key, Number.isFinite(saved?.[key]) ? Math.max(0, Math.min(100, saved[key])) : value
    ]))
  } catch { return { ...audioDefaults } }
}
export function writeTableVolumes(volumes) {
  try { localStorage.setItem('dsh.teyvat.table-sound', JSON.stringify(volumes)) } catch { /* Sandboxed card page. */ }
}

export function createTableAudio(resolveClip) {
  let context, source, musicGain, musicPending, playingMusic = false
  let volumes = readTableVolumes()
  const combat = createBattleSound({resolveClip,getContext:()=>context})
  function unlock() {
    if (typeof AudioContext !== 'function') return
    if (!context) {
      try { context = new AudioContext() } catch { return }
      musicGain = context.createGain()
      musicGain.connect(context.destination)
    }
    if (context.state === 'suspended') void context.resume().catch(() => {})
    combat.setVolume(volumes.effects/100)
    combat.unlock()
  }
  function music(playing) {
    playingMusic = playing
    if (!playing || !volumes.music) {
      if (source) { source.stop(); source.disconnect(); source = null }
      return
    }
    unlock()
    if (!context || source) return
    if (!tableMusicBuffer) {
      if (!musicPending) {
        const prepare = () => {
          musicPending = false
          if (!context || !playingMusic || !volumes.music) return
          tableMusicBuffer ??= pluckMusic(context)
          music(true)
        }
        musicPending = true
        if (typeof globalThis.requestIdleCallback === 'function') globalThis.requestIdleCallback(prepare,{timeout:350})
        else setTimeout(prepare,0)
      }
      return
    }
    source = context.createBufferSource()
    source.buffer = tableMusicBuffer
    source.loop = true
    source.connect(musicGain)
    musicGain.gain.value = volumes.music / 100
    source.start()
  }
  return {
    unlock, music, combat,
    attack(kind, element, enemy, weapon, visible) {
      combat.act(kind,element)
      // Some moves have no weapon windup sound. Reduced motion also skips weapon windup.
      if ((enemy && (!weapon || weapon==='catalyst')) || !visible) combat.whoosh()
    },
    hit(impact) {
      combat.hit(impact)
      if (!impact.party || !context || !volumes.effects) return
      // A short, centered strike stays audible over the room and BGM on small speakers.
      const start = context.currentTime + 0.004
      const thump = context.createOscillator(), envelope = context.createGain()
      thump.type = 'triangle'
      thump.frequency.setValueAtTime(impact.big ? 222 : 312,start)
      thump.frequency.exponentialRampToValueAtTime(impact.big ? 69 : 105,start + 0.095)
      envelope.gain.setValueAtTime(0.001,start)
      envelope.gain.exponentialRampToValueAtTime(volumes.effects * (impact.big ? 0.0039 : 0.0029),start + 0.007)
      envelope.gain.exponentialRampToValueAtTime(0.001,start + 0.17)
      thump.connect(envelope).connect(context.destination)
      thump.start(start)
      thump.stop(start + 0.19)
    },
    set(next) {
      volumes = next
      if(context) combat.setVolume(volumes.effects/100)
      if (musicGain) musicGain.gain.setTargetAtTime(volumes.music / 100, context.currentTime, 0.04)
    },
    cue(name) {
      if (!context || !volumes.effects || !cues[name]) return
      const upstream = {select:'select',draw:'draw',phase:'phase',card:'card',shield:'shield',heal:'heal',win:'victory',loss:'defeat'}[name]
      if(upstream && combat[upstream]) { combat[upstream](1); return }
      const [step, notes] = cues[name]
      notes.forEach((note, index) => {
        const oscillator = context.createOscillator(), gain = context.createGain()
        const time = context.currentTime + index * step * 0.55, span = step * 1.9
        oscillator.type = name === 'hit' || name === 'roll' ? 'triangle' : 'sine'
        oscillator.frequency.value = pitch(note)
        gain.gain.setValueAtTime(0.001, time)
        gain.gain.exponentialRampToValueAtTime(volumes.effects * 0.0016, time + 0.012)
        gain.gain.exponentialRampToValueAtTime(0.001, time + span)
        oscillator.connect(gain).connect(context.destination)
        oscillator.start(time)
        oscillator.stop(time + span)
      })
    },
    dispose() {
      music(false)
      combat.dispose()
      if (context && context.state!=='closed') void context.close().catch(() => {})
      context = null
    }
  }
}

export function tableCue(action, next, previous) {
  if (previous && !next.battle) return action.won === false || action.type === 'flee' ? 'loss' : 'win'
  if (action.type === 'duel' || action.type === 'encounter' || action.type === 'reroll' || next.battle?.rolling && !previous?.rolling) return 'roll'
  if (action.type === 'ready') return 'draw'
  if (action.type === 'card' || action.type === 'tune') return 'card'
  const events = next.exchange || []
  if (events.some(event => event.reaction)) return 'reaction'
  if (events.some(event => event.shield)) return 'shield'
  if (events.some(event => event.heal)) return 'heal'
  if (events.length) return 'hit'
  return 'phase'
}
