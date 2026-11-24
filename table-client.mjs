import { readFile } from 'node:fs/promises'
import path from 'node:path'

export async function tableClientOptions(root) {
  const read = file => readFile(path.join(root,file))
  const json = async file => JSON.parse(await read(file))
  const tableAliases = Object.fromEntries(['battle-fx','battle-weapons','battle-sound'].map(name=>['silly-teyvat/'+name,path.join(root,name+'.js')]))
  // Keep upstream's sample scheduling, elemental synth and keyframes. Card pages and
  // plugin panels resolve media through different host APIs instead of extension URLs.
  const soundIndex = await json('assets/battle-sound/index.json')
  const fxStyles = (await read('style.css')).toString()
  const weaponRules = fxStyles.slice(fxStyles.indexOf('#gi-battle .gw {'),fxStyles.indexOf('/* ---- Phones',fxStyles.indexOf('#gi-battle .gw {')))
  if (!weaponRules.includes('.gw-punch')) throw Error('上游武器动效样式已变化。')
  const tableMedia = {name:'portable-battle-assets',setup(api){
    api.onResolve({filter:/^teyvat-weapon-css$/},()=>({path:'weapon-css',namespace:'teyvat-css'}))
    api.onLoad({filter:/.*/,namespace:'teyvat-css'},()=>({loader:'text',contents:weaponRules.replaceAll('#gi-battle','.teyvat-weapon-fx')}))
    api.onLoad({filter:/[\\/]battle-fx\.js$/},async args=>{
      const original=await readFile(args.path,'utf8')
      const contents=original.replace('createParticles(canvas){','createParticles(canvas, pixelBudget=Infinity){')
        .replace('Math.min(2,globalThis.devicePixelRatio || 1)','Math.min(2,globalThis.devicePixelRatio || 1,Math.max(1,Math.sqrt(pixelBudget/Math.max(1,W*H))))')
        .replace('ctx.clearRect(0,0,canvas.width,canvas.height)','ctx.clearRect(0,0,W,H)')
      if (!contents.includes('pixelBudget/Math.max(1,W*H)')) throw Error('上游粒子画布尺寸接口已变化。')
      return {contents,resolveDir:root}
    })
    api.onLoad({filter:/[\\/]battle-weapons\.js$/},async args=>({
      contents:(await readFile(args.path,'utf8')).replace("card.querySelector('.tb-art img')","card.querySelector('img')")
        .replace(/^\s*if\(on\(\)&&!dialog\.classList\.contains\('gb-quake-big'\)\).*dialog\.offsetWidth.*$/m,'')
        .replace('const tick=()=>{const t=anim.effect','const tick=()=>{if(!on()){done();return;}const t=anim.effect')
        .replace('targets.forEach((t,i)=>mark(','if(on())targets.forEach((t,i)=>mark('),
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
  return {tableAliases,tableMedia}
}
