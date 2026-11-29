import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {mkdir,readFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {tableClientOptions} from '../table-client.mjs'
import {campaignStarts,advanceCampaign,campaignView,startCampaign} from '../plugin/campaign.mjs'
import {roamOpening,roamingArrivalLine,roamingCommissionLine,roamingCommissionProgressLine,roamingDuelLine} from '../plugin/roaming.mjs'
import {plotMarker} from '../plugin/roaming-plot.mjs'
import {addRoamingStagePages,roamingStageDirections} from './roaming-stage-pages.mjs'
import {addCgRecallAliases,plotCgMedia} from '../plugin/stage-cg.mjs'

const [input,output,host,clientSource,intro,ffmpeg] = process.argv.slice(2)
assert.ok(intro && input && output && host && clientSource,
  'Usage: node scripts/release-campaign.mjs <base.dshcard> <output.dshcard> <dsh-tavern checkout> <silly-teyvat-dist> <intro directory> [ffmpeg]')
const hostModule = path => import(pathToFileURL(resolve(host,'tavern-plugin',path)).href)
const [{openZipFile},{writeZip},{computeContentHash,computeBundleHash,verifyPackDocuments},{validateCardPages},{figureActorKey}] = await Promise.all([
  hostModule('lib/domain/zip-file.js'),
  hostModule('packages/dsh-asset-library/lib/zip.js'),
  hostModule('packages/dsh-asset-library/src/asset-packs/index.js'),
  hostModule('lib/domain/card-status-panel.js'),
  hostModule('lib/domain/figure-catalogue.js')
])
const {default:{validateStageSkin}} = await hostModule('packages/dsh-presentation-protocol/src/stage-skin.cjs')
const version = '1.21.19'
const encode = value => Buffer.from(JSON.stringify(value))
const decode = bytes => JSON.parse(bytes.toString('utf8'))
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')

function opusSamples(bytes) {
  const head = bytes.subarray(0,96).indexOf('OpusHead')
  const lastPage = bytes.lastIndexOf('OggS')
  return head<0 || lastPage<0 ? null : bytes.readBigUInt64LE(lastPage+6)-BigInt(bytes.readUInt16LE(head+10))
}

function encodeBackgroundMusic(bytes) {
  return new Promise((resolve,reject)=>{
    const process = spawn(ffmpeg,['-hide_banner','-loglevel','error','-nostdin','-i','-',
      '-map','0:a:0','-map_metadata','-1','-c:a','libopus','-b:a','64k','-vbr','constrained',
      '-compression_level','10','-fflags','+bitexact','-f','ogg','-'],{windowsHide:true})
    const audio = [], errors = []
    process.stdout.on('data',chunk=>audio.push(chunk))
    process.stderr.on('data',chunk=>errors.push(chunk))
    process.on('error',reject)
    process.stdin.on('error',error=>{if (error.code!=='EPIPE') reject(error)})
    process.on('close',code=>code===0 ? resolve(Buffer.concat(audio)) : reject(Error(Buffer.concat(errors).toString())))
    process.stdin.end(bytes)
  })
}

const zip = await openZipFile(input)
const read = name => {
  const entry = zip.entries.get(name)
  assert.ok(entry,'Missing input file '+name)
  return zip.readBuffer(entry)
}
try {
  const archive = decode(await read('dsh.json'))
  assert.ok(archive.card.title==='提瓦特漫游' && archive.plugins[0]?.name==='dsh-card-silly-teyvat' &&
    /^1\.(?:20\.(?:1[6-9]|[2-9]\d|\d{3,})|21\.\d+)$/.test(archive.card.version),'Unsupported base card')
  assert.equal(archive.packs.length,1,'Expected a consolidated asset pack')
  const [primary,...others] = archive.packs
  const sourcePackPaths = archive.packs.map(pack=>pack.path)
  const oldIds = others.map(pack=>pack.id)
  const rewrite = value => oldIds.reduce((text,id)=>text.replaceAll(id,primary.id),value)
  const card = JSON.parse(rewrite((await read('card.json')).toString('utf8')))
  const ext = card.data.extensions.dsh_tavern
  ext.assetBindings.boundPackIds = [primary.id]
  // Keep the host's native opening form and declare the stage toolbar separately.
  for (const opening of Object.values(ext.openings.scenes)) {
    delete opening.title
    delete opening.summary
  }
  for (const page of ext.pages) {
    if (page.id==='atlas') page.icon = 'globe'
    else if (page.id==='chapter') page.icon = 'card'
    else delete page.icon
    delete page.opening
    delete page.shortcut
  }
  // The old opening page is superseded by the host's opening form.
  ext.pages = ext.pages.filter(page=>!['opening','play','roam','story-stage','mood','album','seelie','companions','title-resume'].includes(page.id))
  const panelPage = await readFile(new URL('./stage-panel-page.html',import.meta.url),'utf8')
  ext.pages.push({id:'companions',label:'同行伙伴',menu:true,size:'window',
    html:panelPage.replaceAll('PAGE_LABEL','同行伙伴').replaceAll('PAGE_PANEL','journey')})
  const journey = ext.pages.find(page=>page.id==='journey')
  journey.html = panelPage.replaceAll('PAGE_LABEL','旅程与邀约').replaceAll('PAGE_PANEL','journey-scene')
  const handbook = ext.pages.find(page=>page.id==='title')
  handbook.html = handbook.html
    .replace(/<button (?:id="(?:panel|journal)"|data-action="newGame"|data-page="(?:mood|album|seelie)")>[^<]*(?:<img[^>]*>)?[^<]*<\/button>/g,'')
    .replace(/(<p id="rp-hint">)[^<]*/, '$1从星落湖出发。你想跟谁说话、往哪儿走，都可以直接开口。')
    .replace('随时继续上一次牌局。想赴约，去旅行手记选一位牌手。','想打牌时可以在这里开桌，也能继续上一次牌局。')
    .replace(/<button [^>]*id="story">[^<]*<\/button>/, '<button id="story">进入剧情</button>')
    .replace('size:1080','size:1024')
    .replace(/继续上次的交谈，或在旅行手记查看《第七封回执》的下一步。/g,'回到上次的对话，接着说，或者出门走走。')
    .replace(/^if\(typeof page\.openPluginPanel.*\r?$/m,'')
    .replace(/try\{if\(b\.id==='story'[^\r\n]*\r?\n\s*else if\(b\.dataset\.page\)|try\{if\(b\.dataset\.page\)/,
      "try{if(b.id==='story')await page.fillInput('')\n else if(b.dataset.page)")
    .replace(/^\s*else if\(b\.id==='panel'.*\r?$/m,'')
  const atlas = ext.pages.find(page=>page.id==='atlas')
  atlas.html = atlas.html
    .replace('<span><b class="event-symbol" style="--event:#9ce9dc">灵</b>仙灵</span>','')
    .replace("seelie:['灵','仙灵','#9ce9dc'], ",'')
    .replace(/^.*class="event-symbol"[^\r\n]*(?:主线|委托|牌手故事).*\r?\n/gm,'')
    .replace(/^.*\bmark\(current\?\.(?:chronicle|commission).*\r?\n/gm,'')
    .replace(/^.*current\?\.(?:chronicle|commission)[^\r\n]*point\.id.*\r?\n/gm,'')
    .replace(/^.*rivalEvents\.filter\(event=>event\.place===point\.id\).*\r?\n[^\r\n]*\r?\n/gm,'')
    .replace("page.open('title')",'page.close()')
    .replace(/^.*\bcurrent\?\.courtPlaces.*\r?\n/gm,'')
  const wardrobe = ext.pages.find(page=>page.id==='wardrobe')
  wardrobe.html = wardrobe.html.replace("page.open('title')",'page.close()')
  for (const page of ext.pages.filter(page=>['chapter','journey'].includes(page.id)))
    page.html = page.html.replace("seelie:['引仙灵','调节石灯，为仙灵照亮归途。'],",'')
  Object.assign(handbook,{label:'标题',size:'full',initial:true,showOn:{event:'stage-enter'},menu:false,
    preload:[{kind:'backgrounds',id:roamOpening.place,size:1024}]})
  // DSHT selects initial pages for new games and regular stage-entry pages for saved games.
  ext.pages.push({...handbook,id:'title-resume',initial:undefined})
  for (const page of ext.pages.filter(page=>['companions','journey'].includes(page.id))) page.menu=false
  await addRoamingStagePages(ext, await readFile(join(intro,'poster.png')))
  validateCardPages(ext.pages)
  const openingScene = ext.openings.scenes.primary
  ext.openings.scenes = {primary:{...openingScene,greeting:sha256(roamOpening.text).slice(0,16),cast:openingScene.cast.slice(0,1)}}
  card.data.first_mes = roamOpening.text
  card.data.alternate_greetings = []
  card.data.description = '提瓦特的群像漫游。玩家带着自己的身份和来意出发，舞台演绎沿途遇到的人与事。'
  card.data.scenario = '在星落湖，你遇到了一位正在辨认湖边哨声的可莉。你可以问她发生了什么，也可以打招呼、绕湖走走，或者去想去的地方。空与荧是世界中的独立人物。'
  card.data.character_book.entries = card.data.character_book.entries.filter(entry=>
    !entry.comment?.startsWith('剧情 ·') && entry.comment!=='玩法 · 牌手故事奖励')
  const encyclopedia = card.data.character_book.entries.find(entry=>entry.comment==='提瓦特百科 · 查阅与本局连续性')
  if (encyclopedia) encyclopedia.content = '世界书供查证。幕中提供的人物、地点资料足够接戏时直接演出。缺少会影响事件结果的专有资料时，可用 read_lorebook 按全名补查。人物是否在场、关系和结果以本局已经发生的内容为准。'
  const sceneMarkerRules = [
    ['teyvat-roaming-hide-arrival','隐藏舞台换景标记',roamingArrivalLine],
    ['teyvat-roaming-hide-duel','隐藏舞台牌桌标记',roamingDuelLine],
    ['teyvat-roaming-hide-commission','隐藏协会委托标记',roamingCommissionLine],
    ['teyvat-roaming-hide-commission-progress','隐藏委托记录标记',roamingCommissionProgressLine],
    ['teyvat-roaming-hide-plot','隐藏主线进度标记',plotMarker]
  ]
  card.data.extensions.regex_scripts = [
    ...(card.data.extensions.regex_scripts || []).filter(rule=>!sceneMarkerRules.some(([id])=>rule.id===id)),
    ...sceneMarkerRules.map(([id,scriptName,pattern])=>({id,scriptName,findRegex:pattern.toString(),
      replaceString:'',trimStrings:[],placement:[2],disabled:false,
      markdownOnly:true,promptOnly:false,runOnEdit:true,substituteRegex:0}))
  ]
  ext.stage.defaultEntrance = {packId:primary.id,kind:'entrances',assetId:'roaming-white-title'}
  const [pluginEntry] = archive.plugins
  const pluginBase = pluginEntry.path
  const pluginManifest = decode(await read(pluginBase+'package.json'))
  archive.card.version = card.data.character_version = pluginEntry.version = pluginManifest.version = version
  pluginEntry.purpose = '提瓦特编年、旅行、伙伴、赠礼、组牌与七圣召唤'

  const manifest = decode(await read(primary.path+'manifest.json'))
  manifest.name = '提瓦特漫游 · 完整素材'
  const assets = new Map(JSON.parse(rewrite(JSON.stringify(manifest.assets))).map(asset=>[asset.kind+'/'+asset.id,asset]))
  const staging = assets.get('directions/journey-staging')
  if (staging) staging.text = [
    '背景对应玩家正在行动或说话的确切地标。首段确立的实际地标与沿用背景不同，即在这一拍提交 scene.set 和 cast.set，background 从目录复制与该地标同名的 ref。玩家在望舒客栈柜台问价时，背景用望舒客栈，无论是刚到、返回还是上一轮也在。旁白提起荻花洲的水汽、来时的风景、路过或计划要去的地名，保持正在演出的背景。',
    'cast.set 写新现场全部可用人物句柄，按原先顺序列确实同行的人，再列已出场的新人。只有玩家和无素材的路人时用 cast.clear。留在旧地点、只被提及、被回忆或隔地通信的人都退场。后续段落真正到场的人再用 cast.add。玩家是来访者本人，空与荧各自独立。',
    roamingStageDirections
  ].join('\n')
  const files = new Map()
  const sameOrAdd = (map,key,value) => {
    if (map.has(key)) assert.deepEqual(map.get(key),value,'Conflicting pack entry '+key)
    else map.set(key,value)
  }
  const bundles = new Map(Object.entries(manifest.bundles))
  const blobs = new Map(Object.entries(manifest.blobs))
  const sprites = new Map(Object.entries(manifest.sprites))
  const figures = new Set(manifest.figures)
  const credits = new Set(manifest.credits)
  for (const pack of archive.packs) {
    const original = decode(await read(pack.path+'manifest.json'))
    const current = JSON.parse(rewrite(JSON.stringify(original)))
    const rename = new Map()
    for (const file of original.files) {
      if (!files.has(file.path) || files.get(file.path).row.sha256===file.sha256) continue
      assert.ok(original.credits.includes(file.path),'Conflicting asset file '+file.path)
      rename.set(file.path,file.path.replace('credits/','credits/'+pack.id.slice(0,8)+'-'))
    }
    if (pack!==primary) {
      for (const asset of current.assets) {
        if (asset.credits) asset.credits = asset.credits.map(path=>rename.get(path)||path)
        sameOrAdd(assets,asset.kind+'/'+asset.id,asset)
      }
      for (const [key,bundle] of Object.entries(current.bundles)) sameOrAdd(bundles,key,bundle)
      for (const [key,blob] of Object.entries(current.blobs)) sameOrAdd(blobs,key,blob)
      for (const [key,sprite] of Object.entries(current.sprites)) sameOrAdd(sprites,key,sprite)
      for (const id of current.figures) figures.add(id)
      for (const path of current.credits) credits.add(rename.get(path)||path)
      assert.ok(!current.voiceLibrary,'Additional voice libraries need an explicit merge')
    }
    for (const row of original.files) {
      const path = rename.get(row.path)||row.path
      if (files.has(path)) continue
      const entry = zip.entries.get(pack.path+row.path)
      assert.ok(entry && entry.size===row.size,'Invalid source entry '+row.path)
      let data
      if (/\.(?:json|txt|html|css|m?js)$/.test(path)) {
        const source = (await zip.readBuffer(entry)).toString('utf8')
        const updated = rewrite(source)
        if (updated!==source) data = Buffer.from(updated)
      }
      files.set(path,{source:entry,row:data ? {path,size:data.length,sha256:sha256(data)} : {...row,path},
        output:data ? {data} : {stream:()=>zip.stream(entry)}})
    }
  }

  const skin = assets.get('skins/'+ext.stage.defaultSkin.assetId)
  const skinPath = 'bundles/'+skin.bundleKey+'/'+skin.entry
  const skinFile = files.get(skinPath)
  const skinDoc = decode(skinFile.output.data || await zip.readBuffer(skinFile.source))
  skinDoc.hud = {...skinDoc.hud,reveal:'always'}
  const {fg,fgMuted,accent,onAccent,border,radius,veil} = skinDoc.ui
  const choiceArt = skinDoc.art.choices
  const configBg = '#172536'
  skinDoc.config = {
    ...skinDoc.config,
    frame:{look:'sheet',width:.76,corner:radius,paint:{bg:configBg,fg,fgMuted,accent,onAccent,border},
      backdrop:{veil:{color:veil.color,opacity:.64}}},
    nav:{look:'tabs',place:'start',
      plate:{plain:choiceArt.images.plain,on:choiceArt.focus.image,slice:choiceArt.slice,scale:.56},
      platePaint:{bg:'#172c43',fg:choiceArt.ink,onBg:'#eddcb7',onFg:choiceArt.focus.ink}},
    section:{look:'rule',paint:{bg:configBg,fg:accent}},
    row:{look:'line',label:'start',density:'regular',columns:1},
    hints:{paint:{bg:configBg,fg}}
  }
  validateStageSkin(skinDoc)
  const skinData = encode(skinDoc)
  files.set(skinPath,{row:{path:skinPath,size:skinData.length,sha256:sha256(skinData)},output:{data:skinData}})

  const videoId = 'roaming-white-title-video'
  const bundleKey = 'video-'+videoId
  const video = {bundleKey,entry:'opening.mp4',poster:'poster.png',durationMs:1200,
    audio:'none',loop:false,size:[1280,720],fit:'contain'}
  for (const name of [video.entry,video.poster]) {
    const path = 'bundles/'+bundleKey+'/'+name
    const data = await readFile(join(intro,name))
    files.set(path,{row:{path,size:data.length,sha256:sha256(data)},output:{data}})
  }
  bundles.set(bundleKey,{kind:'video',entry:video.entry})
  const assetFields = {name:'原神 · 开场',enabled:true,recall:{mode:'constant',keywords:[]},directorNote:''}
  assets.set('videos/'+videoId,{...assetFields,id:videoId,kind:'videos',...video})
  assets.set('entrances/roaming-white-title',{...assetFields,id:'roaming-white-title',kind:'entrances',entrance:{
    schema:'dsh.entrance/1',label:'原神',background:'white',focus:[0.5,0.5],
    palette:{white:'#ffffff'},layers:{video:{asset:videoId,audio:false},flash:{color:'white'}},
    phases:[
      {id:'title',ms:1050,tracks:{video:[[0,1]],videoRate:[[0,1]]}},
      {id:'cover',ms:150,cover:true,tracks:{video:[[0,1],[1,0]],videoRate:[[0,1]],flash:[[0,0],[1,1]]}},
      {id:'stage',ms:240,tracks:{flash:[[0,1]],fade:[[0,1],[1,0]]}}
    ],
    skip:{flashMs:160,handoffMs:220},still:{phase:'title',at:0.5},reducedMs:240
  }})

  const compactMusic = {tracks:0,bytesSaved:0}
  if (ffmpeg) {
    const tracks = new Map()
    for (const asset of assets.values()) {
      if (asset.kind!=='music' || blobs.get(asset.media)?.ext!=='ogg') continue
      if (!tracks.has(asset.media)) tracks.set(asset.media,[])
      tracks.get(asset.media).push(asset)
    }
    // Only replace music blobs whose hash is owned by their music catalogue entries.
    function protect(text) {
      for (const [hash] of text.matchAll(/[a-f0-9]{64}/g)) tracks.delete(hash)
    }
    protect(JSON.stringify({...manifest,files:undefined,blobs:undefined,
      assets:[...assets.values()].filter(asset=>asset.kind!=='music')}))
    for (const entry of zip.entries.values()) {
      if (entry.path!==primary.path+'manifest.json' && /\.(?:json|html|css|m?js|txt)$/.test(entry.path))
        protect((await zip.readBuffer(entry)).toString('utf8'))
    }
    const rows = [...tracks]
    for (let start=0;start<rows.length;start+=4) {
      await Promise.all(rows.slice(start,start+4).map(async ([hash,catalogue])=>{
        const path = 'media/'+hash+'.ogg'
        const file = files.get(path)
        const original = await zip.readBuffer(file.source)
        const samples = opusSamples(original)
        if (samples===null) return
        const audio = await encodeBackgroundMusic(original)
        if (audio.length>=original.length*.95 || opusSamples(audio)!==samples) return
        const digest = sha256(audio)
        const optimized = 'media/'+digest+'.ogg'
        files.set(optimized,{row:{path:optimized,size:audio.length,sha256:digest},output:{data:audio}})
        blobs.set(digest,{...blobs.get(hash),size:audio.length})
        for (const track of catalogue) track.media = digest
        files.delete(path)
        blobs.delete(hash)
        compactMusic.tracks++
        compactMusic.bytesSaved += original.length-audio.length
      }))
    }
  }
  manifest.assets = [...assets.values()]
  addCgRecallAliases(manifest.assets)
  manifest.figures = [...figures]
  manifest.sprites = Object.fromEntries(sprites)
  manifest.blobs = Object.fromEntries(blobs)
  manifest.credits = [...credits]
  manifest.files = [...files.values()].map(({row})=>row)
  for (const [key,bundle] of bundles) {
    const prefix = 'bundles/'+key+'/'
    const entries = manifest.files.filter(({path})=>path.startsWith(prefix)).map(row=>({...row,path:row.path.slice(prefix.length)}))
    bundle.contentHash = await computeBundleHash(entries)
  }
  manifest.bundles = Object.fromEntries(bundles)
  manifest.contentHash = await computeContentHash(manifest)
  const documents = async rows => Object.fromEntries(await Promise.all(rows.map(async ([key,path])=>{
    const {output,source} = files.get(path)
    return [key,decode(output.data || await zip.readBuffer(source))]
  })))
  const figureDocs = await documents(manifest.figures.map(id=>[id,'figures/'+id+'.json']))
  const spriteDocs = await documents(Object.entries(manifest.sprites))
  await verifyPackDocuments({manifest,figures:figureDocs,sprites:spriteDocs})
  Object.assign(primary,{title:manifest.name,contentHash:manifest.contentHash,credits:manifest.credits.map(path=>primary.path+path)})
  archive.packs = [primary]

  const {tableAliases,tableMedia} = await tableClientOptions(resolve(clientSource))
  const oldClient = (await read(pluginBase+'client.js')).toString('utf8')
  const define = Object.fromEntries(['TABLE_DICE','LOCATION_MUSIC'].map(key=>{
    const object = oldClient.match(new RegExp('var define_TEYVAT_'+key+'_default=(\\{[^{}]+\\});'))?.[1]
    assert.ok(object,'Missing bundled client data '+key)
    return ['__TEYVAT_'+key+'__',JSON.stringify(JSON.parse(object.replace(/([{,])((?:\\u[0-9a-fA-F]{4}|[a-zA-Z0-9_$])+):/g,'$1"$2":')))]
  }))
  define.__TEYVAT_CAMPAIGN_PACK_ID__ = JSON.stringify(primary.id)
  define.__TEYVAT_PLOT_CGS__ = JSON.stringify(plotCgMedia(manifest.assets))
  define.__TEYVAT_BACKDROP_HASHES__ = JSON.stringify(Object.fromEntries(manifest.assets.flatMap(asset=>{
    if (asset.kind!=='backgrounds') return []
    const variant = asset.variants.entries.find(entry=>entry.id===asset.variants.default)
    const hash = variant?.content?.media
    return typeof hash==='string' && manifest.blobs[hash] ? [[asset.id,hash]] : []
  })))
  define.__TEYVAT_FIGURE_STILLS__ = JSON.stringify(Object.fromEntries(Object.values(figureDocs).flatMap(figure=>{
    if (figure.enabled===false) return []
    const outfit = figure.outfits.find(outfit=>outfit.key==='default' && outfit.enabled!==false)
    const sprite = outfit?.sprite
    const still = spriteDocs[sprite?.manifestKey]?.emotions?.calm?.src
    const hash = still && sprite.assets[still]
    if (!hash || !manifest.blobs[hash]) return []
    return [[figure.name,{hash,height:Math.max(22,Math.min(96,(figure.heightCm || 160)*.52)),
      elevation:Math.min(25,(figure.elevationCm || 0)*.26)}]]
  })))
  const client = await build({alias:tableAliases,plugins:[tableMedia],define,
    entryPoints:[fileURLToPath(new URL('../plugin/client.js',import.meta.url))],
    format:'iife',bundle:true,minifyWhitespace:true,write:false})
  const replacements = new Map([
    ['dsh.json',encode(archive)],['card.json',encode(card)],
    [pluginBase+'package.json',encode(pluginManifest)],[pluginBase+'client.js',client.outputFiles[0].contents],
    [primary.path+'manifest.json',encode(manifest)]
  ])
  const speakers = Object.fromEntries(Object.values(figureDocs).filter(figure=>figure.enabled!==false).map(figure=>[
    figure.name,{id:figureActorKey({packId:primary.id,figureId:figure.id}),emotions:figure.emotions.map(emotion=>emotion.label)}
  ]))
  const lore = Object.fromEntries(card.data.character_book.entries.flatMap(entry=>{
    const title = /^(?:地点|人物) · (.+)$/u.exec(entry.comment || '')?.[1]
    const fact = entry.content?.split(/\r?\n/u)[1]?.replace('，本卡的牌手序章可在这里继续','').trim()
    return title && fact ? [[title,fact.slice(0,200)]] : []
  }))
  lore['猫尾酒馆'] += ' 玛格丽特是店主，管酒馆的账，迪奥娜在吧台调酒。'
  lore['望舒客栈'] += ' 菲尔戈黛特是老板，淮安是掌柜。他们各有分工，能按客栈的记录回答来往商旅的事。'
  replacements.set(pluginBase+'assets/roaming-index.json',encode({speakers,lore}))
  const voiceCatalogue = pluginBase+'assets/action-voices.json'
  const voices = decode(await read(voiceCatalogue))
  const sharedVoices = new Set()
  for (const events of Object.values(voices)) {
    for (const clips of Object.values(events)) {
      for (const clip of clips) {
        if (!clip.file.startsWith('voice/')) continue
        const source = pluginBase+'assets/'+clip.file
        const shared = files.get('media/'+clip.file.slice('voice/'.length))
        if (!shared || sha256(await read(source))!==shared.row.sha256) continue
        clip.file = shared.row.path
        sharedVoices.add(source)
      }
    }
  }
  if (sharedVoices.size) replacements.set(voiceCatalogue,encode(voices))
  for (const name of ['campaign.mjs','campaign-acts.mjs','mondstadt.mjs','liyue.mjs','inazuma.mjs','sumeru.mjs','index.mjs','journey.mjs','roaming.mjs','roaming-plot.mjs','northern-plot.mjs','stage-cg.mjs','map-commission-sites.mjs'])
    replacements.set(pluginBase+name,await readFile(new URL('../plugin/'+name,import.meta.url)))
  const locations = new Set(manifest.assets.filter(asset=>asset.kind==='backgrounds').map(asset=>asset.id))
  const campaign = startCampaign('Lumine',campaignStarts[0].id)
  const visitedScenes = new Set()
  let state = campaign
  while (state.next) {
    const {scene} = campaignView(state)
    assert.ok(!visitedScenes.has(scene.id),'Repeated scene on the main route '+scene.id)
    visitedScenes.add(scene.id)
    assert.ok(locations.has(scene.place),'Missing scene background '+scene.place)
    state = advanceCampaign(state,scene.id,'free') || advanceCampaign(state,scene.id,scene.options[0]?.id)
  }
  assert.ok(campaignView(state).finished)
  const entries = []
  for (const entry of zip.entries.values()) {
    if (sourcePackPaths.some(path=>entry.path.startsWith(path)) || replacements.has(entry.path) ||
      sharedVoices.has(entry.path) || entry.path===pluginBase+'seelie.mjs') continue
    if (/\.(?:json|m?js)$/.test(entry.path)) {
      const source = (await zip.readBuffer(entry)).toString('utf8'), updated = rewrite(source)
      if (source!==updated) { entries.push({path:entry.path,data:Buffer.from(updated)}); continue }
    }
    entries.push({path:entry.path,stream:()=>zip.stream(entry)})
  }
  for (const [path,data] of replacements) entries.push({path,data})
  for (const [path,{output}] of files) entries.push({path:primary.path+path,...output})
  const outputPaths = new Set(entries.map(entry=>entry.path))
  assert.ok(outputPaths.has('assets/icon/images/main.png'),'Missing card cover')
  for (const asset of card.data.assets || []) {
    if (asset.uri?.startsWith('embeded://')) {
      assert.ok(outputPaths.has(asset.uri.slice('embeded://'.length)),'Missing embedded card asset '+asset.uri)
    }
  }
  await mkdir(dirname(output),{recursive:true})
  await writeZip(output,entries)
  console.log(JSON.stringify({version,output,chapters:campaignStarts.length,scenes:state.entries.length,assets:assets.size,files:files.size+1,sharedVoices:sharedVoices.size,compactMusic}))
} finally { await zip.close() }
