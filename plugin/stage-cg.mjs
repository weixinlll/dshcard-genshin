// Match the depicted action as well as the place for illustrations with a known setting.
export const locatedCg = {
  'birthday-klee-2020-2':{place:'expansion-starfell-lake',actions:['炸鱼','蹦蹦炸弹','鱼跃出水','水花炸开']},
  'birthday-amber-2020-2':{place:'home-prune-mondstadt-fountain',actions:['飞跃广场','展开风之翼','从空中落下']},
  'birthday-jean-2022':{place:'home-prune-mondstadt-fountain',actions:['向你伸手','伸手扶','伸出了手']},
  'birthday-venti-2023':{place:'home-prune-mondstadt-fountain',actions:['喷泉表演','拨动琴弦','弹起琴','拨了拨琴弦']},
  'birthday-diluc-2020':{place:'expansion-dawn-winery',actions:['端起葡萄汁','倒了一杯葡萄汁','举起葡萄汁']},
  'birthday-diluc-2021':{place:'starter-angel-s-share',actions:['在吧台斟酒','把酒倒进','擦拭酒杯']},
  'birthday-diluc-2023-2':{place:'expansion-dawn-winery',actions:['酒桶','木桶','软木塞']}
}

export function effectiveCgRule(state, scene, id) {
  const override = state.cgConditions?.[id]
  if (override) return override
  const preset = locatedCg[id]
  return {...scene.condition,
    place:scene.condition.place || preset?.place || '',
    characters:scene.condition.characters.length ? scene.condition.characters : [scene.owner]}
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
