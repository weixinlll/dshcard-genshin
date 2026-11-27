import {readFile} from 'node:fs/promises'

const nativePageRuntime = '<meta name="dsh-stage-runtime" content="card-page">'
const overview = {kind:'backgrounds',id:'teyvat-overview'}

function replacePageCode(html, before, after) {
  if (html.includes(after)) return html
  if (!html.includes(before)) throw new Error('Unexpected stage page source: '+before.split('\n')[0])
  return html.replace(before, after)
}

function optimizeStagePages(pages) {
  for (const page of pages) {
    if (!['atlas','wardrobe','title','title-resume','chapter','plot-journal','journey','companions'].includes(page.id)) continue
    page.html = replacePageCode(page.html.replaceAll('\r\n','\n'),'<meta charset="utf-8">','<meta charset="utf-8">\n'+nativePageRuntime)
  }
  const atlas = pages.find(page=>page.id==='atlas')
  if (atlas) {
    atlas.preload ||= []
    if (!atlas.preload.some(ref=>ref.kind===overview.kind && ref.id===overview.id && !ref.variant && !ref.size)) atlas.preload.push(overview)
    atlas.html = replacePageCode(atlas.html,
      'let drawFrame = 0',
      'let drawFrame = 0, detailEnabled = false')
    atlas.html = replacePageCode(atlas.html,
      'const base = drawTiles({w,h,scale,left,top},-2)\n  const high = detail > -2 ? drawTiles({w,h,scale,left,top},detail) : 0',
      'const base = detailEnabled ? drawTiles({w,h,scale,left,top},-2) : 0\n  const high = detailEnabled && detail > -2 ? drawTiles({w,h,scale,left,top},detail) : 0')
    atlas.html = replacePageCode(atlas.html,
      "mapImage.onload = scheduleDraw\npage.asset({kind:'backgrounds',id:'teyvat-overview'}).then(url => { mapImage.src = url }).catch(() => {",
      "function paintOverview() {\n  scheduleDraw()\n  requestAnimationFrame(() => requestAnimationFrame(() => { detailEnabled = true; scheduleDraw() }))\n}\nmapImage.onload = mapImage.onerror = paintOverview\npage.asset({kind:'backgrounds',id:'teyvat-overview'}).then(url => { mapImage.src = url }).catch(() => {\n  paintOverview()")
  }

  const wardrobe = pages.find(page=>page.id==='wardrobe')
  if (wardrobe) {
    wardrobe.html = replacePageCode(wardrobe.html,
      "    urls.set(key, page.asset({...ref, size}).catch(() => page.asset(ref)).then(async url => {\n      const image = new Image()",
      "    urls.set(key, page.asset({...ref, size}).catch(() => page.asset(ref)).then(async url => {\n      if (size === 256) return url\n      const image = new Image()")
    wardrobe.html = replacePageCode(wardrobe.html,
      "const urls = new Map()",
      "const urls = new Map()\nconst previews = []\nlet activePreviews = 0\nfunction flushPreviews() {\n  while (activePreviews < 4 && previews.length) {\n    const {image, onError} = previews.shift()\n    if (!image.isConnected) continue\n    activePreviews++\n    image.fetchPriority = 'low'\n    asset(image.dataset.media,256).then(url => { image.src = url },onError).finally(() => {\n      activePreviews--\n      flushPreviews()\n    })\n  }\n}\nfunction preview(image, onError) {\n  previews.push({image,onError})\n  flushPreviews()\n}")
    wardrobe.html = replacePageCode(wardrobe.html,
      '    asset(image.dataset.media, 256).then(url => { image.src = url }).catch(() => { image.hidden = true })',
      '    preview(image, () => { image.hidden = true })')
    wardrobe.html = replacePageCode(wardrobe.html,
      "      asset(image.dataset.media,256,'low').then(url => { image.src = url }).catch(() => {",
      "      preview(image, () => {")
  }
}

export async function addRoamingStagePages(stage, introPoster) {
  const panel = await readFile(new URL('./stage-panel-page.html',import.meta.url),'utf8')
  stage.pages = stage.pages.filter(page=>page.id!=='plot-journal')
  stage.pages.unshift({id:'plot-journal',label:'主线记录',icon:'folder',shortcut:'j',menu:true,size:'window',
    html:panel.replaceAll('PAGE_LABEL','主线记录').replaceAll('PAGE_PANEL','plot-journal')})

  // Hosts that understand the declaration can open the native panel directly.
  const table = stage.pages.find(page=>page.id==='chapter')
  if (table && !table.html.includes('dsh-stage-plugin-panel')) {
    const declaration = '<meta name="dsh-stage-plugin-panel" content="dsh-card-silly-teyvat/table">'
    table.html = table.html.replace('<meta charset="utf-8">','<meta charset="utf-8">\n'+declaration)
  }

  const template = await readFile(new URL('./stage-title-intro.html',import.meta.url),'utf8')
  const intro = template.replace('TEYVAT_INTRO_POSTER',introPoster.toString('base64'))
  for (const page of stage.pages.filter(page=>['title','title-resume'].includes(page.id))) {
    page.html = page.html.replace(/<style>\s*#teyvat-stage-intro\b[\s\S]*?<\/script>/gu,'')
    if (page.id==='title') {
      page.html = page.html.replace(/<\/body>/i,intro+'\n</body>')
      if (!page.html.includes('id="teyvat-stage-intro"')) page.html += intro
    }
  }
  optimizeStagePages(stage.pages)
}

export const roamingStageDirections = [
  '只给正文已经发生的场面做演出，把动作钉在发生它的段落。普通聊天用中景、表情和自然的进退场；同一轮取最重要的一个画面变化，不加常驻提示。',
  '森林相会：先保留能看清林地的远景。正文确认巨龙或林中少年现身时，用短促的镜头推进或人物反应突出异动；巨龙离去时回到全景。玩家绕路打听时只演眼前的证词。',
  '蒙德袭城：从旗帜、杂物或人群的反应建立风势。正文确认风暴压城才用现有短暂的震动、风、光线或音效能力，危机减退就复位。疏散时把镜头留给玩家实际看到的人。',
  '璃月典仪：先用远景让观礼人群与香案有空间。实际发生坠落才切到事件与在场人的反应，仪式和盘问分别使用安静与紧张的构图。',
  '稻妻御前：对峙先靠对位、视线和短暂停顿，雷光只用在正文实际落下的一刻。须弥梦境：同地重现用轻微溶接或一致构图，醒来用稳定、清晰的日常光线区分。',
  '枫丹审判：舞台、旁听席与发言人按实际位置切换；水灾优先表现水线和撤离方向。纳塔巡礼与危机：开阔构图交代队伍和地形，声光用于实际交锋，事后恢复能读清对白的画面。',
  'CG：目录里若有与本段在场人物、地点和实际动作一致的插画，优先在动作真正发生的那一拍用 cg.set，之后随场面结束淡出。回忆中提及、请求尝试和尚未发生的动作不对应插画。',
  '仅调用当前宿主和素材提供的指令。不同地点优先做淡入或方向明确的切景。无匹配素材时用现有机位、人物表情和留白表现。同一场少用闪光，尊重减少动效偏好。'
].join('\n')
