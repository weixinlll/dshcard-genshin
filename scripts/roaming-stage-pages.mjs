import {readFile} from 'node:fs/promises'
import {roamOpening} from '../plugin/roaming.mjs'
import {mapCommissionSites} from '../plugin/map-commission-sites.mjs'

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
      'let drawFrame = 0, detailEnabled = false, activeTiles = 0\nconst visibleTiles = new Map()')
    atlas.html = replacePageCode(atlas.html,
      'function drawTiles({w,h,scale,left,top},level) {',
      `function requestVisibleTiles() {
  for (const [key,image] of visibleTiles) {
    if (activeTiles >= 4) break
    if (image.dataset.requested) continue
    image.dataset.requested = 'true'
    activeTiles++
    const finish = () => { activeTiles--; scheduleDraw() }
    image.onload = image.onerror = finish
    if (bundledTiles.has(key)) {
      page.asset({kind:'backgrounds',id:'tile-'+key.toLowerCase().replaceAll('_','-')})
        .then(url=>{image.src=url},finish)
    } else {
      image.src = \`https://act-webstatic.hoyoverse.com/map_manage/map/2/\${tileVersion}/\${key}.webp\`
    }
  }
}
function drawTiles({w,h,scale,left,top},level) {`)
    atlas.html = replacePageCode(atlas.html,
      `        image.onload = scheduleDraw
        if (bundledTiles.has(key)) page.asset({kind:'backgrounds',id:'tile-'+key.toLowerCase().replaceAll('_','-')}).then(url=>{image.src=url}).catch(()=>{})
        else image.src = \`https://act-webstatic.hoyoverse.com/map_manage/map/2/\${tileVersion}/\${key}.webp\`
      }`,
      '      }\n      visibleTiles.set(key,image)')
    atlas.html = replacePageCode(atlas.html,
      '  while (tileCache.size>96) tileCache.delete(tileCache.keys().next().value)\n  return ready',
      '  return ready')
    atlas.html = replacePageCode(atlas.html,
      'const base = drawTiles({w,h,scale,left,top},-2)\n  const high = detail > -2 ? drawTiles({w,h,scale,left,top},detail) : 0',
      `visibleTiles.clear()
  const base = detailEnabled ? drawTiles({w,h,scale,left,top},-2) : 0
  const high = detailEnabled && detail > -2 ? drawTiles({w,h,scale,left,top},detail) : 0
  requestVisibleTiles()
  if (tileCache.size > 96) {
    for (const key of tileCache.keys()) {
      if (!visibleTiles.has(key)) tileCache.delete(key)
      if (tileCache.size <= 96) break
    }
  }`)
    atlas.html = replacePageCode(atlas.html,
      "mapImage.onload = scheduleDraw\npage.asset({kind:'backgrounds',id:'teyvat-overview'}).then(url => { mapImage.src = url }).catch(() => {",
      "function paintOverview() {\n  scheduleDraw()\n  requestAnimationFrame(() => requestAnimationFrame(() => { detailEnabled = true; scheduleDraw() }))\n}\nmapImage.onload = mapImage.onerror = paintOverview\npage.asset({kind:'backgrounds',id:'teyvat-overview'}).then(url => { mapImage.src = url }).catch(() => {\n  paintOverview()")
    atlas.html = replacePageCode(atlas.html,
      '<button type="button" id="encounter" hidden>寻找对手</button>',
      '<button type="button" id="encounter" hidden>寻找对手</button>\n          <button type="button" id="commission" hidden>接下委托</button>')
    atlas.html = replacePageCode(atlas.html,
      '  for (const event of rivalEvents) {',
      "  for (const offer of availableCommissions()) mark(offer.id,'commission')\n  for (const event of rivalEvents) {")
    atlas.html = replacePageCode(atlas.html,'let indexedState, eventIndex',`const commissionPanels = new Map(${JSON.stringify(Object.entries(mapCommissionSites).map(([region,{id}])=>[id,'commission-'+region]))})
const listedCommissions = [...commissionPanels.keys()].map(id=>({id}))
const availableCommissions = () => current?.mapCommissions || listedCommissions
let indexedState = null, eventIndex`)
    atlas.html = replacePageCode(atlas.html,
      "  return [\n    current?.destination?.id === point.id",
      "  const job = availableCommissions().find(offer=>offer.id===point.id)\n  return [\n    job ? (job.active ? '正在追踪的协会委托' : '冒险家协会委托点') : '',\n    current?.destination?.id === point.id")
    atlas.html = replacePageCode(atlas.html,
      "  for (const id of ['resonate','encounter']) $(id).disabled = busy\n  $('travel')",
      "  const commission = availableCommissions().find(offer=>offer.id===p?.id)\n  $('commission').hidden = !commission || Boolean(current?.battle)\n  $('commission').disabled = busy\n  $('commission').textContent = commission?.active ? '继续委托' : '查看委托'\n  for (const id of ['resonate','encounter']) $(id).disabled = busy\n  $('travel')")
    atlas.html = replacePageCode(atlas.html,
      "if (typeof page.callPlugin !== 'function') {\n    $('filter-events').hidden = true",
      "if (typeof page.callPlugin !== 'function') {\n    $('filter-events').disabled = false")
    atlas.html = atlas.html.replaceAll("method:'view'}","method:'view',params:{atlas:true}}")
    atlas.html = replacePageCode(atlas.html,
      "$('encounter').onclick = () => localAction('encounter')",
      `$('encounter').onclick = () => localAction('encounter')
$('commission').onclick = async () => {
  const job = availableCommissions().find(offer=>offer.id===selected?.id)
  if (!job || busy) return
  busy = true
  const trigger = $('commission')
  trigger.disabled = true
  try {
    await page.openPluginPanel({plugin,panelId:commissionPanels.get(job.id) || 'commission'})
  } catch (error) {
    $('status').textContent = error.message || '暂时无法打开委托。'
  } finally {
    busy = false
    trigger.disabled = false
  }
}`)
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

