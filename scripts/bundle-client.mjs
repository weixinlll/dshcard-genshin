// Build the card plugin's browser entry against the same Silly Teyvat revision as the release.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const here = fileURLToPath(new URL('../',import.meta.url))
const [source, outputFile = 'dist/client.js'] = process.argv.slice(2)
if (!source) throw Error('Usage: npm run build:client -- <silly-teyvat-dist> [output.js]')
const root = path.resolve(source)
const read = file => readFile(path.join(root,file))
const json = async file => JSON.parse(await read(file))

const tableAliases = Object.fromEntries(['battle-fx','battle-weapons','battle-sound'].map(name=>['silly-teyvat/'+name,path.join(root,name+'.js')]))
// Keep upstream's sample scheduling, elemental synth and keyframes. Card pages and
// plugin panels resolve media through different host APIs instead of extension URLs.
const soundIndex = await json('assets/battle-sound/index.json')
const fxStyles = (await read('style.css')).toString()
const weaponRules = fxStyles.slice(fxStyles.indexOf('#gi-battle .gw {'),fxStyles.indexOf('/* ---- Phones',fxStyles.indexOf('#gi-battle .gw {')))
if (!weaponRules.includes('.gw-punch')) throw Error('上游武器动效样式已变化。')
const quakeRules=fxStyles.slice(fxStyles.indexOf('#gi-battle.gb-quake .tb-board'),fxStyles.indexOf('/* Table and frame */'))
  .replaceAll('#gi-battle.gb-quake .tb-board','.teyvat-match.gb-quake, #table.gb-quake #actors')
  .replaceAll('#gi-battle.gb-quake-big .tb-board','.teyvat-match.gb-quake-big, #table.gb-quake-big #actors')
const tableMedia = {name:'portable-battle-assets',setup(api){
  api.onResolve({filter:/^teyvat-weapon-css$/},()=>({path:'weapon-css',namespace:'teyvat-css'}))
  api.onLoad({filter:/.*/,namespace:'teyvat-css'},()=>({loader:'text',contents:weaponRules.replaceAll('#gi-battle','.teyvat-weapon-fx')+quakeRules}))
  api.onLoad({filter:/[\\/]battle-weapons\.js$/},async args=>({
    contents:(await readFile(args.path,'utf8')).replace("card.querySelector('.tb-art img')","card.querySelector('img')"),
    resolveDir:root
  }))
  api.onLoad({filter:/[\\/]battle-sound\.js$/},async args=>{
    const original=await readFile(args.path,'utf8')
    const portable=original.replace('clips = true','clips = true, resolveClip, getContext = sharedAudioContext')
      .replace('ctx ??= sharedAudioContext()','ctx ??= getContext()')
      .replace('withClips(api, ()','withClips(api, resolveClip, ()')
      .replace('function withClips(api, output)','function withClips(api, resolveClip, output)')
      .replace(/const clipBase = [\s\S]*?(?=const LAYERED)/,'const clipIndexReady = () => Promise.resolve('+JSON.stringify(soundIndex)+');\n')
      .replace('fetch(new URL(map[key].file, clipBase))','Promise.resolve(resolveClip(map[key].file)).then(url=>fetch(url))')
    if(portable.includes('clipBase') || !portable.includes('ctx ??= getContext()'))throw Error('上游音效接口已变化。')
    return {contents:portable,resolveDir:root}
  })
}}
const output = await build({
  alias: tableAliases, plugins:[tableMedia],
  entryPoints: [path.join(here, 'plugin/client.js')], bundle: true, format: 'iife', write: false
})
await mkdir(path.dirname(outputFile),{recursive:true})
await writeFile(outputFile,output.outputFiles[0].text)
