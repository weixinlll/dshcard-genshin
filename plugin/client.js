import { playExchange, exchangeText, playCardFlight, stopTableEffects, tossDice } from '../table-fx.mjs'
import { createTableAudio, readTableVolumes, readVoiceEnabled, writeVoiceEnabled, tableCue, writeTableVolumes } from '../table-audio.mjs'
import journeyCss, {seelieCss} from './journey-style.mjs'

window.__ModuleLoader__.load({
  id: 'dsh-card-silly-teyvat',
  factory(require) {
    const React = require('react'),
      h = React.createElement
    const regions = {
      Mondstadt: '蒙德',
      Liyue: '璃月',
      Inazuma: '稻妻',
      Sumeru: '须弥',
      Fontaine: '枫丹',
      Natlan: '纳塔',
      'Nod-Krai': '挪德卡莱',
      Snezhnaya: '至冬'
    }
    const grid = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }
    let stageEntryRequest = null
    const matchRules = [['standard','标准局'],['training','教学局']]
    const difficulties = [['easy','轻松'],['normal','普通'],['hard','困难']]
    const titleOf = (options,id) => options.find(([key])=>key===id)?.[1]
    const accents = {
      火: '#d36a45',
      水: '#408ac5',
      冰: '#58a2ae',
      草: '#759444',
      雷: '#9b71c1',
      风: '#4e9e8a',
      岩: '#bb944a',
      万能: '#af8c6b'
    }
    const diceIds={风:'anemo',火:'pyro',水:'hydro',冰:'cryo',雷:'electro',岩:'geo',草:'dendro'}
    const commissionPreference = 'teyvat:round-commission'
    const showCommission = () => {
      try { return localStorage.getItem(commissionPreference) !== 'off' }
      catch { return true }
    }
    function setCommission(value) {
      try { localStorage.setItem(commissionPreference,value ? 'on' : 'off') } catch {}
    }
    const bundledDice = __TEYVAT_TABLE_DICE__
    const locationMusic = __TEYVAT_LOCATION_MUSIC__
    const sceneAt = state => ({background:state.place,music:locationMusic[state.place],actors:state.stageActors})
    const travelTo = (state,id) => ({type:state.visited?.includes(id)?'travel':'explore',id})
    function stageLines(text, speaker, emotion) {
      return text.trim().split(/((?<![^\s。！？])(?:「[^」]+」|“[^”]+”))/u).flatMap((part,index)=>{
        const line = part.trim()
        if (!line) return []
        return [index % 2 ? {text:line.slice(1,-1),speaker,emotion} : {text:line}]
      })
    }
    const button = (title, fn, disabled = false, props = {}) =>
      h('button', { type: 'button', disabled, onClick: fn, ...props }, title)
    function cardFace(ui,item,detail=false) {
      if (item.art) return h('img',{alt:'',src:ui.assetUrl('cards/'+item.id+'.webp'),
        loading:detail?undefined:'lazy',decoding:'async'})
      return h('span',{className:'teyvat-card-emblem','data-foil':item.foil || 'neutral','aria-hidden':true})
    }
    const select = (label, value, set, list) =>
      h(
        'label',
        { style: { display: 'grid', gap: 4 } },
        label,
        h(
          'select',
          { value, onChange: (e) => set(e.target.value) },
          list.map(([v, title]) => h('option', { key: v, value: v }, title))
        )
      )
    const group = (title, ...children) =>
      h(
        'fieldset',
        { style: { minWidth: 0, margin: '10px 0', padding: 10 } },
        h('legend', null, title),
        ...children
      )
    const disclosure = (label, ...children) =>
      h('details', null, h('summary', null, label), ...children)
    const mapCache = new Map()
    function useCatalogue(ui, file) {
      const [list, setList] = React.useState([]),
        [error, setError] = React.useState('')
      React.useEffect(() => {
        if (!file) return
        let active = true
        const url = ui.assetUrl(file)
        if (!mapCache.has(url))
          mapCache.set(
            url,
            fetch(url)
              .then((r) => {
                if (!r.ok) throw Error()
                return r.json()
              })
              .catch((e) => {
                mapCache.delete(url)
                throw e
              })
          )
        mapCache.get(url).then(
          (rows) => {
            if (active) setList(rows)
          },
          () => {
            if (active) setError('资料载入失败，请重新打开面板。')
          }
        )
        return () => {
          active = false
        }
      }, [ui, file])
      return [list, error]
    }
    function Story({ ui, person }) {
      const [story, error] = useCatalogue(ui, 'stories/' + person.story + '.json')
      const [showLines, setShowLines] = React.useState(false)
      const [search, setSearch] = React.useState('')
      if (!story.dialogues) return h('p', { role: 'status' }, error || '正在翻阅人物志…')
      const lines = story.voiceLines || []
      return group(
        person.label + '的人物志',
        story.profile && h('p', null, story.profile),
        ...[...(story.description || []), ...(story.personality || []), ...(story.scenario || [])].map((s, i) =>
          h('p', { key: i }, s)
        ),
        ...(story.archive?.notes || []).map((note) =>
          h(
            'details',
            { key: note.title },
            h('summary', null, '旅途笔记 · ' + note.title),
            h('p', { style: { whiteSpace: 'pre-line' } }, note.text)
          )
        ),
        story.archive?.topics?.length > 0 &&
          h(
            'details',
            null,
            h('summary', null, story.archive.kind === 'enemy' ? '讨伐资料索引' : '角色资料索引'),
            h('p', null, story.archive.topics.join(' · ')),
            h('a', { href: story.archive.source, target: '_blank', rel: 'noreferrer' }, '查看中文资料来源')
          ),
        ...story.dialogues.map((p, i) =>
          h('details', { key: 'dialogue' + i }, h('summary', null, p.q), h('p', null, p.a))
        ),
        ...(story.greetings || []).map((s, i) =>
          h('details', { key: 'greeting' + i }, h('summary', null, '相遇片段 ' + (i + 1)), h('p', null, s))
        ),
        ...(story.notes || []).map((s, i) => h('p', { key: 'note' + i }, s)),
        lines.length > 0 &&
          h(
            'details',
            { onToggle: (e) => setShowLines(e.currentTarget.open) },
            h('summary', null, '角色原声台词（' + lines.length + '）'),
            showLines &&
              h(
                'div',
                null,
                h('input', {
                  type: 'search',
                  'aria-label': '查找台词',
                  placeholder: '按主题或台词查找',
                  value: search,
                  onChange: (e) => setSearch(e.target.value)
                }),
                ...lines
                  .filter((l) => (l.title + l.text).includes(search.trim()))
                  .map((l, i) =>
                    h(
                      'details',
                      { key: i },
                      h('summary', null, l.title),
                      h('p', { style: { whiteSpace: 'pre-line' } }, l.text)
                    )
                  )
              )
          )
      )
    }
    function FieldMeals({ v, act }) {
      const [dish, setDish] = React.useState('')
      const food = v.bag.filter((card) => card.fieldFood)
      const selected = food.find((card) => card.id === dish) || food[0]
      return h(
        'details',
        null,
        h('summary', null, '野外料理'),
        selected &&
          select(
            '恢复料理',
            selected.id,
            setDish,
            food.map((card) => [
              card.id,
              card.label + ' × ' + card.n + (card.fieldFood.revive ? ' · 复苏' : ' · 治疗')
            ])
          ),
        ...v.party.map((p) =>
          h(
            'div',
            { key: p.id, style: { ...grid, marginBlock: 6 } },
            h('span', null, p.label + ' · 生命 ' + p.hp + '/' + p.maxHp),
            selected &&
              button(
                '让' + p.label + '用餐',
                () => act({ type: 'eat', id: selected.id, person: p.id }),
                p.hp <= 0 ? !selected.fieldFood.revive : Boolean(selected.fieldFood.revive) || p.hp >= p.maxHp
              )
          )
        ),
        !selected && h('p', null, '背包里没有可以在战斗外食用的恢复料理。')
      )
    }
    function RivalGallery({v,ui,gameId,openRival}) {
      const [roster,setRoster] = React.useState(null)
      const [error,setError] = React.useState('')
      const [refresh,setRefresh] = React.useState(0)
      const [region,setRegion] = React.useState('')
      const [query,setQuery] = React.useState('')
      const [selected,setSelected] = React.useState('')
      const [detail,setDetail] = React.useState(null)
      const [detailError,setDetailError] = React.useState('')
      const opener = React.useRef(null), back = React.useRef(null)
      React.useEffect(()=>{
        let live=true
        setError('')
        ui.callHost('dsh-card-silly-teyvat/rivals',{gameId}).then(items=>{
          if (live) setRoster(items)
        }).catch(error=>{if(live)setError(error.message)})
        return ()=>{live=false}
      },[ui,gameId,v.revision,refresh])
      React.useEffect(()=>{
        setDetail(null)
        setDetailError('')
        if (!selected) return
        let live=true
        ui.callHost('dsh-card-silly-teyvat/rival-detail',{gameId,id:selected}).then(data=>{
          if (live) setDetail(data)
        }).catch(error=>{if(live)setDetailError(error.message)})
        return ()=>{live=false}
      },[ui,gameId,selected,v.revision,refresh])
      React.useLayoutEffect(()=>{
        if (!opener.current) return
        const {button,workspace,scroll} = opener.current
        if (selected) {
          if (workspace) workspace.scrollTop=0
          back.current?.focus({preventScroll:true})
        } else {
          if (workspace) workspace.scrollTop=scroll
          button.focus({preventScroll:true})
          opener.current=null
        }
      },[selected])
      const current = roster?.find(item=>item.id===selected)
      const story = detail?.story?.id===selected ? detail.story : null
      const needle = query.trim().toLocaleLowerCase()
      const matches = (roster || []).filter(item=>(!region || item.region===region) &&
        (!needle || [item.person,item.storyLocation,item.storyTitle].some(value=>value.toLocaleLowerCase().includes(needle))))
      const portrait = (item,priority=false) => item.portrait && h('img',{alt:'',src:ui.assetUrl('portraits/'+item.portrait),
        ...(priority ? {fetchPriority:'high'} : {loading:'lazy'}),decoding:'async'})
      return h('section',{'aria-label':'牌手见闻'},
        h('div',{hidden:!!current},
          h('div',{className:'teyvat-rival-toolbar'},
            h('input',{type:'search','aria-label':'搜索牌手或地点',placeholder:'搜索牌手、地点或故事',value:query,onChange:e=>setQuery(e.target.value)}),
            h('select',{'aria-label':'按地区筛选牌手',value:region,onChange:e=>setRegion(e.target.value)},
              h('option',{value:''},'全部地区'),...Object.entries(regions).map(([id,name])=>h('option',{key:id,value:id},name)))),
          error ? h('p',{role:'alert'},'无法读取牌手图鉴。 ',button('重试',()=>setRefresh(n=>n+1)))
          : !roster ? h('p',{role:'status'},'正在读取牌手图鉴…')
          : matches.length ? h('div',{className:'teyvat-rival-gallery'},
            ...matches.map(item=>button(h(React.Fragment,null,portrait(item),h('span',null,item.person)),e=>{
              const workspace=e.currentTarget.closest('.teyvat-workspace')
              opener.current={button:e.currentTarget,workspace,scroll:workspace?.scrollTop || 0}
              setSelected(item.id)
            },false,{key:item.id,className:item.foil?'teyvat-rival-cover teyvat-foil':'teyvat-rival-cover',
              'data-foil':item.foil,'aria-label':'查看'+item.person+'的资料'})))
          : h('p',null,'没有找到符合条件的牌手。')),
        current && h(React.Fragment,null,
          button('返回牌手图鉴',()=>setSelected(''),false,{ref:back,className:'teyvat-rival-back'}),
          h('article',{className:'teyvat-rival-detail'},
            portrait(current,true),
            h('div',null,
              h('header',null,h('small',null,current.storyLocation+' · '+current.tactic),h('h3',null,current.person)),
              detailError ? h('p',{role:'alert'},'暂时无法读取故事。 ',button('重试',()=>setRefresh(n=>n+1)))
                : !story && h('p',{role:'status'},'正在读取故事…'),
              story && h('section',{'aria-label':'牌手剧情'},
                h('h4',null,story.title),h('p',null,story.summary),
                h('small',null,story.strength+' · '+(story.rewardEarned?'已获得':'奖励')+'「'+story.reward+'」'),
                story.won && disclosure('结局回看 · '+story.endings.filter(entry=>entry.text).length+'/'+story.endings.length,
                  h('ol',{className:'teyvat-rival-routes'},...story.endings.filter(entry=>entry.text).map(entry=>
                    h('li',{key:entry.label},disclosure(entry.label,h('p',null,entry.text))))))),
              story && detail.profile && disclosure('人物资料',h('p',null,detail.profile)),
              h('footer',null,
                story && current.available && button(story.complete?'重玩故事':story.won?'探索另一条路线':story.active?'继续故事':'开始故事',
                  ()=>openRival(story),false,{className:'teyvat-journal-continue'}),
                current.available && button('直接切磋',()=>openRival({...current,practice:true})),
                !current.available && h('p',null,'切换扮演者后可邀这位牌手赴约。'))))))
    }
    function StoryJournal({v,act,fillInput,openStory,openRival,ui,openCard,stage,gameId,initialTab}) {
      const c=v.chronicle
      const [tab,setTab] = React.useState(initialTab || '主线')
      const [cover,setCover] = React.useState(null)
      const tabs=['主线','伙伴故事','牌手见闻','旅行记录']
      const coverPlace = c.destination || c.postscript?.place || v.place
      React.useEffect(()=>{
        if (!stage?.asset) return
        let live = true, url
        stage.asset({kind:'backgrounds',id:coverPlace,size:512}).then(blob=>{
          if (!live || !blob) return
          url = URL.createObjectURL(blob)
          setCover({place:coverPlace,url})
        }).catch(()=>{})
        return ()=>{live=false;if(url)URL.revokeObjectURL(url)}
      },[stage,coverPlace])
      function thread(t) {
        return h('article',{className:'teyvat-keepsake',key:t.title+'/'+t.ownerLabel+'/'+(t.opened || 0)},
          h('header',null,h('small',null,t.ownerLabel),h('h3',null,t.title)),h('p',null,t.fact || t.next),
          t.opened && t.next && h('p',null,t.next),
          !t.done && h('small',null,'接下来找'+t.label+(t.where?' · '+t.where:'')),
          !t.done && !t.here && t.waypoint && t.waypoint!==v.place && button('前往'+t.where,()=>act(travelTo(v,t.waypoint))),
          !t.done && t.here && fillInput && button('在舞台继续',()=>fillInput('我找'+t.label+'谈谈「'+t.title+'」的进展。')))
      }
      return h('section',{className:'teyvat-journal','aria-label':'任务与见闻'},
        h('nav',{'aria-label':'手记分类'},...tabs.map(title=>button(title,()=>setTab(title),false,{key:title,'aria-pressed':tab===title}))),
        tab==='主线' ? h('div',{className:'teyvat-journal-spread'},
          h('aside',null,h('h3',null,'第七封回执'),h('ol',{'aria-label':'主线进度'},...c.chapters.map(chapter=>
            h('li',{key:chapter.label,'data-status':chapter.status,'aria-current':chapter.status==='active'?'step':undefined},
              h('span',null,chapter.label),
              h('small',null,{done:'已完成',active:'当前',locked:'未解锁'}[chapter.status]))))),
          h('article',{className:'teyvat-journal-paper'},
            cover?.place===coverPlace && h('img',{className:'teyvat-journal-cover',src:cover.url,alt:''}),
            h('header',null,h('small',null,c.ending?'主线已完成':c.destinationLabel),h('h3',null,c.ending || c.chapter)),
            c.opening && h('p',null,'一张七孔蓝纸，一笔没人肯认的车费。学徒邮差禾禾在等你帮她查清，第七个座位究竟留给了谁。'),
            h('p',{className:'teyvat-journal-objective'},c.legacy || c.goal),
            !c.ending && button(c.opening && c.here?'在舞台开始主线':c.here?'在舞台继续主线':'跟随线索前往'+c.destinationLabel,openStory,false,{className:'teyvat-journal-continue'}),
            c.postscript && !c.postscript.seen && button('在'+c.postscript.location+'查看尾声',openStory,false,{className:'teyvat-journal-continue'}),
            c.postscript?.seen && disclosure('尾声 · '+c.postscript.name,h('p',null,c.postscript.text)),
            c.entries.length>0 && disclosure('已取得的线索',h('ol',null,...c.entries.map(e=>h('li',{key:e.key},e.fact))))))
        : tab==='伙伴故事' ? h('section',{className:'teyvat-journal-entries','aria-label':tab},
          ...v.threads.filter(t=>!t.done).map(thread),...v.leads.map(thread),
          ...v.invitations.filter(scene=>scene.followUp).map(scene=>h(Invitation,{
            key:scene.person,scene,act,ui,fillInput,portrait:[...v.party,...v.nearby].find(p=>p.id===scene.person)?.portrait})),
          v.threads.some(t=>t.done) && disclosure('已收束的人物线',...v.threads.filter(t=>t.done).map(thread)))
        : tab==='牌手见闻' ? h(RivalGallery,{v,ui,gameId,openRival})
        : h('section',{className:'teyvat-journal-entries','aria-label':tab},
          ...v.trips.filter(t=>t.result).map(t=>h('div',{key:t.person,className:'teyvat-keepsake'},
            h('strong',null,t.label+' · '+t.item),h('p',null,t.result),
            t.answer && h('p',null,'当初留下的话：「'+t.answer+'」'))),
          v.fieldNotes?.length>0 && h('dl',null,...v.fieldNotes.map(n=>h(React.Fragment,{key:n.location},
            h('dt',null,n.location),h('dd',null,n.words)))),
          v.court?.finished && disclosure('仙灵归庭',h(Seelie,{v,act,ui,fillInput,openCard})),
          v.log.length ? h('ol',null,...v.log.slice(-8).reverse().map((item,i)=>h('li',{key:i},item)))
            : h('p',null,'完成当地委托、引仙灵或与伙伴赴约后，旅途的见闻会记在这里。')))
    }
    function Companions({ v, act, ui, openWardrobe, fillInput }) {
      const [selected,setSelected] = React.useState(null)
      const [gift,setGift] = React.useState('')
      const [reading,setReading] = React.useState(null)
      const [roster,error] = useCatalogue(ui,'roster.json')
      const [search,setSearch] = React.useState('')
      const [role,setRole] = React.useState(v.party[0].id)
      const people = [...new Map([...v.party.slice(1),...v.nearby].map(p=>[p.id,p])).values()]
      const person = people.find(p=>p.id===selected) || people[0]
      const story = roster.find(p=>p.id===person?.id)?.story
      const inParty = v.party.some(p=>p.id===person?.id)
      const item = v.bag.find(c=>c.id===gift) || v.bag[0]
      const matches=roster.filter(p=>p.label.includes(search.trim()))
      const chosen=matches.find(p=>p.id===role) || matches[0]
      return h('section',{className:'teyvat-companion-screen','aria-label':'同行伙伴'},
        h('header',{className:'teyvat-companion-toolbar'},
          h('strong',null,'当前扮演 · '+v.party[0].label),
          openWardrobe && button('人物志',openWardrobe),
          h(FieldMeals,{v,act}),
          disclosure('更换扮演角色',
            h('input',{type:'search','aria-label':'查找角色',value:search,onChange:e=>setSearch(e.target.value)}),
            select('扮演角色',chosen?.id || '',setRole,matches.map(p=>[p.id,p.label])),
            chosen && button('以此身份旅行',()=>act({type:'traveler',id:chosen.id}),chosen.id===v.party[0].id),
            error && h('p',{role:'alert'},error))),
        people.length ? h('div',{className:'teyvat-companion-gallery'},
          h('nav',{className:'teyvat-companion-roster','aria-label':'选择伙伴'},...people.map(p=>button(
            h(React.Fragment,null,p.portrait && h('img',{src:ui.assetUrl('portraits/'+p.portrait),alt:''}),h('span',null,p.label)),
            ()=>setSelected(p.id),false,{key:p.id,'aria-pressed':p.id===person.id}))),
          h('article',{className:'teyvat-companion-portrait'},
            person.portrait && h('img',{src:ui.assetUrl('portraits/'+person.portrait),alt:''}),
            h('div',null,h('small',null,inParty?'同行中':'在此可遇见'),h('h3',null,person.label),
              h('p',null,'信赖 '+person.trust+' / 5'+(inParty?' · 生命 '+person.hp+' / '+person.maxHp:'')),
              person.localLead && h('p',{className:'teyvat-companion-lead'},person.localLead),
              h('div',{className:'teyvat-companion-actions'},
                fillInput && button('回舞台交谈',()=>fillInput('我走到'+person.label+'身边，想聊聊这里的见闻。'),false,{className:'teyvat-primary'}),
                !inParty && button('邀请同行',()=>act({type:'join',id:person.id}),v.party.length>=4),
                button('切磋',()=>act({type:'duel',id:person.id}),!v.deckSize)),
              disclosure('更多互动',
                inParty && button('留在此地',()=>act({type:'leave',id:person.id})),
                item && select('赠送的行动牌',item.id,setGift,v.bag.map(c=>[c.id,c.label+' × '+c.n])),
                item && button('赠礼',()=>act({type:'gift',person:person.id,id:item.id})),
                person.memories?.length>0 && disclosure('共同记忆',h('ul',null,...person.memories.map((line,index)=>h('li',{key:index},line)))),
                story && button(reading===person.id?'收起人物故事':'人物故事',()=>setReading(reading===person.id?null:person.id)),
                story && reading===person.id && h(Story,{key:person.id,ui,person:{...person,story}})))))
          : h('p',null,'这里暂时没有可交谈的伙伴。'))
    }
    function Invitation({ scene, act, portrait, ui, fillInput }) {
      const [words, setWords] = React.useState('')
      const respond = (action) => act({ type:'invitation', person:scene.person, action, ...(action === 'answer' ? {words} : {}) })
      const follow = scene.followUp
      return h('section', {className:'teyvat-invitation','aria-label':scene.title},
        h('header', null,
          portrait && h('img',{className:'teyvat-invite-portrait',alt:'',width:46,height:62,src:ui.assetUrl('portraits/'+portrait)}),
          h('div',null,h('small',null,scene.label + (scene.replay ? ' · 重温邀约' : scene.away ? ' · 路上续话' : ' · 伙伴邀约')),h('h3',null,scene.title))),
        h('p',null,scene.scene),
        scene.quote && h('blockquote',null,'「'+scene.quote+'」'),
        scene.replay && h('small',null,'正在重温另一种走法。聊天会记得第一次赴约的经历。'),
        scene.hook && !follow?.answer && h('p',null,scene.hook),
        follow && (follow.answer ? h('div',{className:'teyvat-keepsake'},
          h('strong',null,follow.prompt),h('p',null,'「'+follow.answer+'」'),h('p',null,follow.reply)) :
          h('form',{onSubmit:e=>{e.preventDefault();if(words.trim())respond('answer')}},
            h('label',null,follow.prompt,h('input',{value:words,maxLength:100,required:true,onChange:e=>setWords(e.target.value)})),
            h('button',{type:'submit',disabled:!words.trim()},'把这句话留给'+scene.label))),
        fillInput && !scene.away && button('回舞台和'+scene.label+'聊聊',()=>fillInput('我想和'+scene.label+'聊聊「'+scene.title+'」的事。'),
          false,{className:'teyvat-narrative-link'}),
        scene.endings.length > 0 && disclosure('邀约留念 · '+scene.endings.length+'/2',
          h('ul',null,...scene.endings.map(e=>h('li',{key:e},e))),
          scene.options.some(o=>o.action==='revisit') && button('从分歧处重温',()=>respond('revisit'))))
    }
    function Seelie({ v, act, ui, openCard, offer, fillInput }) {
      const court = v.court
      const [words,setWords] = React.useState('')
      const dispatch = (move,index) => act({type:'court', place:v.place, move, index})
      const otherCourts = h('div', {style:grid}, ...v.courtPlaces.filter(p => p.id !== v.place).map(p =>
        button(p.label+' · '+p.found+'/'+p.total, () => act(travelTo(v,p.id)), false, {key:p.id})))
      if (!court) return group('仙灵之庭', h('p',null,'选一处去看看。每座庭都有两条光路，第一次走通各有一张牌。'), otherCourts)
      const result = court.routes.find(r => r.result)
      const directions = court.lamps.map(l => l.name).join('、')
      return h('section',{className:'seelie-court','aria-label':court.title},
        h('div',{className:'seelie-land'},
          h('div', {className:'seelie-heading'}, h('small',null, v.location+' · 仙灵之庭'), h('h3',null,court.title)),
          h('div',{className:'seelie-lamps','aria-label':'三盏石灯'}, ...court.lamps.map((l,i) =>
            button(h(React.Fragment,null,h('i',{'aria-hidden':true}),h('span',null,l.name),h('small',null,l.lit?'已亮':'未亮')),
              ()=>dispatch('touch',i),court.finished,{key:l.name,'aria-label':l.name+'灯，'+(l.lit?'已亮':'未亮'),'aria-pressed':l.lit})))),
        h('div',{className:'seelie-body'},
          result ? h(React.Fragment,null,
            h('h4',null,result.title),h('p',null,result.result),h('p',{role:'status'},court.feedback),
            result.question && h('div',{className:'seelie-talk'},h('strong',null,v.party.find(p=>p.id===court.partner).label),
              h('p',null,'「'+result.question+'」'),result.answer ? h('p',null,'你说：「'+result.answer+'」') :
                h('form',{onSubmit:e=>{e.preventDefault();if(words.trim())act({type:'court',place:v.place,move:'answer',words})}},
                  h('label',null,'你想怎么回答？（可选）',h('input',{maxLength:100,value:words,onChange:e=>setWords(e.target.value)})),
                  h('button',{type:'submit',disabled:!words.trim()},'留下回答'))),
            openCard && button('在牌组查看「'+result.rewardName+'」',()=>openCard(result.reward)),
            result.question && fillInput && button('回舞台作答',()=>fillInput('引仙灵归庭后，我想回答伙伴刚才的问题：「'+result.question+'」')))
          : court.trail ? h(React.Fragment,null,h('p',null,'仙灵正在光路前方等你。'),
            ...court.trail.directions.map((direction,index)=>button(direction,()=>dispatch('follow',index),false,{key:index})))
          : h(React.Fragment,null,
            h('p',null,court.scene),
            h('p',{className:'seelie-rule'},'点石灯会翻转它和紧邻的灯。照着想走的那条路配出亮暗，再引仙灵过去。'),
            h('div',{className:'seelie-paths'},...court.routes.map((r,i) =>
              h('div',{key:r.title,className:r.ready?'ready':''},
                h('strong',null,r.title),h('p',null,r.intent),
                h('div',{className:'seelie-pattern','aria-label':directions+'从左到右'},...r.lights.map((on,j)=>
                  h('span',{key:j},(on?'●':'○')+' '+(on?'亮':'暗')))),
                h('div',{className:'seelie-prize'},r.art && h('img',{src:ui.assetUrl('cards/'+r.reward+'.webp'),alt:'',loading:'lazy'}),
                  h('small',null,(r.collected?'已获得':'可获得')+' · '+r.rewardName)),h('small',null,r.effect),
                r.ready && button(offer?'到舞台引仙灵':'引仙灵'+r.title,()=>offer ? offer() : dispatch('guide',i))))),
            h('div',{role:'status',className:'seelie-echo'},court.feedback),
            court.assist && button(court.assist,()=>dispatch('assist')),
            disclosure('元素视野 · 查看下一步',...court.routes.map(r=>h('p',{key:r.title},r.title+'：'+
              (r.collected?'这只仙灵已经归庭。':r.ready?'光路已经连通。':'试着碰一下'+r.hint+'灯。'))))),
          disclosure('查看其他仙灵之庭', otherCourts)))
    }
    function Deck({ v, act, ui, initialCard, readOnly }) {
      const [selected, setSelected] = React.useState(initialCard || '')
      const [query,setQuery] = React.useState('')
      const [mode,setMode] = React.useState('owned')
      const [catalogue,setCatalogue] = React.useState(null)
      const [error,setError] = React.useState(false)
      React.useEffect(()=>{
        if (mode!=='all' || catalogue || error) return
        let active=true
        ui.callHost('dsh-card-silly-teyvat/card-catalogue',{}).then(rows=>{
          if (active) setCatalogue(rows)
        }).catch(()=>{if(active)setError(true)})
        return ()=>{active=false}
      },[ui,mode,catalogue,error])
      const all = React.useMemo(()=>{
        if (!catalogue) return []
        const owned = new Map(v.bag.map(item=>[item.id,item]))
        return catalogue.map(item=>({...item,n:0,count:0,...owned.get(item.id)}))
      },[catalogue,v.bag])
      const cards = (mode==='all'?all:v.bag).filter(c=>(mode!=='deck'||c.count>0)&&c.label.includes(query.trim()))
      const card = cards.find(c=>c.id===selected) || cards[0]
      return h('section',{className:'teyvat-deck','aria-label':'牌组管理'},
        h('div',null,
          h('div',{className:'teyvat-deck-tools'},h('h3',null,'牌组 '+v.deckSize+' / 30'),
            h('input',{type:'search','aria-label':'搜索行动牌',placeholder:'搜索行动牌',value:query,onChange:e=>setQuery(e.target.value)}),
            h('select',{'aria-label':'牌册范围',value:mode,onChange:e=>setMode(e.target.value)},
              h('option',{value:'owned'},'已收藏'),h('option',{value:'deck'},'已入组'),h('option',{value:'all'},'完整牌库'))),
          mode==='all' && !catalogue ? h('p',{role:error?'alert':'status'},
            error ? h(React.Fragment,null,'暂时无法打开牌库。 ',button('重试',()=>setError(false))) : '正在打开牌库…') :
          cards.length ? h('div',{className:'teyvat-collection'}, ...cards.map(c=>
            button(h(React.Fragment,null,cardFace(ui,c),h('strong',null,c.label),
              h('small',null,c.n?'入组 '+c.count+' / '+c.n:'未收藏')),
            ()=>setSelected(c.id),false,{key:c.id,className:c.foil?'teyvat-foil':undefined,'data-foil':c.foil,
              'data-owned':c.n>0,'aria-pressed':c.id===card?.id}))) : h('p',null,'没有符合条件的行动牌。')),
        card && h('section',{className:'teyvat-card-detail'},
          h('div',{className:card.foil?'teyvat-card-display teyvat-foil':'teyvat-card-display','data-foil':card.foil},cardFace(ui,card,true)),
          h('h3',null,card.label),h('small',null,card.cost+' 骰'),h('p',null,card.text),
          card.source && h('small',null,card.source.person+' · 「'+card.source.title+'」挑战胜利后获得'),
          card.n>0 && h(React.Fragment,null,h('small',null,'已入组 '+card.count+' · 拥有 '+card.n),
            !readOnly && h('div',{style:grid},button('移出一张',()=>act({type:'deck',id:card.id,amount:-1}),!card.count),
              button('加入牌组',()=>act({type:'deck',id:card.id,amount:1}),card.count>=card.n||v.deckSize>=30)),
            !readOnly && v.deckSize>=30 && card.count<card.n && h('small',null,'牌组已满，先选一张牌移出。'))))
    }
    function BattleDeck({ ui, gameId }) {
      const [inventory,setInventory] = React.useState(null)
      const [error,setError] = React.useState(false)
      React.useEffect(()=>{
        if (error) return
        let active = true
        ui.callHost('dsh-card-silly-teyvat/deck-view',{gameId}).then(result=>{
          if (active) setInventory(result)
        },()=>{ if (active) setError(true) })
        return ()=>{ active = false }
      },[ui,gameId,error])
      if (inventory) return h(Deck,{v:inventory,ui,readOnly:true})
      return error ? h('p',{role:'alert'},'牌册载入失败。 ',button('重试',()=>setError(false)))
        : h('p',{role:'status'},'正在打开牌册…')
    }
    function Exchange({ events }) {
      if (!events?.length) return null
      return h('section', { 'aria-label': '行动结果', 'aria-live': 'polite', className:'teyvat-exchange' },
        h('strong', null, '刚才的交锋'),
        ...events.map((e,i) => h('div', {key:i, style:{borderInlineStart:'3px solid '+(accents[e.element] || '#b89d74'),paddingInlineStart:8}},
          (e.source ? e.source+' → ' : '')+exchangeText(e))))
    }
    function Table({ b, ui, act, boardRef, beat, lastEnemy, roll, diceArt }) {
      const [selected, setSelected] = React.useState([]),
        [hand, setHand] = React.useState(null),
        [die, setDie] = React.useState(null),
        [tuning, setTuning] = React.useState(false),
        [move, setMove] = React.useState(null),
        [redraw, setRedraw] = React.useState([]),
        [pendingPick, setPendingPick] = React.useState(null),
        [target, setTarget] = React.useState('')
      const allies = b.units.filter((u) => u.side === 'party'),
        index = hand,
        c = index === null ? null : b.hand?.[index]
      React.useLayoutEffect(()=>{
        const board=boardRef.current
        return ()=>stopTableEffects(board)
      },[boardRef])
      React.useLayoutEffect(()=>{
        if (roll && boardRef.current) tossDice(boardRef.current.querySelectorAll('[data-die]'),roll.indices)
      },[roll])
      const who = allies.find((u) => u.id === target) || allies.find((u) => u.active) || allies[0]
      const paymentDie = b.tunable?.includes(die) ? die : null
      const targetId = c?.targets.includes('') ? '' : c?.targets.includes(who?.id) ? who.id : c?.targets[0]
      const skill = b.moves?.[move]
      const skillPayment = selected.length ? selected : skill?.payment
      const validSkillPayment = skill?.ok && (!selected.length || (
        selected.length === skill.cost &&
        selected.filter(i => b.dice[i] === skill.element || b.dice[i] === '万能').length >= skill.matching
      ))
      const cardPayment = selected.length && c?.cost ? selected : c?.payment
      const payment = skill ? skillPayment : c ? cardPayment : []
      const affected = skill?.ok ? (skill.ally ? [who?.id] : skill.affected) : c && !tuning && targetId ? [targetId] : []
      const rolling = b.rolling || b.extraRoll
      function clearSelection() {
        setSelected([])
        setMove(null)
        setHand(null)
        setDie(null)
        setTuning(false)
        setTarget('')
      }
      const submit = (action) => {
        clearSelection()
        setPendingPick(null)
        return act(action)
      }
      const toggle = (i) => setSelected((ids) => (ids.includes(i) ? ids.filter((v) => v !== i) : [...ids, i]))
      const dice = b.dice.map((d, i) =>
        button(diceArt[d] ? h('img',{src:diceArt[d],alt:''}) : d, () => tuning ? setDie(i) : toggle(i),
          rolling ? !b.reroll : b.force || Boolean(b.choices?.length) || tuning && !b.tunable?.includes(i), {
              key: i,
              title: payment?.includes(i) ? '将消耗 · '+d+'骰' : d+'骰',
              'aria-label':d+'元素骰',
              className:'teyvat-die',
              'data-die':'',
              'data-payment': !rolling && !tuning && payment?.includes(i) ? '' : undefined,
              'aria-pressed': tuning ? paymentDie===i : selected.includes(i),
              style: {
                '--die':accents[d] || '#a9977f'
              }
            })
      )
      const active = allies.find((u) => u.active) || allies[0]
      const row = (side, name) => h('section',{className:'teyvat-table-row','data-side':side,'aria-label':name},
        h('div',{className:'teyvat-fighters'},...b.units.filter(u=>u.side===side).map(u =>
          h('div', {key:u.id,className:u.active?'teyvat-on-field teyvat-foil':'teyvat-on-field','data-fighter':u.id,'data-active':u.active,
            'data-defeated':u.hp<=0,'data-aim':affected.includes(u.id) ? '' : undefined,'data-casting':beat?.actor===u.id?'':undefined,
            style:{'--element':accents[u.element] || '#a89b7a'}},
            u.portrait && h('img',{alt:'',src:ui.assetUrl('portraits/'+u.portrait)}),
            h('b',{className:'teyvat-life','data-life':'',title:'生命 '+u.hp+'/'+u.max},u.hp),
            h('span',{className:'teyvat-energy','aria-label':'能量 '+u.energy+'/'+u.cap},
              ...Array.from({length:u.cap},(_,i)=>h('i',{key:i,'data-filled':i<u.energy}))),
            h('span',{className:'teyvat-fighter-name'},u.label),
            u.side==='party' && (skill?.ally ? u.hp>0 : c && !tuning && c.targets.includes(u.id)) &&
              button('选择'+u.label,()=>setTarget(u.id),false,{className:'teyvat-pick-target','aria-pressed':affected.includes(u.id)}),
            (u.shield || u.aura?.length) ? h('small',{className:'teyvat-fighter-effect'},[u.shield && '盾 '+u.shield, ...u.aura].filter(Boolean).join(' · ')) : null))))
      const show = (action, cards, review) => h('div',{className:'teyvat-table-layout'},
          h('div',{className:'teyvat-match',ref:boardRef,'data-rolling':rolling?'':undefined,'data-review':review?'':undefined},
            h('div',{className:'teyvat-field'},
              row('enemy','对手'),
              h('div',{className:'teyvat-clash'},
                h('div',{className:'teyvat-intent',role:'status'},
                  h('small',null,'对手预告'),h('strong',null,b.intent || b.tactic?.hint || '当前没有行动预告')),
                (beat || lastEnemy) && h('div',{className:'teyvat-beat','data-side':beat?.side || 'enemy',role:'status'},
                  h('small',null,beat?.title || '上次对手结算'),
                  h('strong',null,beat ? beat.text : exchangeText(lastEnemy)))),
              row('party','我方')),
            !rolling && h('div',{className:'teyvat-tray'},h('small',null,tuning?'选一枚骰子':'元素骰 · '+b.dice.length),
              h('div',{className:'teyvat-dice-grid',role:'group','aria-label':'手动选骰'},...dice),
              selected.length > 0 && button('恢复自动选骰', () => setSelected([]))),
            !rolling && b.deckLeft !== undefined && h('div',{className:'teyvat-draw-stack',title:'牌库剩余 '+b.deckLeft+' 张'},
              h('b',null,b.deckLeft),h('small',null,'牌库')),
            b.effects?.length ? h('small',{className:'teyvat-effects'},b.effects.join('、')) : null,
            review && h('div',{className:'teyvat-review'},review),
            h('div',{className:'teyvat-table-actions'},action),
            cards && h('div',{className:'teyvat-table-hand'},cards)))
      if (rolling)
        return show(
          h('section',{className:'teyvat-roll','aria-label':'投掷阶段'},
            h('header',null,h('h3', null, '投掷元素骰'),h('small',null,b.extraRoll?'追加重投':'第 '+b.number+' 回合')),
            h('p', null, b.reroll ? '点选要重投的骰子。' : '骰子已确定。'),
            h('div', {className:'teyvat-dice-grid','aria-label':'元素骰'}, ...dice),
            h(
              'div',
              { style: grid },
              b.reroll &&
                button(
                  '重投所选骰子',
                  () => {
                    act({ type: 'reroll', indices: selected })
                    setSelected([])
                  },
                  !selected.length
                ),
              button('确认骰子', () => {
                setSelected([])
                act(b.extraRoll ? { type: 'reroll', indices: [] } : { type: 'ready' })
              },false,{className:'teyvat-primary'})
            ),
            b.openingHand && h('details',{className:'teyvat-starting-cards'},h('summary',null,'查看起手牌并换牌'),
              h('div',{className:'teyvat-opening-hand'},...b.openingHand.cards.map((item,i)=>button(
                h(React.Fragment,null,cardFace(ui,item),
                  h('strong',null,item.label)),()=>setRedraw(indices=>indices.includes(i)?indices.filter(index=>index!==i):[...indices,i]),
                  redraw.length>=b.openingHand.limit && !redraw.includes(i),
                  {key:i,className:item.foil?'teyvat-foil':undefined,'data-foil':item.foil,'aria-pressed':redraw.includes(i),title:item.text}))),
              button('更换所选起手牌',()=>{
                submit({type:'redraw-opening',indices:redraw})
                setRedraw([])
              },!redraw.length))
          )
        )
      if (b.choices?.length) {
        const picked = b.choices.find(item=>item.id===pendingPick)
        return show(null,null,h('section',{className:'teyvat-pending-picker','aria-label':'选择一张牌'},
          h('h3',null,'选择一张牌'),
          h('div',{className:'teyvat-pending-cards'},...b.choices.map(item=>
            button(h(React.Fragment,null,h('b',null,item.cost),cardFace(ui,item),
              h('span',null,item.label)),()=>setPendingPick(item.id),false,{key:item.id,className:item.foil?'teyvat-foil':undefined,'data-foil':item.foil,
                'aria-pressed':pendingPick===item.id}))),
          h('div',{className:'teyvat-pending-review'},
            h('p',{'aria-live':'polite'},picked ? picked.text || picked.label : '选一张牌查看效果。'),
            button('确认选择',()=>submit({type:'choose',id:picked.id}),!picked,{className:'teyvat-primary'}))))
      }
      const switchers = allies
        .filter((u) => u.hp > 0 && (b.force || !u.active))
        .map((u) => button('换上' + u.label, () => submit({ type: 'switch', id: u.id, dice: selected.length ? selected : undefined }), false, { key: u.id }))
      if (b.force) return show(group('选择下一位出战角色', ...switchers))
      const review = skill ? h('section',{'aria-label':'招式预览'},
        h('div',{className:'teyvat-review-text',role:'status'},h('strong',null,skill.label),
          h('p',null,skill.reason || skill.preview || skill.kind),
          skill.ok && h('small',null,validSkillPayment ? (skillPayment.length ? '消耗 '+skillPayment.map(i=>b.dice[i]+'骰').join('、') : '无需骰子') : '请选择符合费用的元素骰。'),
          skill.ally && h('small',null,'目标 · '+who.label)),
        h('div',{className:'teyvat-review-actions'},button('收起',clearSelection),
          button('确认出招',()=>submit({type:'skill',move,target:skill.ally?who.id:null,dice:skillPayment}),!validSkillPayment,{className:'teyvat-primary'}))) : c ? h('section',{'aria-label':tuning?'元素调和':'手牌预览'},
        c.art && h('img',{className:'teyvat-review-art',alt:'',src:ui.assetUrl('cards/'+c.id+'.webp')}),
        h('div',{className:'teyvat-review-text',role:'status'},h('strong',null,c.label),
          h('p',null,tuning ? '弃置此牌，将所选骰子调成'+active.element+'骰。' : c.text),
          !tuning && !c.targets.length && h('small',null,c.reason),
          h('small',null,tuning ? (paymentDie==null ? '从骰区选择一枚骰子' : b.dice[paymentDie]+'骰 → '+active.element+'骰') : c.cost ? (cardPayment?.length===c.cost ? '消耗 '+cardPayment.map(i=>b.dice[i]+'骰').join('、') : '费用 '+c.cost+' 骰') : '无需骰子')),
        h('div',{className:'teyvat-review-actions'},tuning ? [
          button('确认调和',()=>submit({type:'tune',index,die:paymentDie}),paymentDie==null,{key:'confirm',className:'teyvat-primary'}),
          button('返回出牌',()=>{setTuning(false);setDie(null)},false,{key:'cancel'})
        ] : [
          button('收起',clearSelection,false,{key:'cancel'}),
          button('打出'+c.label,()=>submit({type:'card',index,target:targetId || null,dice:cardPayment}),!c.targets.includes(targetId) || cardPayment?.length!==c.cost,{key:'confirm',className:'teyvat-primary'}),
          button('元素调和',()=>{setTuning(true);setSelected([])},!b.tunable?.length,{key:'tune'})
        ])) : null
      return show(
        h(React.Fragment,null,
          h(
            'div',
            { className:'teyvat-action-bar',role:'group','aria-label':'选择技能' },
            ...b.moves.map((m, i) =>
              button(
                h(React.Fragment,null,m.icon && h('img',{alt:'',src:ui.assetUrl('skills/'+m.icon)}),
                  h('strong',null,m.label),h('small',null,m.price)),
                () => { setMove(move === i ? null : i); setHand(null); setSelected([]); setTuning(false); setDie(null) },
                false,
                { key: i, title: m.kind, className:'teyvat-skill', 'data-usable': String(m.ok), 'aria-pressed': move === i }
              )
            ),
            button('结束回合', () => submit({ type: 'end' }),false,{className:'teyvat-end'})
          ),
          switchers.length > 0 && disclosure('换人',...switchers),
          disclosure('托管或撤离',
            button('自动一步', () => submit({ type: 'auto' })),
            button('代打本回合', () => submit({ type: 'auto-round' })),
            button('尝试撤离', () => submit({ type: 'flee' })))
        ),
        h(React.Fragment,null,
          h('small',{className:'teyvat-hand-label'},'手牌 · '+(b.hand?.length || 0)),
          b.hand?.length > 0 &&
                h('div',{className:'teyvat-hand',role:'group','aria-label':'选择手牌'},...b.hand.map((item,i)=>
                  button(h(React.Fragment,null,cardFace(ui,item),
                    h('b',{className:'teyvat-hand-cost',title:'费用 '+item.cost+' 骰'},item.cost),h('span',{className:'teyvat-card-label'},item.label)),
                    ()=>{setHand(i===index?null:i);setMove(null);setSelected([]);setTuning(false);setDie(null)},false,{key:i,className:item.foil?'teyvat-foil':undefined,
                    'data-foil':item.foil,'data-hand-index':i,'aria-pressed':i===index,
                    style:{'--tilt':Math.max(-9,Math.min(9,(i-(b.hand.length-1)/2)*3))+'deg'}})))),review)
    }
    const seeliePaths = {
      'expansion-starfell-lake': [
        {image:'map14-mondstadt-cider-lake',steps:['仙灵贴着芦苇钻进浅滩，小鱼一齐散开。','它在水边的石座上方绕了一圈，等你们跟上。']},
        {image:'home-mondstadt-travelers-cove',steps:['仙灵掉头飞向旧栈桥，桥墩间露出一点白色。','风把纸帆轻轻吹开，仙灵顺着倒影落向石座。']}
      ],
      'starter-the-cat-s-tail': [
        {steps:['仙灵从雨棚低处钻进去，木板下传来窸窣声。','光团在老猫的碗边停住，照出一条细缝。']},
        {steps:['仙灵掠过檐下，沿着灯影跃上窗台。','你们放轻脚步，听到铃绳碰了一下木窗。']}
      ],
      'starter-sanctuary-of-surasthana': [
        {steps:['仙灵沿着深色叶脉，照亮了台阶边的一滴墨。','你数到第七级，那点光向藏在阴影里的石座低下去。']},
        {steps:['被仙灵照亮的花粉从叶尖飘了出去。','光落进低处的花瓣，那里有两片小翅膀在动。']}
      ]
    }
    function SeelieScene({lamps, following, finished, step}) {
      return h(React.Fragment,null,h('style',null,seelieCss),
        h('div',{className:'teyvat-seelie-scene','data-following':following,'data-arrived':finished,
          'data-step':step, 'aria-label':'仙灵与三盏石灯'},
          h('div',{className:'teyvat-seelie-path','aria-hidden':true},
            ...lamps.map((lamp,i)=>h('i',{key:i,'data-lit':lamp.lit,style:{'--lamp-index':i}})),
            h('span',{className:'teyvat-seelie-flight'},
              h('span',{className:'teyvat-seelie-spirit'},h('b'),h('i'),h('i'))))))
    }
    function journeyScenes({ ui, gameId, stage, fillInput, openJournal, setView, resumeOnStage, alive }) {
      function stageActions(state, title, text, options, actor, emotion) {
        const portrait = actor && [...state.party,...state.nearby].find(person=>person.label===actor)?.portrait
        return {title,text,actor,portrait,emotion,location:state.location,background:state.place,cast:state.stageActors,lines:stageLines(text,actor,emotion),options:options.map(({label}, id)=>({id:String(id),label})),
          onSelect:async id=>{
            const choice = options[id]
            if (!choice) return null
            if (choice.open) {
              if (choice.open==='journal' || choice.open==='rivals') {
                const tab = choice.open==='rivals' ? '牌手见闻' : '主线'
                if (stage?.openPage) resumeOnStage({journal:true,tab})
                else if (openJournal) openJournal(tab)
                else if (stage?.borrow) return storyChoices(state)
              } else stage?.openPage(choice.open)
              return null
            }
            if (choice.say) { await fillInput(choice.say); return null }
            if (!choice.action) return choice.next(state)
            const next = await ui.callHost('dsh-card-silly-teyvat/act',{gameId,revision:state.revision,action:choice.action})
            if (stage?.borrow && (stage.openPage || !alive)) {
              if (next.battle) { stage.openPage?.('chapter'); return null }
              const travelled = next.place!==state.place
              const following = travelled ? arrivalOffer(next,choice.after) : choice.next?.(next) ?? null
              if (travelled || next.stageActors.join('/')!==state.stageActors.join('/')) {
                try { await setStageScene(stage,next) }
                catch (error) {
                  const notice = {text:'行程已保存。舞台布景暂未保存：'+error.message}
                  if (following) following.lines.unshift(notice)
                  else return stageActions(next,next.location,notice.text,[])
                }
              }
              return following
            }
            if (!stage?.offerChoices) {
              if (!alive?.current) return null
              setView(next)
              if (next.place!==state.place) return arrivalOffer(next,choice.after)
              return choice.next?.(next) ?? null
            }
            if (next.place!==state.place) {
              resumeOnStage({arrival:next,after:choice.after})
              return null
            }
            if (next.battle) { stage.openPage(stage.page==='chapter'?'journey':'chapter'); return null }
            return choice.next?.(next) ?? null
          }}
      }
      function storyChoices(state) {
        const story = state.chronicle
        const title = '第七封回执 · '+(story.ending || story.chapter)
        if (story.ending) {
          const extra = story.postscript
          const options = extra.seen ? [] : [extra.here
            ? {label:'看看寄信之后发生了什么',action:{type:'letter-postscript'},next:storyChoices}
            : {label:'前往'+extra.location+'查看尾声',action:{type:'letter-route',id:extra.place},after:'story'}]
          options.push({label:'继续自由探索',next:journeyChoices},{label:'查看旅行手记',open:'journal'})
          return stageActions(state,extra.seen?'尾声 · '+extra.name:title,extra.seen?extra.text:story.legacy,options)
        }
        if (!story.here) return stageActions(state,title,story.goal,[
          {label:'随主线前往'+story.destinationLabel,action:{type:'letter-route',id:story.destination},after:'story'},
          {label:'稍后再来',next:journeyChoices}])
        const {text,speaker,options,evidence} = story.scene
        const available = options.map(({label,id})=>({label,action:{type:'letter',id},next:storyChoices}))
        for (const item of evidence) available.push({
          label:'用「'+item.label+'」补全抄录',
          action:{type:'letter',id:options[0].id,evidence:item.kind},next:storyChoices
        })
        const fact = story.entries.at(-1)?.fact
        const supporting = options[0].id==='识留座' && (evidence.length
          ? '可以用本局已取得的一项见闻补全抄录。选哪一项，会留在回执的档案中。'
          : '若想给抄录多留一条见闻，可以先去引仙灵、交付委托、赴约或切磋。现在也可以直接继续。')
        if (supporting) available.push({label:'沿路收集见闻',next:collectStories})
        const offer = stageActions(state,title,[text,supporting].filter(Boolean).join(' '),available)
        const voiced = stageLines(text,speaker,'ponder')
        const followUp = fact && options[0].id==='听母亲'
        offer.lines = [...(followUp ? [{text:fact}] : []),...voiced,...(supporting ? [{text:supporting}] : [])]
        return offer
      }
      function collectStories(state) {
        const options = [
          {label:'寻找仙灵与遗忘的小径',next:seelieEntry},
          {label:'查看协会当地委托',next:commissionChoices},
          {label:'查看伙伴邀约',next:journeyChoices}
        ]
        if (stage?.openPage) options.push({label:'去七圣牌桌',open:'chapter'})
        options.push({label:'回到主线',next:storyChoices})
        return stageActions(state,'给回执补一条见闻','选一件想做的事。完成后，在「旅程与邀约」继续第七封回执。',options)
      }
      function invitationOffer(scene, state) {
        const options = scene.options.filter(option=>option.action!=='revisit').map(option=>({label:option.label,
          action:{type:'invitation',person:scene.person,action:option.action},
          next:next=>{
            const updated=next.invitations.find(item=>item.person===scene.person)
            return updated ? invitationOffer(updated,next) : null
          }}))
        if (!options.length && scene.followUp && !scene.followUp.answer) options.push({label:'给'+scene.label+'留一句话',open:'journal'})
        return stageActions(state,scene.label+' · '+scene.title,
          [scene.scene,scene.quote && '「'+scene.quote+'」'].filter(Boolean).join(' '),options,scene.label,scene.followUp?'joy':'ponder')
      }
      function seelieChoices(state) {
        const {court,place,revision}=state
        const resultIndex=court.routes.findIndex(route=>route.result)
        const result=court.routes[resultIndex]
        const partner = [...state.party.slice(1),...state.nearby].find(person=>person.id===court.partner)
        const title = partner ? partner.label+' · '+court.title : court.title
        const progress = '当地仙灵已归庭 '+court.routes.filter(route=>route.collected).length+'/'+court.routes.length+'。'
        if (court.trail) {
          const {route:index,step,total,directions,mistake}=court.trail
          const route=seeliePaths[place][index]
          const lead = mistake ? '前方的光越来越淡。你们折回原处，重新看见它停留的地方。 ' : ''
          const offer=stageActions(state,court.routes[index].title,lead+route.steps[step]+' 路段 '+(step+1)+'/'+total+'。',
            directions.map((label,index)=>({label,action:{type:'court',place,move:'follow',index},next:seelieChoices})))
          offer.Scene=SeelieScene
          offer.sceneProps={lamps:court.lamps,following:true,step}
          if (route.image) offer.backdrop={kind:'backgrounds',assetId:route.image,packId:__TEYVAT_SCENIC_PACK__}
          return offer
        }
        if (result) {
          const options = []
          court.routes.forEach((route,index)=>{
            if (!route.collected) options.push({label:'寻找另一只 · '+route.title,
              action:{type:'court',place,move:'look-around',index},next:seelieChoices})
          })
          if (result.question && partner && fillInput) options.unshift(
            {label:'和'+partner.label+'聊聊',say:'仙灵归庭后，我想回答'+partner.label+'的问题：「'+result.question+'」'},
            {label:'在手记留下回答',open:'journal'})
          options.push({label:'回到当地探索',next:journeyChoices})
          if (state.chronicle.entries.length && !state.chronicle.ending)
            options.push({label:'继续「第七封回执」',next:storyChoices})
          const route=seeliePaths[place]?.[resultIndex]
          const offer=stageActions(state,result.title+' · 已归庭',[result.result,progress,'获得「'+result.rewardName+'」。',
            result.question && '「'+result.question+'」'].filter(Boolean).join(' '),options,partner?.label,'joy')
          offer.Scene=SeelieScene
          offer.sceneProps={lamps:court.lamps,following:true,finished:true,step:2}
          if (route?.image) offer.backdrop={kind:'backgrounds',assetId:route.image,packId:__TEYVAT_SCENIC_PACK__}
          return offer
        }
        const tracked = court.routes[court.tracked]
        const choices = []
        let text
        if (!tracked) {
          court.routes.forEach((route,index)=>{
            if (!route.collected) choices.push({move:'scout',index,label:'寻找「'+route.title+'」'})
          })
          text = [court.scene,progress,'选一条光迹，查看它通向哪座石庭。'].join(' ')
        } else {
          if (tracked.ready) choices.push({move:'guide',index:court.tracked,label:'跟上「'+tracked.title+'」的仙灵'})
          else {
            choices.push(...court.lamps.map((lamp,index)=>({move:'touch',index,label:lamp.name+'灯 · '+(lamp.lit?'已亮':'未亮')})))
            if (court.assist) choices.push({move:'assist',label:court.assist})
          }
          const target = court.lamps.filter((_,i)=>tracked.lights[i]).map(lamp=>lamp.name+'灯').join('、')
          text = [court.feedback || tracked.intent+'。',progress,tracked.ready?'灯已配好，仙灵开始移动。':
            '目标只点亮'+target+'。拨灯也会翻转紧邻的灯。可试着拨'+tracked.hint+'灯。'].join(' ')
        }
        return {title,actor:partner?.label,emotion:'ponder',background:state.place,cast:state.stageActors,text,lines:stageLines(text,partner?.label,'ponder'),
          Scene:SeelieScene,sceneProps:{lamps:court.lamps},
          options:choices.map((choice,id)=>({id:String(id),label:choice.label})),
          onSelect:async id=>{
            const choice=choices[id]
            if (!choice) return null
            const {move,index}=choice
            const next=await ui.callHost('dsh-card-silly-teyvat/act',{gameId,revision,action:{type:'court',place,move,index}})
            if (!stage?.borrow && !stage?.offerChoices) setView(next)
            return seelieChoices(next)
          }}
      }
      function outingChoices(state, person) {
        const trip = state.trips.find(item=>item.person===person)
        if (!trip) return journeyChoices(state)
        const next = progress=>outingChoices(progress,person)
        const respond = (label,action,clue)=>({label,action:{type:'outing',person,action,clue},next})
        const options = []
        let text = trip.result || trip.offer
        if (trip.stage==='done') return stageActions(state,trip.label+' · '+trip.title,text,[],trip.label,'joy')
        if (!trip.withParty) {
          text = trip.label+'在'+trip.waitingLabel+'等你。'
          if (trip.canJoin && state.party.length<4) options.push({label:'邀请'+trip.label+'同行',action:{type:'join',id:person},next})
          else if (trip.waiting!==state.place) options.push({label:'去'+trip.waitingLabel+'找'+trip.label,
            action:travelTo(state,trip.waiting),after:person})
        } else if (trip.stage==='offer') options.push(respond('和'+trip.label+'赴约','start'))
        else if (trip.stage==='depart' || trip.stage==='return') {
          const place = trip.stage==='depart' ? trip.destinationLabel : trip.homeLabel
          text = '你和'+trip.label+'约好一起去'+place+'。'
          options.push({label:'和'+trip.label+'前往'+place,action:travelTo(state,trip.stage==='depart'?trip.destination:trip.home),after:person})
        } else if (trip.stage==='investigate') {
          text = [trip.scene,trip.quote && '「'+trip.quote+'」',...trip.clues.filter(clue=>clue.found).map(clue=>clue.found)].filter(Boolean).join(' ')
          trip.clues.forEach((clue,index)=>options.push(clue.found?respond(clue.make,'make',index):respond(clue.look,'look',index)))
        } else {
          text = '你和'+trip.label+'带回了「'+trip.item+'」。'
          options.push(respond('和'+trip.label+'一起试用','deliver'))
        }
        return stageActions(state,trip.label+' · '+trip.title,text,options,trip.label,'ponder')
      }
      function commissionChoices(state) {
        const job = state.commission
        const record = state.log.at(-1)
        const companion = state.party[1]
        const person = companion?.label
        const prefix = person ? person+' · ' : ''
        if (!job) return stageActions(state,prefix+'冒险家协会委托',record || '本地区的委托已经完成。',[],person)
        const options = []
        if (!job.active) options.push({label:'接下委托',action:{type:'accept-commission',id:job.id},next:commissionChoices})
        else if (job.id!==state.place) options.push({label:'前往'+job.label,action:travelTo(state,job.id),after:'commission'})
        else {
          if (!job.reward) {
            if (job.clue) options.push({label:'交付这条调查见闻',action:{type:'report-commission'},next:next=>commissionResult(next,job.label)})
            else options.push(
              {label:job.investigation.tracks[0],action:{type:'inspect-commission',id:'tracks'},next:commissionChoices},
              {label:job.investigation.signpost[0],action:{type:'inspect-commission',id:'signpost'},next:commissionChoices})
          }
          if (state.enemies>0 && state.deckSize && (!stage?.borrow || stage.openPage)) options.push({label:'巡查并迎战',action:{type:'encounter'}})
        }
        if (job.active) options.push({label:'放回委托',next:current=>stageActions(current,'放回委托','可以稍后再接。',[
          {label:'确认放回',action:{type:'cancel-commission'},next:journeyChoices},{label:'继续这份委托',next:commissionChoices}],person)})
        options.push({label:showCommission()?'隐藏轮末委托入口':'显示轮末委托入口',next:current=>{
          setCommission(!showCommission())
          return commissionChoices(current)
        }})
        options.push({label:'回到这里的见闻',next:journeyChoices})
        const onSite = job.active && job.id===state.place
        const briefing = job.clue ? job.investigation[job.clue][1] : job.investigation?.lead
        const scout = companion?.id==='Klee' ? '我可以沿着小路看看，保证不用蹦蹦！'
          : companion?.id==='Diona' ? '先听一会儿。要是真有动静，我们再过去。'
          : companion?.id==='Nahida' ? '先把眼前的线索记下来。这样一会儿回来，就知道哪里变了。'
          : '我们到了。先看看这里有什么值得记下来的吧。'
        const quote = onSite ? job.clue ? '「有了这条线索，就能告诉后面的人在哪儿停下脚步啦。」' : '「'+scout+'」' : job.active
          ? '「走吧。到'+job.label+'先看看地形，再决定怎么巡查。」' : '「协会在找人去'+job.label+'。要接下这份委托吗？」'
        const text = [briefing,person ? quote : !onSite && '协会委托 · '+job.label,
          job.reward && '在当地野战获胜可获得「'+job.reward+'」。'].filter(Boolean).join(' ')
        return stageActions(state,prefix+'冒险家协会委托',text,options,person,onSite?'ponder':job.active?'joy':'calm')
      }
      function commissionResult(state, place) {
        const person = state.party[1]?.label
        const patrolled = state.log.at(-1)?.startsWith('巡查')
        const reply = patrolled ? '「路上安全了。把交手的位置也标在图上吧。」' : '「写好了！下次路过这里的人看见这份记录，就知道往哪儿走啦。」'
        const words = state.fieldNotes?.find(note=>note.location===place)?.words
        const options = person && fillInput ? [{label:'和'+person+'聊聊见闻',say:'我和'+person+'聊聊在'+place+'调查时的见闻。'+(words || '')}] : []
        if (!state.chronicle.ending) options.push({label:'继续「第七封回执」',next:storyChoices})
        return stageActions(state,'委托已交付',[words,state.log.at(-1),person && reply].filter(Boolean).join(' '),options,person,'joy')
      }
      function rivalChoices(state, id, result = false) {
        const event = state.localRivals.find(item=>item.id===id)
        if (!event) return journeyChoices(state)
        const start = {label:event.won?'再打一局':'开始这局牌',action:{type:'rival-story',id}}
        const back = {label:'回到当地探索',next:journeyChoices}
        const ending = event.result==='won' && event.endings[event.choice]?.text
        if (ending) return stageActions(state,event.title,ending,[
          {label:event.complete?'选择要重玩的路线':'探索另一条路线',next:current=>rivalPlan(current,event)},back],event.person,'joy')
        if (event.choice !== undefined) {
          const plan = event.choices[event.choice]
          const intro = result && event.result && (event.result==='fled'?'刚才提前收了牌。牌手还在这里，想好再来。':'牌手把牌重新洗好，同意等你准备好再试一局。')
          return stageActions(state,event.title,[intro,plan.line || '你已选定「'+plan.label+'」。','开局 '+plan.effect+'。',event.tactic.hint].filter(Boolean).join(' '),
            [start,{label:'换一种起手办法',next:current=>rivalPlan(current,event)},back],event.person,'ponder')
        }
        return rivalPlan(state,event)
      }
      function rivalEntry(state,event) {
        if (event.place===state.place) {
          if (event.practice) return practiceChoices(state,event.id)
          const local = state.localRivals.find(item=>item.id===event.id)
          return local?.result==='won' ? rivalPlan(state,local) : rivalChoices(state,event.id)
        }
        return stageActions(state,event.title || event.person+'的切磋','前往'+event.location+'与'+event.person+'见面。',[
          {label:'前往'+event.location,action:{type:'rival-route',id:event.id,practice:event.practice},after:(event.practice?'practice:':'rival:')+event.id},
          {label:'返回牌手见闻',open:'rivals'}])
      }
      function practiceChoices(state,id) {
        const person = [...state.party.slice(1),...state.nearby].find(item=>item.id===id)
        const back = {label:'回到当地探索',next:journeyChoices}
        return person
          ? stageActions(state,person.label+'的切磋','你们在'+state.location+'摆好牌桌。',[{label:'开始切磋',action:{type:'duel',id}},back],person.label)
          : stageActions(state,'切磋邀约','这位牌手目前不在场。',[back])
      }
      function rivalPlan(state,event) {
        return stageActions(state,event.title,event.opening+' '+event.strength+' · '+event.tactic.label+'。'+
          (event.rewardEarned?'已获得':'获胜可获得')+'「'+event.reward+'」。',
          [...event.choices.map((choice,index)=>({label:choice.label+' · '+choice.effect+(event.endings[index].text?' · 已完成':''),
            action:{type:'rival-story',id:event.id,choice:index},next:current=>rivalChoices(current,event.id)})),
          {label:'返回牌手见闻',open:'rivals'}],event.person,'ponder')
      }
      function journeyChoices(state) {
        const options = []
        if (!state.chronicle.ending) options.push({label:(state.chronicle.opening?'开始':'继续')+'主线 · 第七封回执',next:storyChoices})
        else if (!state.chronicle.postscript.seen) options.push({label:'查看回执尾声',next:storyChoices})
        const rivals = state.localRivals.filter(event=>!event.complete).slice(0,2)
        for (const rival of rivals) options.push({label:rival.person+' · '+rival.title,next:current=>rivalChoices(current,rival.id)})
        const trip = state.trips.find(item=>item.stage!=='done')
        if (trip) options.push({label:'和'+trip.label+'继续「'+trip.title+'」',next:current=>outingChoices(current,trip.person)})
        const invitations = state.invitations.filter(scene=>!scene.away && scene.options.some(option=>option.action!=='revisit'))
        for (const scene of invitations.slice(0,trip?1:2)) options.push({label:'听'+scene.label+'说「'+scene.title+'」',
          next:current=>invitationOffer(scene,current)})
        if (state.court) options.push({label:state.court.routes.every(route=>route.collected)?'回想仙灵归庭':'查看这里的仙灵',next:seelieChoices})
        if (state.commission) options.push({label:state.commission.active?'继续'+state.commission.label+'的委托':'查看'+state.commission.label+'的委托',next:commissionChoices})
        if (state.destination) options.push({label:'前往'+state.destination.label,action:travelTo(state,state.destination.id)})
        else if (!options.length && stage?.openPage) options.push({label:'打开旅行地图',open:'atlas'})
        options.push({label:'查看旅行手记',open:'journal'})
        const person = state.party[1] || state.nearby[0]
        return stageActions(state,state.location,person?'现在可以和'+person.label+'一起行动。':'你现在独自旅行。',options)
      }
      function seelieEntry(state) {
        if (state.court) return seelieChoices(state)
        const destinations = state.courtPlaces.filter(place=>place.found<place.total)
        const companion = state.party[1]?.label
        const clue = destinations.length ? '这里没有仙灵的光迹。要去还有线索的地方看看吗？' : '三处石座的仙灵都已归庭。路上的见闻都记在了手记里。'
        const options = destinations.length
          ? destinations.map(place=>({label:'前往'+place.label,action:travelTo(state,place.id),after:'seelie'}))
          : [{label:'翻看旅行手记',open:'journal'}]
        return stageActions(state,'寻找仙灵',companion?'「'+clue+'」':clue,options,companion,'ponder')
      }
      function arrivalOffer(state, after) {
        if (after==='story') return storyChoices(state)
        if (after?.startsWith('rival:')) return rivalChoices(state,after.slice(6),true)
        if (after?.startsWith('practice:')) return practiceChoices(state,after.slice(9))
        if (after==='commission-result') return commissionResult(state,state.location)
        if (after==='commission') return commissionChoices(state)
        if (after==='seelie') return seelieEntry(state)
        return after ? outingChoices(state,after) : journeyChoices(state)
      }
      return {arrivalOffer, commissionChoices, invitationOffer, journeyChoices, outingChoices, seelieEntry, seelieChoices, storyChoices, rivalEntry}
    }
    function setStageScene(stage, state) {
      const {background,music,actors}=sceneAt(state)
      if (stage?.setScene) return stage.setScene({background,music,cast:actors})
      return stage?.applyTravelScene?.({background,music,actors})
    }
    function borrowOffer(stage, offer) {
      let segment = 0
      const adapt = next => {
        if (!next) return null
        const visit = ++segment
        const cast = next.actor ? [next.actor,...next.cast] : next.cast
        return {
          ...(next.backdrop || next.background && __TEYVAT_SCENIC_PACK__ ? {background:{
            background:next.backdrop || {packId:__TEYVAT_SCENIC_PACK__,kind:'backgrounds',assetId:next.background},timeOfDay:null
          }} : {}),
          actors:[...new Set(cast)].slice(0,4).map(name=>name===next.actor
            ? {name,emotion:next.emotion,focus:true} : {name}),
          lines:next.lines.map((line,index)=>({...line,id:visit+':'+index})),
          choices:next.options
        }
      }
      return stage.borrow({scene:adapt(offer),onChoice:async id=>{
        offer=await offer.onSelect(id)
        return adapt(offer)
      }})
    }

    function Panel({ ui, gameId, openPage = '旅程', stage, stagePageId, duelActor }) {
      const [requestedEntry] = React.useState(()=>stageEntryRequest?.gameId===gameId && stageEntryRequest.page===stage?.page ? stageEntryRequest : null)
      if (requestedEntry) openPage=requestedEntry.journal?'手记':'旅程'
      const stageLaunch = Boolean(stage?.borrow && stage?.openPage || stage?.offerChoices) && ['旅程','引仙灵','委托'].includes(openPage)
      React.useEffect(()=>{ if (requestedEntry===stageEntryRequest) stageEntryRequest=null },[requestedEntry])
      const [v, setView] = React.useState(requestedEntry?.arrival || null),
        [page, setPage] = React.useState(openPage),
        [journalTab,setJournalTab] = React.useState(requestedEntry?.tab),
        [featuredCard,setFeaturedCard] = React.useState(''),
        [busy, setBusy] = React.useState(false),
        [beat, setBeat] = React.useState(null),
        [roll, setRoll] = React.useState(null),
        [error, setError] = React.useState(''),
        [localOffer,setLocalOffer] = React.useState(null)
      const boardRef = React.useRef(null)
      const actionLock = React.useRef(false)
      const alive = React.useRef(true)
      const player = React.useRef(null)
      const [audio] = React.useState(()=>createTableAudio(file=>ui.assetUrl('battle-sound/'+file)))
      const [volumes, setVolumes] = React.useState(readTableVolumes)
      function changeVolume(key, value) {
        const next = { ...volumes, [key]: Number(value) }
        audio.unlock()
        audio.set(next)
        audio.music(Boolean(v?.battle))
        setVolumes(next)
        writeTableVolumes(next)
      }
      const [voiceOn, setVoiceOn] = React.useState(readVoiceEnabled)
      const [caption, setCaption] = React.useState('')
      const [voices] = useCatalogue(ui, voiceOn && ['牌桌','伙伴'].includes(openPage) ? 'action-voices.json' : null)
      const [diceArt,setDiceArt] = React.useState({})
      const inBattle = Boolean(v?.battle)
      const startedDuel = React.useRef(false)
      const needsDice = inBattle || openPage==='牌桌'
      React.useEffect(()=>{ audio.music(inBattle && (!stageLaunch || Boolean(stage?.borrow))) },[audio,inBattle,stageLaunch,stage?.borrow])
      React.useEffect(()=>{
        if (!needsDice || !stage?.asset || Object.keys(bundledDice).length) return
        let active=true
        const urls=[]
        Promise.all(Object.entries(diceIds).map(async ([element,id])=>{
          try {
            const blob=await stage.asset({kind:'cg',id:'table-'+id})
            if (!active || !blob) return []
            const url=URL.createObjectURL(blob)
            urls.push(url)
            return [[element,url]]
          } catch { return [] }
        })).then(entries=>{ if(active)setDiceArt(Object.fromEntries(entries.flat())) })
        return ()=>{active=false;urls.forEach(url=>URL.revokeObjectURL(url));setDiceArt({})}
      },[stage,needsDice])
      const fillInput = (stage?.fillInput || ui.setInput) && (async text => {
        try { await (stage?.fillInput ? stage.fillInput(text) : ui.setInput({gameId,text})) }
        catch (error) { if (alive.current) setError(error.message) }
      })
      function resumeOnStage(request) {
        // The page that created an offer cannot reopen itself through its captured page actions.
        const page = stage.page==='journey'?'chapter':'journey'
        stageEntryRequest={gameId,page,...request}
        stage.openPage(page)
      }
      const {arrivalOffer,commissionChoices,invitationOffer,journeyChoices,outingChoices,seelieEntry,seelieChoices,storyChoices,rivalEntry} = journeyScenes({
        ui, gameId, stage, fillInput, setView, resumeOnStage, alive,
        openJournal:tab=>{setJournalTab(tab);setPage('手记')}
      })
      function entryOffer(state) {
        if (stage?.section==='story') return storyChoices(state)
        const person = stage?.section?.startsWith('outing:') && stage.section.slice(7)
        if (!person) return arrivalOffer(state,openPage==='委托'?'commission':openPage==='引仙灵'?'seelie':null)
        const invitation = state.invitations.find(scene=>scene.person===person && !scene.away)
        return invitation?.options.some(option=>option.action!=='revisit')
          ? invitationOffer(invitation,state) : outingChoices(state,person)
      }
      const autoOffer = React.useRef(false)
      React.useEffect(()=>{
        if (!stageLaunch || !v || autoOffer.current || error || page==='手记') return
        autoOffer.current=true
        if (stage.borrow) {
          if (v.battle) { stage.openPage?.('chapter'); return }
          const offer = requestedEntry?.after ? arrivalOffer(v,requestedEntry.after) : entryOffer(v)
          Promise.resolve().then(()=>borrowOffer(stage,offer)).catch(error=>{
            if (alive.current) { autoOffer.current=false; setError(error.message) }
          })
          return
        }
        const commissionHere = v.commission?.active && v.commission.id===v.place
        if (requestedEntry?.arrival || commissionHere && openPage!=='引仙灵') {
          const next = requestedEntry?.arrival || v
          const present = async()=>{
            let applied
            try { applied = (await setStageScene(stage,next))?.applied }
            catch { /* The trip already reached its destination. */ }
            if (!alive.current) return
            if (v.battle) { stage.openPage('chapter'); return }
            const offer = arrivalOffer(v,requestedEntry?.after || (openPage==='委托' ? 'commission' : null))
            if (!applied) {
              const notice = '已抵达'+v.location+'。舞台背景暂未切换。'
              offer.text = notice+' '+offer.text
              offer.lines.unshift({text:notice})
            }
            stage.offerChoices(offer)
          }
          void present()
          return
        }
        if (v.battle) { stage.openPage('chapter'); return }
        stage.offerChoices(entryOffer(v))
      },[stage,v,error,page])
      async function selectLocalOffer(offer,id) {
        if (actionLock.current) return
        actionLock.current=true
        setError('')
        setBusy(true)
        try {
          const next=await offer.onSelect(id)
          if (alive.current) setLocalOffer(next)
        } catch (error) {
          if (alive.current) setError(error.message || '操作失败，请刷新后重试。')
        } finally {
          actionLock.current=false
          if (alive.current) setBusy(false)
        }
      }
      function speak(person, event, element) {
        if (!voiceOn) return
        const clips = voices[person]?.[event]?.filter(clip=>!clip.element || clip.element===element)
        if (!clips?.length) return
        const clip = clips[Math.floor(Math.random() * clips.length)]
        player.current?.pause()
        player.current = new Audio(ui.assetUrl(clip.file))
        player.current.volume = 0.7
        setCaption(person + '：「' + clip.caption + '」')
        player.current.play().catch(() => {})
      }
      React.useEffect(() => {
        alive.current = true
        if (!requestedEntry?.arrival) refresh()
        let last
        const stop = ui.watchTurnState?.(gameId, (state) => {
          if (!state || state.generating || state.settling) return
          const head = state.turn + '/' + state.textVersion
          if (last !== undefined && head !== last) refresh()
          last = head
        })
        return () => {
          alive.current = false
          player.current?.pause()
          audio.dispose()
          stop?.()
        }
      }, [gameId])
      function refresh() {
        setError('')
        setLocalOffer(null)
        return ui.callHost('dsh-card-silly-teyvat/view', { gameId }).then(
          (x) => {
            if (alive.current) setView((current) => (current && current.revision > x.revision ? current : x))
          },
          () => {
            if (alive.current) setError('旅程载入失败，请刷新。')
          }
        )
      }
      async function act(action) {
        if (actionLock.current) return
        actionLock.current = true
        const wasBattle = Boolean(v?.battle)
        const battleAction = wasBattle || ['duel','encounter'].includes(action.type)
        const returnToJourney = !stage?.offerChoices && ['旅程','引仙灵'].includes(page)
        if (battleAction) {
          audio.unlock()
          if (!returnToJourney) setPage('牌桌')
        }
        setBusy(true)
        setError('')
        try {
          const next = await ui.callHost('dsh-card-silly-teyvat/act', { gameId, revision: v.revision, action })
          if (alive.current) {
            if (action.type === 'card') await playCardFlight(boardRef.current,action.index)
            if (battleAction && next.exchange?.length) {
              await playExchange(boardRef.current, next.exchange, audio, matchMedia('(prefers-reduced-motion: reduce)').matches,
                (name,element)=>speak(name,'burst',element), (event, impact) => {
                  if (!alive.current) return
                  setBeat({side:event.actorSide,actor:event.actorId,
                    title:impact ? (event.actorSide === 'enemy' ? '对手命中' : '本次结算') : (event.actorSide === 'enemy' ? '对手行动' : '我方行动'),
                    text:impact ? exchangeText(event) : event.source || event.actorName})
                })
              if (!alive.current) return
            }
            if (!alive.current) return
            setView(next)
            if (returnToJourney && wasBattle && !next.battle)
              setLocalOffer(next.commission?.active ? commissionChoices(next) : null)
            setRoll(next.battle && (action.type === 'reroll' || next.battle.rolling && (!v.battle || next.battle.number !== v.battle.number)
              || next.battle.extraRoll && !v.battle?.extraRoll)
              ? {indices:action.type==='reroll'?action.indices:undefined} : null)
            if ((stage?.setScene || stage?.applyTravelScene) && (next.place !== v.place || next.stageActors.join('/') !== v.stageActors.join('/'))) {
              try { await setStageScene(stage,next) }
              catch { if (alive.current) setError('行程已保存，舞台场景暂时无法切换。') }
            }
            if (battleAction) {
              if (!next.exchange?.length || !next.battle || next.battle.rolling) audio.cue(action.type === 'skill' && v.battle?.moves[action.move]?.kind === '元素爆发' && next.battle
                ? 'burst' : tableCue({ ...action, won: next.lastBattleWon }, next, v.battle))
            }
            if (action.type === 'skill' && v.battle?.moves[action.move]?.kind === '元素爆发' && !next.exchange?.some(e=>e.windup && e.cast==='burst')) {
              const caster=v.battle.units.find((u) => u.active && u.side === 'party')
              if(caster) speak(caster.label,'burst',caster.element)
            } else if (action.type === 'join' || action.type === 'gift') {
              const id = action.type === 'join' ? action.id : action.person
              const person = [...v.party, ...v.nearby].find((p) => p.id === id)
              if (person) speak(person.label, action.type)
            }
            if (v.battle?.challenge && !next.battle) {
              const result = arrivalOffer(next,'rival:'+v.battle.challenge.person)
              if (stage?.offerChoices) stage.offerChoices(result)
              else if (stage?.borrow) await borrowOffer(stage,result)
              else { setPage('旅程'); setLocalOffer(result) }
            } else if (stage?.offerChoices && wasBattle && !v.battle.duel && !next.battle) {
              const reported = /^巡查委托完成/.test(next.log.at(-1) || '')
              if (reported || next.commission?.active) resumeOnStage({arrival:next,after:reported?'commission-result':'commission'})
            }
          }
        } catch (e) {
          if (alive.current) setError(e.message || '操作失败，请刷新后重试。')
        } finally {
          actionLock.current = false
          if (alive.current) { setBusy(false); setBeat(null) }
        }
      }
      const nextPlace = v?.lakePractice ? 'starter-the-cat-s-tail' : 'expansion-starfell-lake'
      const rival = v?.lakePractice ? 'Diona' : 'Klee'
      const rivalName = v?.lakePractice ? '迪奥娜' : '可莉'
      const nextLabel = v?.lakePractice ? '前往猫尾酒馆' : '前往星落湖'
      const atTable = v?.place === nextPlace
      const canDuel = [...(v?.party?.slice(1)||[]), ...(v?.nearby||[])].some(p=>p.id===rival)
      const sparring = v?.party?.[1] || v?.nearby?.[0]
      const challenger = [...(v?.party || []), ...(v?.nearby || [])].find(person=>person.id===rival) || sparring
      const guest = [...(v?.party?.slice(1) || []), ...(v?.nearby || [])].find(person=>person.id===duelActor || person.label===duelActor)
      const invitedOpponent = duelActor !== undefined ? guest : (canDuel && atTable ? challenger : sparring)
      function startInvitedDuel() {
        if (invitedOpponent && v.deckSize) return act({type:'duel',id:invitedOpponent.id})
        setError(invitedOpponent ? '请先在行动牌组中加入卡牌。' : '这里暂时没有可以切磋的伙伴。')
      }
      React.useEffect(()=>{
        if (duelActor === undefined || !v || v.battle || startedDuel.current) return
        startedDuel.current=true
        void startInvitedDuel()
      },[duelActor,v])
      const duelOptions = (label,value,type,options,descriptions) => h('fieldset',{className:'teyvat-duel-options'},
        h('legend',null,label),h('div',null,...options.map(([id,name])=>button(
          h(React.Fragment,null,h('strong',null,name),h('small',null,descriptions[id])),
          ()=>act({type,id}),false,{key:id,'aria-pressed':value===id}))))
      const travel = id => act(travelTo(v,id))
      const deck = id => { setFeaturedCard(id); setPage('牌组') }
      const showBattle = v?.battle && page!=='牌组'
      function openOnStage(offer) {
        if (stage?.borrow && stage.openPage) {
          return Promise.resolve().then(()=>borrowOffer(stage,offer)).catch(err=>{if(alive.current)setError(err.message)})
        }
        if (stage?.offerChoices) return stage.offerChoices(offer)
        setPage('旅程')
        setLocalOffer(offer)
      }
      const offer = !stageLaunch && v && !v.battle && ['旅程','引仙灵'].includes(page)
        ? localOffer || (page==='引仙灵' && v.court ? seelieChoices(v) : journeyChoices(v)) : null
      const audioSetting = h(
          'label',
          null,
          h('input', {type: 'checkbox', checked: voiceOn, onChange: (e) => {
            setVoiceOn(e.target.checked)
            writeVoiceEnabled(e.target.checked)
            if (!e.target.checked) { player.current?.pause(); setCaption('') }
          }}), ' 互动配音'
        )
      if (stageLaunch && (!stage.borrow || !v?.battle)) return h(React.Fragment,null,h('style',null,journeyCss),h('div',{className:'teyvat-stage-launch'},
        error ? h('p',{role:'alert'},error,' ',button('重试',refresh))
          : h('p',{role:'status'},requestedEntry?.arrival?'正在抵达'+requestedEntry.arrival.location+'…':'正在查看附近的见闻…')))
      if (duelActor !== undefined && (!v || !v.battle && !error && (busy || !startedDuel.current)))
        return h(React.Fragment,null,h('style',null,journeyCss),h('div',{className:'teyvat-stage-launch',role:'status'},
          error ? h(React.Fragment,null,error,' ',button('重试',refresh)) : '正在摆好七圣牌桌…'))
      return h(
        'section',
        {className:'teyvat-journey teyvat-workspace','data-native':stage?.close?'':undefined,'data-journal':page==='手记' && !v?.battle?'':undefined,'data-table-setup':page==='牌桌' && !v?.battle?'':undefined,
          'data-host-close':stagePageId && !stage?.close?'':undefined,'data-battle':showBattle?'':undefined},
        h('style',null,`
          .teyvat-invitation{margin-block:12px;padding:14px 16px;border:1px solid #938265;border-left:3px solid #dec794;border-radius:6px;background:linear-gradient(125deg,#263d42,#253141);line-height:1.55}
          .teyvat-invitation header{position:relative;isolation:isolate;overflow:hidden;display:flex;align-items:flex-end;gap:11px;min-height:86px;margin:-14px -16px 12px;padding:12px 16px;border-radius:3px 5px 0 0;border-bottom:1px solid #938265}
          .teyvat-invitation header{background:linear-gradient(115deg,#31535c,#223145 72%)}
          .teyvat-invite-portrait{object-fit:contain;border:1px solid #d8c49b;border-radius:4px;background:#28333a}
          .teyvat-invitation header small{color:#f2dbac}.teyvat-invitation h3{font:600 1.35em/1.35 Georgia,"Songti SC",serif;color:#fff5df;margin:2px 0}
          .teyvat-invitation p,.teyvat-invitation blockquote{margin:9px 0}.teyvat-invitation blockquote{color:#ffedbe}
          .teyvat-invitation label{display:grid;gap:4px}
          .teyvat-invitation input{box-sizing:border-box;width:100%;padding:8px;color:inherit;background:#172831;border:1px solid #a99a7b;border-radius:4px;font:inherit}
          .teyvat-invitation form button{margin-block:7px}.teyvat-keepsake{border-inline-start:2px solid #c8b788;padding-inline-start:10px;overflow-wrap:anywhere}
          `),
        h('style', null, '.teyvat-journey{background:#202c3b;color:#f7efdc;border-radius:8px;color-scheme:dark}.teyvat-journey fieldset{border:1px solid #8a784d;border-radius:6px}.teyvat-journey legend{color:#efcf8f;padding:0 6px}.teyvat-journey button{border:1px solid #c4b795;background:#e6dfcd;color:#293345;padding:4px 10px;border-radius:16px}.teyvat-journey button:disabled{opacity:.5}.teyvat-journey button[aria-pressed=true]{background:#e8c984;outline:2px solid #c39742}.teyvat-collection{display:grid;grid-template-columns:repeat(auto-fill,minmax(82px,1fr));gap:8px}.teyvat-collection button{display:grid;align-content:start;padding:3px;border-radius:6px;overflow:hidden;font-size:.8em;min-width:0}.teyvat-collection img{width:100%;aspect-ratio:5/7;object-fit:cover;border-radius:4px}.teyvat-card-detail{padding:10px;border-left:2px solid #c4a974;margin-top:10px}.teyvat-card-detail button{margin-inline-end:7px}.teyvat-journey summary{cursor:pointer;padding-block:8px}.teyvat-journey button{min-height:40px}.teyvat-exchange{display:grid;gap:4px;margin-block:8px}.teyvat-exchange strong{font-weight:600}@media(prefers-reduced-motion:no-preference){.teyvat-exchange{animation:teyvat-exchange-in .24s ease-out}@keyframes teyvat-exchange-in{from{opacity:.4;transform:translateY(4px)}}}'),
        h('style',null,journeyCss),
        error && h('div', { role: 'alert' }, error, ' ', button('刷新', refresh)),
        !v
          ? h('p', null, error ? '' : '正在读取旅程…')
          : h(
              'fieldset',
              { disabled: busy, style: { border: 0, margin: 0, padding: 0, minWidth: 0 } },
              h('header',{className:'teyvat-workspace-head'},
                h('div',null,h('small',null,regions[v.region]+' / '+v.location),
                  h('h2',null,showBattle ? (v.battle.challenge?.title || (v.battle.duel ? '伙伴切磋' : '野外遭遇')) : {旅程:'提瓦特漫游',牌桌:'牌桌设置',伙伴:'同行伙伴',委托:'协会委托',引仙灵:'引仙灵',牌组:'行动牌册',手记:'旅行手记'}[page]),
                  h('span',{className:'teyvat-voice','aria-live':'polite'},voiceOn ? caption : '')),
                showBattle && h('div',{className:'teyvat-battle-tools'},
                  h('p',{className:'teyvat-round'},'第 '+v.battle.number+' 回合 · '+titleOf(matchRules,v.battle.rules)+' · '+titleOf(difficulties,v.battle.difficulty)),
                  button('牌册',()=>deck(''),false,{className:'teyvat-battle-catalogue'})),
                stage?.close && button(v.battle ? '暂离牌局' : '返回舞台',stage.close,false,{className:'teyvat-workspace-close'})),
              showBattle
                ? h(Table, { key: v.battle.number, ui, b: v.battle, act, boardRef, beat, roll,
                    lastEnemy:v.exchange?.findLast(event=>event.actorSide==='enemy'),
                    diceArt:Object.keys(bundledDice).length ? bundledDice : diceArt })
                : h(
                    React.Fragment,
                    null,
                    page==='牌组' && button(v.battle?'继续牌局':'返回牌桌设置',()=>setPage('牌桌')),
                    offer && h('section',{className:'teyvat-lobby-card teyvat-scene-choices','aria-label':offer.title},
                      h('header',null,offer.portrait && h('img',{alt:'',src:ui.assetUrl('portraits/'+offer.portrait),decoding:'async'}),
                        h('div',null,h('small',null,offer.location),h('h3',null,offer.title))),
                      h('p',null,offer.text),
                      offer.options.length>0 && h('div',{role:'group','aria-label':'可选行动'},...offer.options.map(({id,label})=>
                        button(label,()=>selectLocalOffer(offer,id),false,{key:id}))),
                      localOffer && !offer.options.some(option=>option.label==='回到这里的见闻') &&
                        button('返回行动列表',()=>setLocalOffer(null))),
                    page === '牌桌' && h('div',{className:'teyvat-lobby'},
                      h('div',{className:'teyvat-lobby-portrait','aria-hidden':true},
                        challenger?.portrait && h('img',{alt:'',src:ui.assetUrl('portraits/'+challenger.portrait)}),
                        challenger?.label && h('span',null,challenger.label+(challenger.tactic?' · '+challenger.tactic:''))),
                      h('section',{className:'teyvat-lobby-card'},
                        h('h3',null,v.mondstadtChampion ? '伙伴切磋' : v.lakePractice ? '猫尾酒馆的挑战' : '星落湖的练习'),
                        h('p',null,v.mondstadtChampion ? '邀请一位在场伙伴切磋，或挑战当地对手。' : v.lakePractice ? '在猫尾酒馆击败迪奥娜，完成蒙德牌手序章。' : '和可莉练习投骰与出牌。'),
                        h('div',{className:'teyvat-lobby-settings','aria-label':'开局设置'},
                          duelOptions('对局规则',v.battleRules,'battle-rules',matchRules,{standard:'标准投骰',training:'保底三枚同色骰'}),
                          duelOptions('对局难度',v.difficulty,'difficulty',difficulties,{easy:'较低生命',normal:'基础生命',hard:'较高生命'}),
                          h('small',null,v.battleRules==='training'?'教学局的对手每回合最多行动一次。':'标准切磋的对手每回合最多行动 '+({easy:1,normal:2,hard:3}[v.difficulty] || 2)+' 次。')),
                        h('div',{className:'teyvat-lobby-actions'},
                          !v.mondstadtChampion && (atTable && !canDuel ? h('p',null,rivalName+'目前不在场。') :
                            button(atTable?'和'+rivalName+'打一局':nextLabel,()=>atTable?act({type:'duel',id:rival}):travel(nextPlace),atTable&&!v.deckSize,{className:'teyvat-primary'})),
                          sparring && (!atTable || sparring.id!==rival || v.mondstadtChampion) && button('和'+sparring.label+'切磋',()=>act({type:'duel',id:sparring.id}),!v.deckSize,{className:v.mondstadtChampion?'teyvat-primary':undefined}),
                          v.enemies>0 && button('挑战当地对手',()=>act({type:'encounter'}),!v.deckSize),
                          button('牌组 · '+v.deckSize+' 张',()=>deck(''))),
                        disclosure('牌桌声音', audioSetting,
                          ...[['music','牌桌音乐'],['effects','牌桌音效']].map(([key,label])=>h('label',{key,className:'teyvat-volume'},
                            label+' · '+volumes[key]+'%',
                            h('input',{type:'range',value:volumes[key],min:0,max:100,step:5,onChange:e=>changeVolume(key,e.target.value)})))))),
                    page === '伙伴' && h(Companions,{v,act,ui,fillInput,openWardrobe:stage?.openPage&&(()=>stage.openPage('wardrobe'))}),
                    page === '牌组' && (v.battle ? h(BattleDeck,{ui,gameId}) : h(Deck,{v,act,ui,initialCard:featuredCard})),
                    page === '手记' && h(StoryJournal,{v,act,fillInput,openStory:()=>openOnStage(storyChoices(v)),
                      openRival:event=>openOnStage(rivalEntry(v,event)),ui,openCard:deck,stage,gameId,initialTab:journalTab})
                  ),
              !v.battle && v.revision>0 && page==='牌桌' && h('p', {className:'teyvat-latest',role:'status'}, v.log.at(-1)),
              !v.battle && page === '牌桌' && h(Exchange,{events:v.exchange}),
              !v.battle && page === '牌桌' && v.exchange.length > 0 && fillInput &&
                button('把这局战报带回舞台',()=>fillInput('我把这一局的战报讲给伙伴听。'+v.log.at(-1)))
            )
      )
    }
    const cueLabels = {
      duel:cue=>'应下'+cue.label+'的邀约 · 打一局七圣召唤',
      outing:cue=>'和'+cue.label+'赴约',
      seelie:cue=>'和'+cue.label+'引仙灵',
      story:cue=> (cue.opening?'开启':'继续')+'主线 · 第七封回执',
      commission:()=> '当地委托'
    }
    async function roundAction(ui, {gameId,turn}, kind) {
      if (kind==='commission' && !showCommission()) return null
      const args = {gameId,turn,...(kind ? {kind} : {})}
      const cue = await ui.callHost('dsh-card-silly-teyvat/cue',args)
      if (!cue || !cueLabels[cue.kind]) return null
      return {label:cueLabels[cue.kind](cue),run:async ({gameId: currentGame,stage})=>{
        if (currentGame!==gameId || !stage) return
        const current = await ui.callHost('dsh-card-silly-teyvat/cue',args)
        if (!current || current.textVersion!==cue.textVersion || current.kind!==cue.kind || current.person!==cue.person) return
        if (typeof stage.openPage==='function') {
          if (cue.kind==='duel') return stage.openPage('chapter','duel:'+cue.person)
          if (!stage.borrow) return stage.openPage('journey',cue.kind==='outing'?'outing:'+cue.person:cue.kind)
        }
        if (cue.kind==='duel') throw Error('这个舞台版本暂不支持从邀约直开牌桌。请从舞台菜单进入七圣牌桌。')
        if (!stage.borrow) return
        const state = await ui.callHost('dsh-card-silly-teyvat/view',{gameId})
        if (state.battle) return
        const fillInput = ui.setInput && (text=>ui.setInput({gameId,text}))
        const scenes = journeyScenes({ui,gameId,stage,fillInput,resumeOnStage:({tab})=>{
          stageEntryRequest={gameId,page:'journey',journal:true,tab}
          stage.openPage('journey')
        }})
        const invitation = state.invitations.find(scene=>scene.person===cue.person && !scene.away)
        const offer = cue.kind==='story' ? scenes.storyChoices(state)
          : cue.kind==='seelie' ? scenes.seelieEntry(state)
          : cue.kind==='commission' ? scenes.commissionChoices(state)
          : invitation?.options.some(option=>option.action!=='revisit') ? scenes.invitationOffer(invitation,state)
          : scenes.outingChoices(state,cue.person)
        return borrowOffer(stage,offer)
      }}
    }
    return {
      name: 'dsh-card-silly-teyvat',
      inject: ['tavernUi'],
      apply(ctx) {
        const ui = ctx.tavernUi
        ui.registerPanel({
          id: 'journal',
          title: '旅行手记',
          stage: true,
          stageOnly: true,
          stageSize: 'full',
          roundAction: args=>roundAction(ui,args,'story'),
          render: ({ gameId, visible, stage, stagePageId }) => visible === false ? null :
            h(Panel,{key:gameId,gameId,ui,stage,stagePageId,openPage:'手记'})
        })
        ui.registerPanel({
          id: 'journey',
          title: '提瓦特漫游',
          stage: true,
          stageOnly: true,
          stageSize: 'full',
          roundAction: args=>roundAction(ui,args),
          stageMethods: ['ready','view','travel','map-action','map-marker','trace-card','cg-settings','cg-condition','rival-map'],
          render: ({ gameId, visible, stage, stagePageId }) => {
            const source = stage?.section || stagePageId
            return visible === false ? null : h(Panel, { key: gameId, gameId, ui, stage, stagePageId,
              openPage:source==='seelie'?'引仙灵':source==='companions'?'伙伴':source==='commission'?'委托':'旅程' })
          }
        })
        ui.registerPanel({
          id: 'table',
          title: '七圣牌桌',
          stage: true,
          stageOnly: true,
          stageSize: 'full',
          roundAction: args=>roundAction(ui,args,'commission'),
          render: ({ gameId, visible, stage, stagePageId }) => (visible === false ? null : h(Panel, { key: gameId, gameId, ui, stage, stagePageId, openPage:'牌桌',
            duelActor:stage?.section?.startsWith('duel:') ? stage.section.slice(5) : undefined }))
        })
      }
    }
  }
})
