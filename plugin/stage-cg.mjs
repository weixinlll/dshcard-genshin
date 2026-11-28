// Match the depicted action as well as the place for illustrations with a known setting.
export const locatedCg = {
  'birthday-klee-2020-2':{place:'expansion-starfell-lake',actions:['炸鱼','蹦蹦炸弹','鱼跃出水','水花炸开']},
  'birthday-amber-2020-2':{place:'home-prune-mondstadt-fountain',actions:['飞跃广场','展开风之翼','从空中落下']},
  'birthday-jean-2022':{place:'home-prune-mondstadt-fountain',actions:['向你伸手','伸手扶','伸出了手']},
  'birthday-venti-2023':{place:'home-prune-mondstadt-fountain',actions:['喷泉表演','拨动琴弦','弹起琴','拨了拨琴弦']},
  'birthday-diluc-2020':{place:'expansion-dawn-winery',actions:['端起葡萄汁','倒了一杯葡萄汁','举起葡萄汁']},
  'birthday-diluc-2021':{place:'starter-angel-s-share',actions:['在吧台斟酒','把酒倒进','擦拭酒杯']},
  'birthday-diluc-2023-2':{place:'expansion-dawn-winery',actions:['酒桶','木桶','软木塞']},
  'scene-columbina-moon-returns-2':{place:'starter-silvermoon-hall',characters:['Columbina'],
    actions:['栏杆上','坐上栏杆','石栏','横栏'],match:/哥伦比娅.{0,24}(?:坐在|坐上|倚坐)[^，。、；]{0,18}(?:栏杆|石栏|横栏).{0,58}(?:满月|月光)/u},
  'scene-columbina-moonlit-flowers':{place:'starter-silvermoon-hall',characters:['Columbina'],
    actions:['浮在花田','花丛上','蓝花'],match:/哥伦比娅.{0,26}(?:浮|悬).{0,24}(?:花田|花丛).{0,54}(?:月光|蓝花)/u}
}

export const plotCgDirections = {
  wings:'安柏实际展开风之翼并飞跃喷泉广场时，可以在动作这一段使用「飞跃广场」画面。',
  'the-bard':'温迪在喷泉广场真实弹琴时，若导演素材列出这张画，用与琴声相接的一拍表现。',
  'nod-farewell':'告别时如果玩家到了银月之庭，哥伦比娅实际坐在栏杆上，身后有满月或月光，可以接「满月栏杆」。如只在室内交谈，照常用立绘。',
  'nod-homecoming':'重逢后若确实在银月之庭看到哥伦比娅浮在花田上、月光映在蓝花上，可以接「月光下的花田」。战中、转述以及尚未到场时跳过。'
}

export const plotCgIds = ['scene-columbina-moon-returns-2','scene-columbina-moonlit-flowers']

export function plotCgMedia(assets) {
  return Object.fromEntries(assets.filter(asset=>asset.kind==='cg' && plotCgIds.includes(asset.id))
    .map(({id,name,media})=>[id,{name,media}]))
}

export function effectiveCgRule(state, scene, id) {
  const override = state.cgConditions?.[id]
  if (override) return override
  const preset = locatedCg[id]
  return {...scene.condition,
    place:scene.condition.place || preset?.place || '',
    characters:scene.condition.characters.length ? scene.condition.characters : preset?.characters || [scene.owner]}
}

export function cgActionOccurs(id,text) {
  const preset = locatedCg[id]
  if (!preset) return true
  if (!preset.match) return preset.actions.some(action=>text?.includes(action))
  const hypothetical = /(?:假如|如果|想象|会不会|听说|猜测|我猜|或许|也许|想起|曾经|没看见|没有|并未|画上|梦见)/u
  return (text || '').split(/\r?\n/u).filter(line=>!/^\s*(?:@bubble:|〔)/u.test(line)).some(line=>{
    const sentences = line.split(/[。！？]/u)
    return sentences.some((sentence,index)=>{
      if (hypothetical.test(sentence)) return false
      const next = sentences[index+1] || ''
      return preset.match.test(sentence) || !hypothetical.test(next) && preset.match.test(sentence+'。'+next)
    })
  })
}

export function cgCast(text, people) {
  if (!text) return []
  const speakers = new Set([...text.matchAll(/^\s*@bubble:[^|\r\n]+\|([^|\r\n]+)\|/gmu)].map(match=>match[1]))
  const narration = text.split(/\r?\n/u).filter(line=>!/^\s*(?:@bubble:|〔)/u.test(line))
    .flatMap(line=>line.split(/[。！？；]/u)).map(sentence=>sentence.trim())
  return people.filter(([,name])=>name && (speakers.has(name) || narration.some(sentence=>
    sentence.startsWith(name) && !/(?:听说|传闻|提到|想起|没来|想象|画像|不在)/u.test(sentence.slice(0,name.length+20)))))
    .map(([id])=>id)
}

export function addCgRecallAliases(assets) {
  for (const asset of assets) {
    const preset = asset.kind==='cg' && locatedCg[asset.id]
    if (preset) asset.recall.keywords = [...new Set([...asset.recall.keywords,...preset.actions])]
  }
}
