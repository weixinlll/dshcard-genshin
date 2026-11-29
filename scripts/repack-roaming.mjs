import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile,mkdir} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {dirname,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import {tableClientOptions} from '../table-client.mjs'
import {plotMarker} from '../plugin/roaming-plot.mjs'
import {coastOpening,roamOpening,roamingCommissionLine,roamingCommissionProgressLine} from '../plugin/roaming.mjs'
import {addRoamingStagePages,roamingEntrance,roamingStageDirections} from './roaming-stage-pages.mjs'
import {addCgRecallAliases,plotCgMedia} from '../plugin/stage-cg.mjs'

const [base,output,host,clientSource,openingVideo] = process.argv.slice(2)
assert.ok(base && output && host && clientSource && openingVideo,
  'Usage: node scripts/repack-roaming.mjs <base.dshcard> <output.dshcard> <DSHT root> <silly-teyvat-dist> <wordmark clip.mp4>')
assert.notEqual(resolve(base),resolve(output))
const hostModule = path => import(pathToFileURL(resolve(host,'tavern-plugin',path)).href)
const [{openZipFile},{writeZip},{computeBundleHash,computeContentHash},{validateCardPages},{validateOpeningSetupSpec},
  {greetingKey,validateCardOpenings},{default:{validateStageEntrance}}] = await Promise.all([
  hostModule('lib/domain/zip-file.js'),
  hostModule('packages/dsh-asset-library/lib/zip.js'),
  hostModule('packages/dsh-asset-library/src/asset-packs/index.js'),
  hostModule('lib/domain/card-status-panel.js'),
  hostModule('lib/domain/opening-setup.js'),
  hostModule('lib/domain/card-opening-scenes.js'),
  hostModule('packages/dsh-presentation-protocol/src/stage-entrance.cjs')
])
const zip = await openZipFile(base)
const encode = value => Buffer.from(JSON.stringify(value))
try {
  const read = path => zip.readBuffer(zip.entries.get(path))
  const json = async path => JSON.parse((await read(path)).toString('utf8'))
  const archive = await json('dsh.json')
  const card = await json('card.json')
  assert.ok(['1.21.17','1.21.18','1.21.19','1.21.20','1.21.21'].includes(archive.card.version))
  assert.equal(archive.packs.length,1)
  assert.equal(archive.plugins.length,1)
  const [pack] = archive.packs, [plugin] = archive.plugins
  const pluginPackage = await readFile('plugin/package.json')
  const {name,version} = JSON.parse(pluginPackage)
  assert.equal(plugin.name,name)
  archive.card.version = card.data.character_version = plugin.version = version

  const regex = card.data.extensions.regex_scripts.find(rule=>rule.id==='teyvat-roaming-hide-plot')
  regex.findRegex = plotMarker.toString()
  card.data.extensions.regex_scripts.push({...regex,id:'teyvat-roaming-hide-commission',
    scriptName:'隐藏协会委托标记',findRegex:roamingCommissionLine.toString()},
    {...regex,id:'teyvat-roaming-hide-commission-progress',scriptName:'隐藏委托记录标记',findRegex:roamingCommissionProgressLine.toString()})
  const stage = card.data.extensions.dsh_tavern
  card.data.first_mes = coastOpening.text
  card.data.alternate_greetings = [roamOpening.text]
  card.data.scenario = '你以自己的身份来到了蒙德。望风海岸的荧和派蒙正准备寻人，星落湖的可莉正在等安柏发来讯号。沿你所在的现场继续。'
  const packPath = pack.path+'manifest.json'
  const manifest = await json(packPath)
  const coast = coastOpening.place
  const coastBackdrop = manifest.assets.find(asset=>asset.id==='map14-mondstadt-falcon-coast' && asset.kind==='backgrounds')
  assert.ok(coastBackdrop)
  const shoreBackdrop = structuredClone(coastBackdrop)
  const shoreVariant = shoreBackdrop.variants.entries.find(entry=>entry.id===shoreBackdrop.variants.default)
  const sourceHash = shoreVariant.content.media
  const sharp = createRequire(resolve(host,'tavern-plugin/packages/dsh-asset-library/package.json'))('sharp')
  const coastImage = await sharp(await read(pack.path+'media/'+sourceHash+'.'+manifest.blobs[sourceHash].ext))
    .extract({left:32,top:18,width:960,height:540}).webp({quality:90}).toBuffer()
  const coastHash = createHash('sha256').update(coastImage).digest('hex')
  const coastImagePath = 'media/'+coastHash+'.webp'
  manifest.blobs[coastHash] = {ext:'webp',mime:'image/webp',size:coastImage.length}
  manifest.files.push({path:coastImagePath,sha256:coastHash,size:coastImage.length})
  shoreVariant.content.media = coastHash
  manifest.assets.push({...shoreBackdrop,id:coast,name:'望风海岸',recall:{mode:'keyword',keywords:['望风海岸']}})
  const cataloguePath = plugin.path+'catalog.mjs'
  const catalogue = JSON.parse((await read(cataloguePath)).toString('utf8').trim().replace(/^export default /u,''))
  const headland = catalogue.places['map14-mondstadt-stormbearer-mountains']
  catalogue.places[coast] = {...headland,label:coastOpening.label,residents:['Paimon','Lumine'],enemies:[],rate:0,pool:[]}
  const lakeScene = stage.openings.scenes.primary
  const coastCast = [
    {figureId:'380e1900-c30d-4da7-a624-2dd79c5cbe95',emotion:'平静'},
    {figureId:'380e1900-c30d-4da7-a624-fed67f949f20',emotion:'平静'}
  ].map(({figureId,emotion})=>{
    assert.ok(manifest.figures.includes(figureId))
    return {figure:{figureId,packId:pack.id},outfitKey:'default',emotion}
  })
  stage.openings.scenes = {
    primary:{...lakeScene,greeting:greetingKey(coastOpening.text),title:coastOpening.title,summary:coastOpening.summary,
      background:{...lakeScene.background,assetId:coast},cast:coastCast},
    'alternate:0':{...lakeScene,greeting:greetingKey(roamOpening.text),title:roamOpening.title,summary:roamOpening.summary,
      cast:[{...lakeScene.cast[0],figure:stage.openings.lead}]}
  }
  validateCardOpenings(stage.openings)
  addCgRecallAliases(manifest.assets)
  const staging = manifest.assets.find(asset=>asset.kind==='directions' && asset.id==='journey-staging')
  staging.text = staging.text.split('\n只给正文已经发生的场面',1)[0]+'\n'+roamingStageDirections
  const video = manifest.assets.find(asset=>asset.kind==='videos' && asset.id==='roaming-white-title-video')
  assert.ok(video?.poster)
  const bundlePrefix = 'bundles/'+video.bundleKey+'/'
  const videoPath = bundlePrefix+video.entry
  const videoFile = manifest.files.find(file=>file.path===videoPath)
  assert.ok(videoFile)
  const clip = await readFile(openingVideo)
  Object.assign(videoFile,{size:clip.length,sha256:createHash('sha256').update(clip).digest('hex')})
  manifest.bundles[video.bundleKey].contentHash = await computeBundleHash(manifest.files.filter(file=>file.path.startsWith(bundlePrefix))
    .map(file=>({...file,path:file.path.slice(bundlePrefix.length)})))
  const entrance = manifest.assets.find(asset=>asset.kind==='entrances' && asset.id==='roaming-white-title')
  entrance.entrance = validateStageEntrance(roamingEntrance(video.id))
  await addRoamingStagePages(stage,await read(pack.path+bundlePrefix+video.poster),[coastOpening,roamOpening],coastImage)
  validateCardPages(stage.pages)
  validateOpeningSetupSpec(stage.openingSetup)
  pack.contentHash = manifest.contentHash = await computeContentHash(manifest)

  const oldClient = (await read(plugin.path+'client.js')).toString('utf8')
  const define = Object.fromEntries(['TABLE_DICE','LOCATION_MUSIC','BACKDROP_HASHES','FIGURE_STILLS'].map(key=>{
    const literal = oldClient.match(new RegExp('var define_TEYVAT_'+key+'_default=(\\{.*?\\});'))?.[1]
    assert.ok(literal,'Missing prior release data '+key)
    const jsonText = literal.replace(/([{,])((?:\\u[0-9a-fA-F]{4}|[a-zA-Z0-9_$])+):/g,'$1"$2":')
    return ['__TEYVAT_'+key+'__',JSON.stringify(JSON.parse(jsonText))]
  }))
  define.__TEYVAT_CAMPAIGN_PACK_ID__ = JSON.stringify(pack.id)
  const backdrops = JSON.parse(define.__TEYVAT_BACKDROP_HASHES__)
  backdrops[coast] = coastHash
  define.__TEYVAT_BACKDROP_HASHES__ = JSON.stringify(backdrops)
  define.__TEYVAT_PLOT_CGS__ = JSON.stringify(plotCgMedia(manifest.assets))
  const {tableAliases,tableMedia} = await tableClientOptions(resolve(clientSource))
  const client = await build({alias:tableAliases,plugins:[tableMedia],define,entryPoints:['plugin/client.js'],
    format:'iife',bundle:true,minifyWhitespace:true,write:false})
  const updated = new Map([
    ['dsh.json',encode(archive)],['card.json',encode(card)],[packPath,encode(manifest)],
    [pack.path+videoPath,clip],
    [pack.path+coastImagePath,coastImage],
    [cataloguePath,Buffer.from('export default '+JSON.stringify(catalogue)+'\n')],
    [plugin.path+'package.json',pluginPackage],[plugin.path+'client.js',client.outputFiles[0].contents],
    ...await Promise.all(['index.mjs','journey.mjs','roaming.mjs','roaming-plot.mjs','campaign.mjs','mondstadt.mjs','northern-plot.mjs','stage-cg.mjs','map-commission-sites.mjs']
      .map(async file=>[plugin.path+file,await readFile('plugin/'+file)]))
  ])
  await mkdir(dirname(output),{recursive:true})
  await writeZip(output,[
    ...[...zip.entries.values()].filter(entry=>!updated.has(entry.path)).map(entry=>
      ({path:entry.path,stream:()=>zip.stream(entry)})),
    ...[...updated].map(([path,data])=>({path,data}))
  ])
  console.log(JSON.stringify({version,output,entries:zip.entries.size,replaced:[...updated.keys()]}))
} finally {
  await zip.close()
}
