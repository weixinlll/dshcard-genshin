import assert from 'node:assert/strict'
import {readFile,mkdir} from 'node:fs/promises'
import {dirname,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import {tableClientOptions} from '../table-client.mjs'
import {plotMarker} from '../plugin/roaming-plot.mjs'
import {addRoamingStagePages,roamingStageDirections} from './roaming-stage-pages.mjs'
import {addCgRecallAliases} from '../plugin/stage-cg.mjs'

const [base,output,host,clientSource] = process.argv.slice(2)
assert.ok(base && output && host && clientSource,
  'Usage: node scripts/repack-roaming.mjs <base.dshcard> <output.dshcard> <DSHT root> <silly-teyvat-dist>')
assert.notEqual(resolve(base),resolve(output))
const hostModule = path => import(pathToFileURL(resolve(host,'tavern-plugin',path)).href)
const [{openZipFile},{writeZip},{computeContentHash},{validateCardPages}] = await Promise.all([
  hostModule('lib/domain/zip-file.js'),
  hostModule('packages/dsh-asset-library/lib/zip.js'),
  hostModule('packages/dsh-asset-library/src/asset-packs/index.js'),
  hostModule('lib/domain/card-status-panel.js')
])
const zip = await openZipFile(base)
const encode = value => Buffer.from(JSON.stringify(value))
try {
  const read = path => zip.readBuffer(zip.entries.get(path))
  const json = async path => JSON.parse((await read(path)).toString('utf8'))
  const archive = await json('dsh.json')
  const card = await json('card.json')
  assert.ok(['1.21.17','1.21.18','1.21.19','1.21.20'].includes(archive.card.version))
  assert.equal(archive.packs.length,1)
  assert.equal(archive.plugins.length,1)
  const [pack] = archive.packs, [plugin] = archive.plugins
  const pluginPackage = await readFile('plugin/package.json')
  const {name,version} = JSON.parse(pluginPackage)
  assert.equal(plugin.name,name)
  archive.card.version = card.data.character_version = plugin.version = version

  const regex = card.data.extensions.regex_scripts.find(rule=>rule.id==='teyvat-roaming-hide-plot')
  regex.findRegex = plotMarker.toString()
  const stage = card.data.extensions.dsh_tavern
  const packPath = pack.path+'manifest.json'
  const manifest = await json(packPath)
  addCgRecallAliases(manifest.assets)
  const staging = manifest.assets.find(asset=>asset.kind==='directions' && asset.id==='journey-staging')
  staging.text = staging.text.split('\n只给正文已经发生的场面',1)[0]+'\n'+roamingStageDirections
  const video = manifest.assets.find(asset=>asset.kind==='videos' && asset.id==='roaming-white-title-video')
  assert.ok(video?.poster)
  await addRoamingStagePages(stage,await read(pack.path+'bundles/'+video.bundleKey+'/'+video.poster))
  validateCardPages(stage.pages)
  pack.contentHash = manifest.contentHash = await computeContentHash(manifest)

  const oldClient = (await read(plugin.path+'client.js')).toString('utf8')
  const define = Object.fromEntries(['TABLE_DICE','LOCATION_MUSIC','BACKDROP_HASHES','FIGURE_STILLS'].map(key=>{
    const literal = oldClient.match(new RegExp('var define_TEYVAT_'+key+'_default=(\\{.*?\\});'))?.[1]
    assert.ok(literal,'Missing prior release data '+key)
    const jsonText = literal.replace(/([{,])((?:\\u[0-9a-fA-F]{4}|[a-zA-Z0-9_$])+):/g,'$1"$2":')
    return ['__TEYVAT_'+key+'__',JSON.stringify(JSON.parse(jsonText))]
  }))
  define.__TEYVAT_CAMPAIGN_PACK_ID__ = JSON.stringify(pack.id)
  const {tableAliases,tableMedia} = await tableClientOptions(resolve(clientSource))
  const client = await build({alias:tableAliases,plugins:[tableMedia],define,entryPoints:['plugin/client.js'],
    format:'iife',bundle:true,minifyWhitespace:true,write:false})
  const updated = new Map([
    ['dsh.json',encode(archive)],['card.json',encode(card)],[packPath,encode(manifest)],
    [plugin.path+'package.json',pluginPackage],[plugin.path+'client.js',client.outputFiles[0].contents],
    ...await Promise.all(['index.mjs','journey.mjs','roaming.mjs','roaming-plot.mjs','stage-cg.mjs']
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