export function roamingEntrance(videoId) {
  return {schema:'dsh.entrance/1',label:'原神',background:'white',focus:[0.5,0.5],
    palette:{white:'#ffffff'},layers:{video:{asset:videoId,audio:false},flash:{color:'white'}},
    phases:[
      {id:'title',ms:1050,tracks:{video:[[0,1]],videoRate:[[0,1]]}},
      {id:'cover',ms:100,cover:true,tracks:{video:[[0,1]],videoRate:[[0,1]]}},
      {id:'stage',ms:100,tracks:{video:[[0,1]],fade:[[0,1],[.99,1],[1,0]]}}
    ],skip:{flashMs:160,handoffMs:220},still:{phase:'title',at:0.5},reducedMs:100}
}

export async function addRoamingStagePages(stage, introPoster, openings = [roamOpening]) {
  const panel = await readFile(new URL('./stage-panel-page.html',import.meta.url),'utf8')
  const panelPage = (label,id)=>panel.replaceAll('PAGE_LABEL',label).replaceAll('PAGE_PANEL',id)
  stage.pages = stage.pages.filter(page=>page.id!=='plot-journal')
  stage.pages.unshift({id:'plot-journal',label:'主线记录',icon:'folder',shortcut:'j',menu:true,size:'window',
    html:panelPage('主线记录','plot-journal')})

  const panels = {chapter:'table',journey:'journey-scene',companions:'journey'}
  for (const page of stage.pages.filter(page=>panels[page.id])) {
    page.html = panelPage(page.label,panels[page.id])
    if (page.size==='full') page.closeControl = 'page'
  }

  const [titleTemplate,introTemplate] = await Promise.all(['stage-title.html','stage-title-intro.html']
    .map(file=>readFile(new URL('./'+file,import.meta.url),'utf8')))
  const intro = introTemplate.replace('TEYVAT_INTRO_POSTER',introPoster.toString('base64'))
  const startingScenes = JSON.stringify(openings.map(({title,summary,label,place},index)=>
    ({id:index ? 'alternate:'+(index-1) : 'primary',title,summary,label,place})))
  stage.openingSetup = {version:2,title:'旅人资料',fields:[
    {key:'player_name',type:'name',label:'你的名字',maxLength:40},
    {key:'identity',type:'text',label:'你的身份或来历',maxLength:160,variable:'teyvat_roaming_identity'}
  ],message:'本局旅人的名字是「{{user}}」，自述来历为「{identity|尚未说明}」。'}
  for (const page of stage.pages.filter(page=>['title','title-resume'].includes(page.id))) {
    const land = page.html.match(/<img\b(?=[^>]*\bid="land")[^>]*\bsrc="(data:image\/[\w+.-]+;base64,[\w+/=]+)"/u)?.[1] || ''
    const opening = page.id==='title'
    if (opening) page.opening = true
    if (opening) delete page.showOn
    delete page.initial
    page.html = titleTemplate.replace('TEYVAT_TITLE_OPENING',String(opening))
      .replace('TEYVAT_TITLE_SCENES',startingScenes).replace('TEYVAT_TITLE_LAND',land).replace('TEYVAT_TITLE_INTRO',opening ? intro : '')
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
