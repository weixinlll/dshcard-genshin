import { playExchange, exchangeText } from '../table-fx.mjs'
import { createTableAudio, readTableVolumes, readVoiceEnabled, writeVoiceEnabled, tableCue, writeTableVolumes } from '../table-audio.mjs'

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
    const button = (title, fn, disabled = false, props = {}) =>
      h('button', { type: 'button', disabled, onClick: fn, ...props }, title)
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
    function Atlas({ ui, view, act }) {
      const [list, error] = useCatalogue(ui, 'atlas.json'),
        [region, setRegion] = React.useState(view.region),
        [place, setPlace] = React.useState(view.place),
        [query, setQuery] = React.useState(''),
        [wanted, setWanted] = React.useState('')
      const find = query.trim(),
        visited = new Set(view.visited)
      const searched = React.useMemo(
        () =>
          list.map((p) => ({ p, text: [p.label, ...p.people, ...p.drops.map((card) => card.label)].join('\n') })),
        [list]
      )
      const options = find
        ? searched.filter((row) => row.text.includes(find)).map((row) => row.p)
        : list.filter((p) => p.region === region)
      const dest = options.find((p) => p.id === place) || options[0]
      const target =
        dest?.drops.find((card) => card.id === wanted) ||
        dest?.drops.find((card) => card.label === find) ||
        dest?.drops[0]
      const origin = list.find((p) => p.id === view.place)?.waypoint
      const distance =
        origin && dest?.waypoint?.mapId === origin.mapId
          ? Math.round(Math.hypot(dest.waypoint.x - origin.x, dest.waypoint.y - origin.y))
          : 0
      return group(
        '传送锚点',
        view.destination &&
          button('跟随剧情前往' + view.destination.label, () => act({ type: 'travel', id: view.destination.id })),
        view.scene && h('p', null, view.scene),
        h(
          'label',
          null,
          '搜索地点、人物或掉落牌',
          h('input', {
            type: 'search',
            value: query,
            onChange: (e) => {
              setWanted('')
              setQuery(e.target.value)
            }
          })
        ),
        select(
          '区域',
          region,
          (v) => {
            setRegion(v)
            setQuery('')
            setPlace('')
          },
          Object.entries(regions)
        ),
        select(
          '目的地',
          dest?.id || '',
          setPlace,
          options.map((p) => [p.id, p.label + (visited.has(p.id) ? ' · 已到访' : '')])
        ),
        dest &&
          h('img', {
            src: ui.assetUrl('map/' + dest.id + '.webp'),
            alt: dest.label,
            style: { width: '100%', maxHeight: 165, objectFit: 'cover', margin: '8px 0' }
          }),
        dest
          ? h(
              'p',
              null,
              regions[dest.region] +
                (distance ? ' · 直线约 ' + distance + ' 米' : '') +
                (dest.people.length ? ' · 可遇见：' + dest.people.join('、') : '')
            )
          : find && h('p', null, '没有匹配的地点。'),
        target &&
          h(
            'details',
            null,
            h('summary', null, '查看当地掉落或发起寻牌'),
            select(
              '目标行动牌',
              target.id,
              setWanted,
              dest.drops.map((card) => [card.id, card.label])
            ),
            view.surveyed.includes(dest.id)
              ? h('p', null, '该地点已结算过委托，仍可通过普通野战获取掉落。')
              : button(
                  '追踪「' + target.label + '」',
                  () => act({ type: 'trace-card', id: dest.id, card: target.id }),
                  view.commission?.active
                )
          ),
        h('p', null, '探索进度 ' + visited.size + ' / ' + list.length),
        button('传送', () => act({ type: 'travel', id: dest.id }), !dest || dest.id === view.place),
        error && h('p', { role: 'alert' }, error)
      )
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
    function Commission({ v, act }) {
      const job = v.commission
      const [words, setWords] = React.useState('')
      return group(
        '冒险家协会委托',
        h('p', null, job ? '目的地 · ' + job.label : '本地区的委托已经做完。前往其他地区可接新委托。'),
        job?.reward && h('p', null, '寻牌奖励 · ' + job.reward + '。在目标地点赢下一场野战。'),
        v.reports > 0 && h('small', null, '已提交 ' + v.reports + ' 份委托记录'),
        job &&
          h(
            'div',
            { style: { ...grid, marginBlockStart: 6 } },
            !job.active && button('接下委托', () => act({ type: 'accept-commission', id: job.id })),
            job.active && job.id !== v.place && button('前往委托地点', () => act({ type: 'travel', id: job.id })),
            job.active &&
              job.id === v.place &&
              !job.reward &&
              h('label',null,'给下一位旅人的实地见闻（可选）',h('input',{value:words,maxLength:100,
                placeholder:'这里有什么值得留意？',onChange:e=>setWords(e.target.value)})),
            job?.active && job.id === v.place && !job.reward &&
              button('记录见闻', () => act({ type: 'report-commission', words })),
            job.active &&
              job.id === v.place &&
              v.enemies > 0 &&
              button('巡查并迎战', () => act({ type: 'encounter' }), !v.deckSize),
            job.active && disclosure('委托选项', button('放回委托', () => act({ type: 'cancel-commission' })))
          ),
        job?.active &&
          !job.reward &&
          job.id === v.place &&
          h('small', null, '提交见闻可领一份料理。如果选择战斗，胜利后还会获得当地战利品。')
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
    function StoryJournal({v,act}) {
      const c=v.chronicle
      function thread(t) {
        return h('div',{className:'teyvat-keepsake',key:t.title+'/'+t.ownerLabel+'/'+(t.opened || 0)},
          h('strong',null,t.title+' · '+t.ownerLabel), h('p',null,t.fact || t.next),
          t.opened && t.next && h('p',null,'还没办完：'+t.next),
          !t.done && h('p',null,'接下来找'+t.label+(t.where?' · '+t.where:'')),
          !t.done && !t.here && t.waypoint && t.waypoint!==v.place && button('去'+t.where,()=>act({type:'travel',id:t.waypoint})))
      }
      return group('故事手记',
        disclosure('长篇 · 第七封回执 · '+(c.ending || c.chapter),
          h('p',null,c.legacy || c.goal),
          c.opening && h('p',null,'可以直接在聊天里问：「那张蓝纸，是谁在等回信？」'),
          c.destination && c.destination!==v.place && button('前往'+c.destinationLabel,()=>act({type:'travel',id:c.destination})),
          c.entries.length>0 && h('ol',null,...c.entries.map(e=>h('li',{key:e.turn},'第'+e.turn+'轮 · '+e.fact)))),
        disclosure('伙伴各自的事'+(v.threads.some(t=>!t.done)?' · 进行中 '+v.threads.filter(t=>!t.done).length:''),
          h('p',null,'找到当事人，在聊天里问对方最近在忙什么。分别后，未完的事会留在这里。'),
          ...v.threads.filter(t=>!t.done).map(thread),...v.leads.map(thread),
          v.threads.some(t=>t.done) && disclosure('已收束的人物线',...v.threads.filter(t=>t.done).map(thread))))
    }
    function Companions({ v, act, ui }) {
      const [gift, setGift] = React.useState('')
      const [roster, error] = useCatalogue(ui, 'roster.json')
      const [search, setSearch] = React.useState(''),
        [role, setRole] = React.useState(v.party[0].id)
      const matches = roster.filter((p) => p.label.includes(search.trim()))
      const chosen = matches.find((p) => p.id === role) || matches[0]
      const id = v.bag.find((x) => x.id === gift)?.id || v.bag[0]?.id
      const [reading, setReading] = React.useState(false)
      function row(p, inParty) {
        return h(
          'div',
          { key: p.id, style: { ...grid, marginBlock: 7 } },
          p.portrait && h('img',{src:ui.assetUrl('portraits/'+p.portrait),alt:'',loading:'lazy',width:44,height:60,style:{objectFit:'cover',borderRadius:4}}),
          h('strong', null, p.label),
          h('span', null, '信赖 ' + p.trust + '/5'),
          button(
            inParty ? '留在此地' : '邀请同行',
            () => act({ type: inParty ? 'leave' : 'join', id: p.id }),
            !inParty && v.party.length >= 4
          ),
          button('赠礼', () => act({ type: 'gift', person: p.id, id }), !id),
          button('切磋', () => act({ type: 'duel', id: p.id }), !v.deckSize),
          p.localLead && disclosure('打听'+p.label+'在这里的事',h('p',null,p.localLead)),
          p.memories?.length > 0 && disclosure('和'+p.label+'的共同记忆',
            h('ul',null,...p.memories.map((line,i)=>h('li',{key:i},line))))
        )
      }
      return group(
        '人物',
        h('strong', null, '当前扮演：' + v.party[0].label),
        disclosure('野外料理与恢复', h(FieldMeals, { v, act })),
        h(
          'details',
          null,
          h('summary', null, '查阅人物或更换扮演角色'),
          h(
            'label',
            null,
            '查找角色',
            h('input', { type: 'search', value: search, onChange: (e) => setSearch(e.target.value) })
          ),
          select(
            '扮演角色',
            chosen?.id || '',
            setRole,
            matches.map((p) => [p.id, p.label + (p.enemy ? ' · 敌方阵营' : '')])
          ),
          chosen?.portrait &&
            h('img', {
              src: ui.assetUrl('portraits/' + chosen.portrait),
              alt: chosen.label,
              width: 80,
              loading: 'lazy'
            }),
          chosen?.enemy && h('p', null, '魔物可与同阵营魔物结伴。普通人物和其他首领会成为对手。'),
          chosen && button(reading ? '收起人物志' : '翻阅人物志', () => setReading(!reading)),
          chosen && reading && h(Story, { key: chosen.id, ui, person: chosen }),
          button(
            '以此身份旅行',
            () => act({ type: 'traveler', id: chosen.id }),
            !chosen || chosen.id === v.party[0].id
          ),
          error && h('p', { role: 'alert' }, error)
        ),
        select(
          '赠送的行动牌',
          id || '',
          setGift,
          v.bag.map((x) => [x.id, x.label + ' × ' + x.n])
        ),
        h('h4', null, '同行伙伴'),
        ...v.party.slice(1).map((p) => row(p, true)),
        h('h4', null, '在此可遇见'),
        v.nearby.length ? v.nearby.map((p) => row(p, false)) : h('p', null, '这里没有等待同行的伙伴。')
      )
    }
    function Invitation({ scene, act, portrait, place, ui }) {
      const [words, setWords] = React.useState('')
      const respond = (action) => act({ type:'invitation', person:scene.person, action, ...(action === 'answer' ? {words} : {}) })
      const follow = scene.followUp
      return h('section', {className:'teyvat-invitation','aria-label':scene.title},
        h('header', null,
          h('img',{className:'teyvat-invite-place',alt:'',src:ui.assetUrl('map/'+place+'.webp')}),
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
        h('div',{className:'teyvat-routes'},...scene.options.filter(o=>o.action!=='revisit').map(o=>button(o.label,()=>respond(o.action),false,{key:o.action}))),
        scene.endings.length > 0 && disclosure('邀约留念 · '+scene.endings.length+'/2',
          h('ul',null,...scene.endings.map(e=>h('li',{key:e},e))),
          scene.options.some(o=>o.action==='revisit') && button('从分歧处重温',()=>respond('revisit'))))
    }
    function Outing({ trip, v, act, ui }) {
      const { person, stage, label } = trip
      const respond = (action, clue) => act({ type: 'outing', person, action, clue })
      const travel = (id) => act({ type: 'travel', id })
      const homeward = ['return', 'deliver', 'done'].includes(stage)
      const destination = homeward ? trip.home : trip.destination
      const currentStep = homeward ? 2 : stage === 'investigate' ? 1 : 0
      let content
      if (stage === 'done') {
        content = h('div', {className:'teyvat-keepsake'}, h('strong', null, '同行留物 · ' + trip.item),
          h('p', null, trip.result))
      } else if (!trip.withParty) {
        content = trip.canJoin
          ? h('div', null, v.party.length >= 4 && h('p', null, '队伍已满。可在伙伴页留下一位同行者。'),
              button('邀请' + label + '同行', () => act({type:'join', id:person}), v.party.length >= 4))
          : h('div', null, h('p', null, v.party[0].id === person
              ? '当前正扮演' + label + '。在伙伴页换回旅行者，就能再约她同行。'
              : '再次和' + label + '组队，就能接着上次的进度走。'),
              v.place !== trip.waiting && v.party[0].id !== person &&
                button('去' + trip.waitingLabel + '找她', () => travel(trip.waiting)))
      } else if (stage === 'offer') {
        content = h('div', null, h('p', {className:'teyvat-keepsake'}, '你留下的话：「' + trip.answer + '」'),
          h('p', null, trip.offer), button('和' + label + '赴约', () => respond('start')))
      } else if (stage === 'depart' || stage === 'return') {
        content = h('div', null, h('p', null, homeward
          ? '你们选好了「' + trip.item + '」。带回' + trip.homeLabel + '，看看用起来怎么样。'
          : label + '带上了你留下的那句话。你们约好去' + trip.destinationLabel + '试一试。'),
          button((homeward ? '返回' : '前往') + (homeward ? trip.homeLabel : trip.destinationLabel), () => travel(destination)))
      } else if (stage === 'investigate') {
        content = h('div', null, h('p', null, trip.scene), h('blockquote', null, '「' + trip.quote + '」'),
          h('div', { className:'teyvat-clues' }, ...trip.clues.map((c, i) =>
            h('div', { key:c.look }, c.found
              ? h(React.Fragment, null, h('strong', null, c.look), h('p', null, c.found),
                  button(c.make, () => respond('make', i)))
              : button(c.look, () => respond('look', i))))),
          trip.clues.some(c => c.found) && h('small', null, trip.clues.every(c => c.found)
            ? '两处都看过了。选一种做法，这趟同行会留下对应的纪念物。'
            : '还能再看一处。选定做法后，就带这件纪念物回去。'))
      } else {
        content = h('div', null, h('p', null, '带回来的「' + trip.item + '」终于可以派上用场了。'),
          button('和' + label + '一起试用', () => respond('deliver')))
      }
      return h('section', { className:'teyvat-invitation teyvat-outing', 'aria-label':trip.title },
        h('header', null, h('img', {className:'teyvat-invite-place', alt:'', src:ui.assetUrl('map/' + destination + '.webp')}),
          h('div', null, h('small', null, label + ' · 同行后记'), h('h3', null, trip.title))),
        h('ol', {className:'teyvat-itinerary', 'aria-label':'同行进度'},
          ...['赴约', trip.destinationLabel, stage === 'done' ? '已留念' : '回到' + trip.homeLabel].map((step, i) =>
            h('li', {key:step, 'aria-current':i === currentStep ? 'step' : undefined}, step))),
        content,
        stage !== 'done' && stage !== 'offer' && disclosure('翻看当初的留言', h('p', {className:'teyvat-keepsake'}, trip.answer)))
    }
    function Seelie({ v, act, ui, openCard }) {
      const court = v.court
      const [words,setWords] = React.useState('')
      const dispatch = (move,index) => act({type:'court', place:v.place, move, index})
      const otherCourts = h('div', {style:grid}, ...v.courtPlaces.filter(p => p.id !== v.place).map(p =>
        button(p.label+' · '+p.found+'/2', () => act({type:'travel',id:p.id}), false, {key:p.id})))
      if (!court) return group('仙灵之庭', h('p',null,'选一处去看看。每座庭都有两条光路，第一次走通各有一张牌。'), otherCourts)
      const result = court.routes.find(r => r.result)
      const directions = court.lamps.map(l => l.name).join('、')
      return h('section',{className:'seelie-court','aria-label':court.title},
        h('div',{className:'seelie-land'},
          h('img',{src:ui.assetUrl('map/'+v.place+'.webp'),alt:''}),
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
            button('在牌组查看「'+result.rewardName+'」',()=>openCard(result.reward)),
            button('再引一只仙灵',()=>{setWords('');dispatch('again')}))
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
                r.ready && button('引仙灵'+r.title,()=>dispatch('guide',i))))),
            h('div',{role:'status',className:'seelie-echo'},court.feedback),
            court.assist && button(court.assist,()=>dispatch('assist')),
            disclosure('元素视野 · 查看下一步',...court.routes.map(r=>h('p',{key:r.title},r.title+'：'+
              (r.ready?'光路已经连通。':'试着碰一下'+r.hint+'灯。'))))),
          disclosure('查看其他仙灵之庭', otherCourts)))
    }
    function Deck({ v, act, ui, initialCard }) {
      const [selected, setSelected] = React.useState(initialCard || '')
      const card = v.bag.find(c=>c.id===selected) || v.bag[0]
      return group('牌组 · ' + v.deckSize + '/30',
        card && h('section',{className:'teyvat-card-detail'},h('strong',null,card.label),h('p',null,card.text),
          button('移出一张',()=>act({type:'deck',id:card.id,amount:-1}),!card.count),
          button('加入牌组',()=>act({type:'deck',id:card.id,amount:1}),card.count>=card.n||v.deckSize>=30),
          v.deckSize>=30 && card.count<card.n && h('small',null,' 牌组已满，先选一张牌移出。')),
        h('div',{className:'teyvat-collection'}, ...v.bag.map(c=>
          button(h(React.Fragment,null,c.art && h('img',{loading:'lazy',src:ui.assetUrl('cards/'+c.id+'.webp'),alt:''}),
            h('strong',null,c.label),h('small',null,'入组 '+c.count+' / '+c.n)),
            ()=>setSelected(c.id),false,{key:c.id,'aria-pressed':c.id===card?.id}))))
    }
    function Exchange({ events }) {
      if (!events?.length) return null
      return h('section', { 'aria-label': '行动结果', 'aria-live': 'polite', className:'teyvat-exchange' },
        h('strong', null, '刚才的交锋'),
        ...events.map((e,i) => h('div', {key:i, style:{borderInlineStart:'3px solid '+(accents[e.element] || '#b89d74'),paddingInlineStart:8}},
          (e.source ? e.source+' → ' : '')+exchangeText(e))))
    }
    function Table({ b, ui, act, boardRef }) {
      const [selected, setSelected] = React.useState([]),
        [hand, setHand] = React.useState('0'),
        [die, setDie] = React.useState(null),
        [move, setMove] = React.useState(null),
        [target, setTarget] = React.useState('')
      const allies = b.units.filter((u) => u.side === 'party'),
        index = Math.min(Number(hand), Math.max(0, (b.hand?.length || 1) - 1)),
        c = b.hand?.[index]
      const who = allies.find((u) => u.id === target) || allies.find((u) => u.active) || allies[0]
      const paymentDie = b.tunable?.includes(die) ? die : b.tunable?.[0]
      const targetId = c?.targets.includes('') ? '' : who?.id
      const skill = b.moves?.[move]
      const skillPayment = selected.length ? selected : skill?.payment
      const validSkillPayment = skill?.ok && (!selected.length || (
        selected.length === skill.cost &&
        selected.filter(i => b.dice[i] === skill.element || b.dice[i] === '万能').length >= skill.matching
      ))
      const cardPayment = selected.length && c?.cost ? selected : c?.payment
      const affected = skill?.ok ? (skill.ally ? [who?.id] : skill.affected) : []
      const submit = (action) => {
        setSelected([])
        setMove(null)
        setDie(null)
        return act(action)
      }
      const toggle = (i) => setSelected((ids) => (ids.includes(i) ? ids.filter((v) => v !== i) : [...ids, i]))
      const dice = b.dice.map((d, i) =>
        b.reroll || (!b.rolling && !b.extraRoll && !b.force && !b.choices?.length)
          ? button(d, () => toggle(i), false, {
              key: i,
              title: skillPayment?.includes(i) ? '将消耗 · '+d+'骰' : d+'骰',
              'data-payment': !b.reroll && skillPayment?.includes(i) ? '' : undefined,
              'aria-pressed': selected.includes(i),
              style: {
                minHeight: 36,
                borderBottom: '3px solid ' + (accents[d] || 'currentColor'),
                outline: selected.includes(i) ? '2px solid currentColor' : undefined
              }
            })
          : h('span', { key: i }, d)
      )
      const active = allies.find((u) => u.active) || allies[0]
      const enemy = b.units.find((u) => u.side === 'enemy' && u.active)
      const head = group(
        '第 ' + b.number + ' 回合 · 剩余 ' + b.dice.length + ' 枚骰子',
        h('div', {className:'teyvat-match',ref:boardRef}, ...[enemy,active].filter(Boolean).map(u =>
          h('div', {key:u.id,className:'teyvat-on-field'+(u.side==='enemy'?' tb-enemy':''),'data-fighter':u.id,'data-aim':affected.includes(u.id) ? '' : undefined},
            u.portrait && h('img',{alt:'',src:ui.assetUrl('portraits/'+u.portrait)}),
            h('b',{className:'teyvat-life','data-life':'',title:'生命 '+u.hp+'/'+u.max},u.hp),
            h('span',null,h('small',null,u.side==='party'?'我方出战':'对手出战'),h('strong',null,u.label),
              h('small',null,'能量 '+u.energy+'/'+u.cap+(u.shield?' · 护盾 '+u.shield:'')))))),
        b.intent && h('div', null, '对手意图 · ' + b.intent),
        disclosure('查看全队生命、能量与附着',
        h(
          'div',
          { style: { display: 'grid', gap: 6, marginBottom: 10 } },
          ...b.units.map((u) =>
            h(
              'div',
              {
                key: u.id,
                style: {
                  ...grid,
                  padding: 6,
                  borderInlineStart: '3px solid ' + (accents[u.element] || 'currentColor')
                }
              },
              u.portrait &&
                h('img', {
                  alt: '',
                  src: ui.assetUrl('portraits/' + u.portrait),
                  width: 42,
                  height: 54,
                  style: { objectFit: 'contain' }
                }),
              h(
                'div',
                null,
                h('strong', null, (u.side === 'enemy' ? '对手' : '我方') + ' · ' + u.label),
                h('small', null, '　' + u.element + (u.active ? ' · 出战' : '')),
                h(
                  'div',
                  null,
                  '生命 ' +
                    u.hp +
                    '/' +
                    u.max +
                    '　能量 ' +
                    u.energy +
                    '/' +
                    u.cap +
                    (u.shield ? '　护盾 ' + u.shield : '') +
                    (u.aura?.length ? '　附着：'+u.aura.join('、') : '')
                ),
                h('progress', {
                  'aria-label': u.label + '的生命',
                  value: u.hp,
                  max: u.max,
                  style: { width: 100, height: 6, accentColor: accents[u.element] }
                })
              )
            )
          )
        ),
        ),
        !b.rolling && !b.extraRoll && !b.force && !b.choices?.length &&
          h('div', {className:'teyvat-payment'},
            h('div', {style:grid,role:'group','aria-label':'手动选骰'}, ...dice),
            selected.length > 0 && button('恢复自动选骰', () => setSelected([]))),
        b.effects?.length ? h('small', null, b.effects.join('、')) : null
      )
      if (b.rolling || b.extraRoll)
        return h(
          React.Fragment,
          null,
          head,
          group(
            '投掷阶段',
            h('p', null, '确认骰子即可出招。想换一手？点选要重投的骰子。'),
            h('div', { style: grid }, ...dice),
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
              })
            )
          )
        )
      if (b.choices?.length)
        return h(
          React.Fragment,
          null,
          head,
          group(
            '选择一张牌',
            ...b.choices.map((x) => button(x.label, () => act({ type: 'choose', id: x.id }), false, { key: x.id }))
          )
        )
      const switchers = allies
        .filter((u) => u.hp > 0 && (b.force || !u.active))
        .map((u) => button('换上' + u.label, () => submit({ type: 'switch', id: u.id, dice: selected.length ? selected : undefined }), false, { key: u.id }))
      if (b.force) return h(React.Fragment, null, head, group('选择下一位出战角色', ...switchers))
      return h(
        React.Fragment,
        null,
        head,
        group(
          '选择技能',
          h('p', null, b.moves.some((m) => m.ok) ? '点技能查看目标和费用。自动选好的骰子会亮起，也可以手动选骰。' : '当前没有可用技能。可以结束回合重新投骰，或弃一张手牌调和元素。'),
          allies.length > 1 && select(
            '我方目标',
            who.id,
            setTarget,
            allies.map((u) => [u.id, u.label])
          ),
          h(
            'div',
            { style: grid },
            ...b.moves.map((m, i) =>
              button(
                h(React.Fragment,null,m.icon && h('img',{alt:'',src:ui.assetUrl('skills/'+m.icon)}),
                  h('strong',null,m.label),h('small',null,m.price)),
                () => { setMove(move === i ? null : i); setSelected([]) },
                false,
                { key: i, title: m.kind, className:'teyvat-skill', 'data-usable': String(m.ok), 'aria-pressed': move === i }
              )
            ),
            ...switchers,
            button('结束回合', () => submit({ type: 'end' }))
          ),
          skill && h('div',{className:'teyvat-skill-preview'},
            h('div',{role:'status'},
              h('strong',null,skill.label+' · '+skill.price),
              h('p',null,skill.reason || (skill.preview ? '预计 · '+skill.preview : skill.ally ? '目标 · '+who.label : skill.kind)),
              skill.ok && h('small',null, validSkillPayment ? (skillPayment.length ? '将消耗 '+skillPayment.map(i=>b.dice[i]+'骰').join('、') : '无需骰子') : '请按技能费用重新选骰，或恢复自动选骰。')),
            button('确认出招',()=>submit({type:'skill',move,target:skill.ally?who.id:null,dice:skillPayment}),!validSkillPayment))
        ),
        disclosure(
          '手牌与元素调和 · ' + (b.hand?.length || 0) + ' 张',
          c
            ? h(
                React.Fragment,
                null,
                h('div',{className:'teyvat-hand',role:'group','aria-label':'选择手牌'},...b.hand.map((item,i)=>
                  button(h(React.Fragment,null,item.art && h('img',{alt:'',loading:'lazy',src:ui.assetUrl('cards/'+item.id+'.webp')}),h('span',null,item.label)),()=>{setHand(String(i));setMove(null);setSelected([])},false,{key:i,'aria-pressed':i===index}))),
                h(
                  'div',
                  { style: grid },
                  c.art
                    ? h('img', {
                        src: ui.assetUrl('cards/' + c.id + '.webp'),
                        alt: '',
                        width: 46,
                        loading: 'lazy'
                      })
                    : null,
                  h('p', null, c.text),
                  h('small', null, c.cost ? (cardPayment?.length === c.cost ? '将消耗 '+cardPayment.map(i=>b.dice[i]+'骰').join('、') : '费用 '+c.cost+' 骰') : '无需骰子')
                ),
                button(
                  '打出' + c.label,
                  () => submit({ type: 'card', index, target: targetId || null, dice: cardPayment }),
                  !c.targets.includes(targetId) || cardPayment?.length !== c.cost
                ),
                paymentDie != null
                  ? select(
                      '调和的元素骰',
                      String(paymentDie),
                      (value) => setDie(Number(value)),
                      b.tunable.map(i => [String(i), i + 1 + ' · ' + b.dice[i]])
                    )
                  : null,
                button(
                  '弃牌调成'+active.element+'骰',
                  () => submit({ type: 'tune', index, die: paymentDie }),
                  paymentDie == null
                )
              )
            : h('p', null, '手牌已用尽。')
        ),
        disclosure(
          '托管或撤离',
          button('自动一步', () => submit({ type: 'auto' })),
          button('代打本回合', () => submit({ type: 'auto-round' })),
          button('尝试撤离', () => submit({ type: 'flee' }))
        )
      )
    }
    function Panel({ ui, gameId }) {
      const [v, setView] = React.useState(null),
        [page, setPage] = React.useState('旅行'),
        [featuredCard,setFeaturedCard] = React.useState(''),
        [mapOpen, setMapOpen] = React.useState(false),
        [busy, setBusy] = React.useState(false),
        [error, setError] = React.useState('')
      const boardRef = React.useRef(null)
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
      const [voices] = useCatalogue(ui, voiceOn ? 'action-voices.json' : null)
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
        refresh()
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
        if (busy) return
        const wasBattle = Boolean(v?.battle)
        const battleAction = wasBattle || ['duel','encounter'].includes(action.type)
        if (battleAction) audio.unlock()
        setBusy(true)
        setError('')
        try {
          const next = await ui.callHost('dsh-card-silly-teyvat/act', { gameId, revision: v.revision, action })
          if (alive.current) {
            if (battleAction && next.exchange?.length) {
              await playExchange(boardRef.current, next.exchange, audio, matchMedia('(prefers-reduced-motion: reduce)').matches, (name,element)=>speak(name,'burst',element))
              if (!alive.current) return
            }
            setView(next)
            if (battleAction) {
              audio.music(Boolean(next.battle))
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
          }
        } catch (e) {
          if (alive.current) setError(e.message || '操作失败，请刷新后重试。')
        } finally {
          if (alive.current) setBusy(false)
        }
      }
      const chapter = v && !v.battle
      const nextPlace = v?.lakePractice ? 'starter-the-cat-s-tail' : 'expansion-starfell-lake'
      const rival = v?.lakePractice ? 'Diona' : 'Klee'
      const rivalName = v?.lakePractice ? '迪奥娜' : '可莉'
      const nextLabel = v?.lakePractice ? '前往猫尾酒馆' : '前往星落湖'
      const atTable = v?.place === nextPlace
      const canDuel = [...(v?.party?.slice(1)||[]), ...(v?.nearby||[])].some(p=>p.id===rival)
      const sparring = v?.party?.[1] || v?.nearby?.[0]
      const audioSetting = h(
          'label',
          null,
          h('input', {type: 'checkbox', checked: voiceOn, onChange: (e) => {
            setVoiceOn(e.target.checked)
            writeVoiceEnabled(e.target.checked)
            if (!e.target.checked) { player.current?.pause(); setCaption('') }
          }}), ' 互动配音'
        )
      return h(
        'section',
        { className: 'teyvat-journey', style: { padding: 12, overflow: 'auto' } },
        h('style',null,`
          .teyvat-invitation{margin-block:12px;padding:14px 16px;border:1px solid #938265;border-left:3px solid #dec794;border-radius:6px;background:linear-gradient(125deg,#263d42,#253141);line-height:1.55}
          .teyvat-invitation header{position:relative;isolation:isolate;overflow:hidden;display:flex;align-items:flex-end;gap:11px;min-height:86px;margin:-14px -16px 12px;padding:12px 16px;border-radius:3px 5px 0 0;border-bottom:1px solid #938265}
          .teyvat-invite-place{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 50%;z-index:-2}
          .teyvat-invitation header:after{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#16252fe8,#18252eb8 52%,#16252f24),linear-gradient(0deg,#17262b85,transparent 60%)}
          .teyvat-invite-portrait{object-fit:contain;border:1px solid #d8c49b;border-radius:4px;background:#28333a}
          .teyvat-invitation header small{color:#f2dbac}.teyvat-invitation h3{font:600 1.35em/1.35 Georgia,"Songti SC",serif;color:#fff5df;margin:2px 0}
          .teyvat-invitation p,.teyvat-invitation blockquote{margin:9px 0}.teyvat-invitation blockquote{color:#ffedbe}
          .teyvat-routes{display:grid;gap:7px}.teyvat-routes button{text-align:start}.teyvat-invitation label{display:grid;gap:4px}
          .teyvat-invitation input{box-sizing:border-box;width:100%;padding:8px;color:inherit;background:#172831;border:1px solid #a99a7b;border-radius:4px;font:inherit}
          .teyvat-invitation form button{margin-block:7px}.teyvat-keepsake{border-inline-start:2px solid #c8b788;padding-inline-start:10px;overflow-wrap:anywhere}
          .teyvat-outing{background:#203638}.teyvat-outing header{min-height:98px}
          .teyvat-itinerary{display:flex;list-style:none;margin:0 0 12px;padding:0;gap:6px;color:#c6d4ce;font-size:.88em;flex-wrap:wrap}
          .teyvat-itinerary li+li:before{content:'›';margin-right:6px;color:#c8b788}
          .teyvat-itinerary [aria-current]{color:#ffdd9e;font-weight:bold}
          .teyvat-clues{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,185px),1fr));gap:8px;margin:12px 0}
          .teyvat-clues>div{background:#192c30;border:1px solid #708783;border-radius:5px;padding:10px}
          .teyvat-clues button{width:100%;min-height:44px}.teyvat-outing small{color:#dbdfd4}`),
        h('style', null, '.teyvat-payment{display:grid;justify-items:start;gap:6px}.teyvat-payment button[data-payment]{background:#f5d18c;color:#382918;outline:2px solid #cba059}.teyvat-on-field[data-aim]{outline:2px solid #ffe2a7;outline-offset:5px;border-radius:5px}.teyvat-journey .teyvat-skill[aria-pressed=true]{background:#3f5b54;color:#ffedc4}.teyvat-skill[data-usable=false] img{filter:saturate(.35) brightness(.75)}.teyvat-skill-preview{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px 15px;margin-block-start:8px;padding:9px 12px;border-inline-start:2px solid #e7bb75;background:#162a32}.teyvat-skill-preview p{margin:2px 0}.teyvat-skill-preview small{color:#ead7ad}'),
        h('style', null, '.teyvat-journey{background:#202c3b;color:#f7efdc;border-radius:8px;color-scheme:dark}.teyvat-journey fieldset{border:1px solid #8a784d;border-radius:6px}.teyvat-journey legend{color:#efcf8f;padding:0 6px}.teyvat-journey button{border:1px solid #c4b795;background:#e6dfcd;color:#293345;padding:4px 10px;border-radius:16px}.teyvat-journey button:disabled{opacity:.5}.teyvat-journey button[aria-pressed=true]{background:#e8c984;outline:2px solid #c39742}.teyvat-collection{display:grid;grid-template-columns:repeat(auto-fill,minmax(82px,1fr));gap:8px}.teyvat-collection button{display:grid;align-content:start;padding:3px;border-radius:6px;overflow:hidden;font-size:.8em;min-width:0}.teyvat-collection img{width:100%;aspect-ratio:5/7;object-fit:cover;border-radius:4px}.teyvat-card-detail{padding:10px;border-left:2px solid #c4a974;margin-top:10px}.teyvat-card-detail button{margin-inline-end:7px}.teyvat-match .impact{position:absolute;top:24%;z-index:4;color:#fff1c4;text-shadow:0 2px 4px #37211a;font:bold 24px/1.2 Georgia,serif;white-space:nowrap;pointer-events:none}.teyvat-match{position:relative;isolation:isolate;display:flex;flex-wrap:wrap;justify-content:space-evenly;align-items:center;gap:10px;padding:18px 10px 12px;margin:9px 0;border:4px double #c4a56c;border-radius:8px;background:repeating-linear-gradient(45deg,#f6edc512 0 1px,transparent 1px 22px),radial-gradient(ellipse,#658873,#25483e);color:#fff2cc}.teyvat-on-field{position:relative;display:grid;justify-items:center;text-align:center}.teyvat-on-field img{height:clamp(95px,17vh,158px);max-width:100%;object-fit:contain}.teyvat-on-field span>*{display:block}.teyvat-on-field small{font-size:.8em}.teyvat-life{position:absolute;left:-6px;top:-6px;border:1px solid #b29559;border-radius:50%;padding:2px 5px;background:#f2e3b8;color:#392d24}.teyvat-journey .teyvat-skill{display:grid;justify-items:center;align-content:start;gap:3px;flex:1 1 85px;border-radius:6px;background:#283e3f;color:#f7eac8}.teyvat-skill img{width:42px;aspect-ratio:1;border-radius:50%;border:2px solid #d7bf82}.teyvat-hand{display:flex;overflow-x:auto;padding:6px 2px;gap:3px}.teyvat-journey .teyvat-hand button{position:relative;flex:0 0 58px;aspect-ratio:7/11;border-radius:4px;padding:0;overflow:hidden}.teyvat-hand img{width:100%;height:100%;object-fit:cover}.teyvat-hand span{position:absolute;inset:auto 0 0;background:#202e39dd;color:white;font-size:10px}.teyvat-journey summary{cursor:pointer;padding-block:8px}.teyvat-journey button{min-height:40px}.teyvat-exchange{display:grid;gap:4px;margin-block:8px}.teyvat-exchange strong{font-weight:600}@media(prefers-reduced-motion:no-preference){.teyvat-exchange{animation:teyvat-exchange-in .24s ease-out}@keyframes teyvat-exchange-in{from{opacity:.4;transform:translateY(4px)}}}'),
        h('style',null,`
          .seelie-court{max-width:680px;margin:12px auto;background:#192f36;color:#f6efdb;border:1px solid #9c9375;border-radius:8px;overflow:hidden;line-height:1.45}
          .seelie-land{position:relative;isolation:isolate;overflow:hidden;padding:14px clamp(12px,3%,22px) 12px;background:#233d46}
          .seelie-land>img,.seelie-land:after{position:absolute;inset:0;width:100%;height:100%;z-index:-1;object-fit:cover}
          .seelie-land:after{content:"";background:linear-gradient(180deg,#102332cb,transparent 65%,#142b34e8)}
          .seelie-heading{color:#fff8df;text-shadow:0 2px 4px #13252f}.seelie-heading small{color:#ffe9b6}
          .seelie-heading h3{margin:2px 0 20px;font:600 clamp(20px,3vw,27px)/1.25 Georgia,"Songti SC",serif}
          .seelie-lamps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;position:relative;isolation:isolate}
          .seelie-lamps:before{content:"";position:absolute;top:22px;left:14%;right:14%;height:1px;background:#cddfcdad;z-index:-1}
          .teyvat-journey .seelie-lamps button{display:grid;justify-items:center;gap:2px;padding:7px 2px;border:1px solid #abbeaf75;border-radius:7px;background:#122836d9;color:#f5f0dd;min-width:0;font:inherit}
          .teyvat-journey .seelie-lamps button[aria-pressed=true]{background:#164542eb;border-color:#91dec5;outline:none}
          .seelie-lamps i{display:block;margin:4px;width:17px;height:22px;border:2px solid #839ca9;border-radius:70% 12% 65% 22%;transform:rotate(-32deg);background:#41596b}
          .seelie-lamps [aria-pressed=true] i{background:#c7ffe3;border-color:#e4fff3;box-shadow:0 0 10px 3px #7bf3cb95}
          .teyvat-journey .seelie-lamps button:disabled{opacity:1}.seelie-lamps small{font-size:.74em;color:#d5dfdf}
          .teyvat-journey .seelie-court button:focus-visible{outline:3px solid #ffe78c;outline-offset:-3px}
          .seelie-body{padding:10px clamp(12px,3%,22px)}.seelie-body p{margin:5px 0 10px}.seelie-body h4{margin:5px 0}
          .seelie-rule,.seelie-paths small{color:#d6e4dc;font-size:.88em}
          .seelie-paths{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:12px 0}
          .seelie-paths>div{display:grid;align-content:start;gap:4px;background:#233c40;border:1px solid #718482;border-radius:5px;padding:8px}
          .seelie-paths>div.ready{border-color:#e0c883;background:#364840}.seelie-paths p{font-size:.9em;margin:0}
          .seelie-prize{display:flex;gap:6px;align-items:center;border-top:1px solid #8baca344;margin-top:3px;padding-top:6px}.seelie-prize img{width:25px;height:39px;object-fit:cover;border-radius:3px}.seelie-prize small{color:#ffdead}
          .seelie-talk{border-left:2px solid #d7c084;padding:3px 10px;margin:10px 0}.seelie-talk label{display:grid;gap:4px}
          .seelie-talk input{font:inherit;min-width:0;padding:7px;border:1px solid #899d93;border-radius:4px}.seelie-talk button{margin-top:6px}
          .seelie-pattern{font-size:.85em;display:flex;gap:.5em;flex-wrap:wrap;color:#ece0b9}.seelie-paths button{margin-top:5px}
          .seelie-echo:not(:empty){border-inline-start:2px solid #95d7b8;padding-inline-start:8px;margin:8px 0}
          .seelie-body>button{margin:2px 5px 4px 0}.seelie-body summary{color:#e8d8ae}
        `),
        voiceOn && caption && h('p', { 'aria-live': 'polite' }, caption),
        error && h('div', { role: 'alert' }, error, ' ', button('刷新', refresh)),
        !v
          ? h('p', null, error ? '' : '正在读取旅程…')
          : h(
              'fieldset',
              { disabled: busy, style: { border: 0, margin: 0, padding: 0, minWidth: 0 } },
              h('legend', null, regions[v.region] + ' · ' + v.location),
              h(Exchange,{key:v.revision, events:v.exchange}),
              v.battle
                ? h(Table, { key: v.battle.number, ui, b: v.battle, act, boardRef })
                : h(
                    React.Fragment,
                    null,
                    h(
                      'div',
                      { style: grid },
                      ...['旅行', '引仙灵', '伙伴', '牌组'].map((p) =>
                        button(p, () => setPage(p), false, { key: p, 'aria-pressed': page === p })
                      )
                    ),
                    page === '伙伴'
                      ? h(Companions, { v, act, ui })
                      : page === '引仙灵'
                        ? h(Seelie,{key:v.place,v,act,ui,openCard:id=>{setFeaturedCard(id);setPage('牌组')}})
                      : page === '牌组'
                        ? h(Deck, { v, act, ui, initialCard:featuredCard })
                        : h(
                            React.Fragment,
                            null,
                            h(StoryJournal,{v,act}),
                            ...v.trips.filter(t => t.stage !== 'done' || v.place === t.home).map(trip =>
                              h(Outing, {key:trip.person, trip, v, act, ui})),
                            ...v.invitations.map(scene => {
                              const invitation = h(Invitation, {key:scene.person,scene,act,ui,place:v.place,
                                portrait:[...v.party,...v.nearby].find(p=>p.id===scene.person)?.portrait})
                              return v.trips.some(t => t.person === scene.person)
                                ? h('details', {key:scene.person}, h('summary', null, '翻阅初次邀约 · ' + scene.label), invitation)
                                : invitation
                            }),
                            chapter && group('蒙德牌手之路', v.mondstadtChampion
                              ? h('div', null, h('strong', null, '序章完成 · 猫尾酒馆挑战获胜'),
                                h('p', null, '接一份冒险家协会的委托，可以解锁地点见闻或用巡查赢取新牌。'))
                              : h(React.Fragment, null,
                                h('p', null, v.lakePractice ? '第二站 · 在猫尾酒馆击败迪奥娜。' : '第一站 · 在星落湖和可莉打完教学局，每轮保底三枚同色骰。'),
                                atTable && !canDuel ? h('p',null,'需要对手在场。可在伙伴页更换扮演角色或找回同行者。') :
                                  button(atTable ? '和'+rivalName+'打一局' : nextLabel, () => act(atTable ? {type:'duel',id:rival,training:true} : {type:'travel',id:nextPlace}), atTable && !v.deckSize))),
                            h(Commission, { key:v.commission?.id, v, act }),
                            sparring && (!chapter || !atTable || sparring.id!==rival || v.mondstadtChampion) && button('和' + sparring.label + '打一局', () => act({type:'duel', id:sparring.id}), !v.deckSize),
                            h('details', {open: mapOpen, onToggle: (event) => setMapOpen(event.currentTarget.open)},
                              h('summary', null, '打开地图 · 传送与寻牌'), mapOpen && h(Atlas, { ui, view: v, act })),
                            disclosure('野外挑战与共鸣',
                            select('野战难度', v.difficulty, (id) => act({ type: 'difficulty', id }), [
                              ['easy', '轻松'],
                              ['normal', '普通'],
                              ['hard', '困难']
                            ]),
                            h(
                              'div',
                              { style: grid },
                              v.enemies > 0 && button('寻找敌人', () => act({ type: 'encounter' }), !v.deckSize),
                              v.statue && button('与' + v.statue + '元素共鸣', () => act({ type: 'resonate' }))
                            ))
                          )
                  ),
              !v.battle && h('p', {role:'status'}, v.log.at(-1)),
              disclosure('声音设置', audioSetting,
                ...[['music','牌桌音乐'],['effects','牌桌音效']].map(([key,label])=>h('label',{key,style:{display:'block'}},
                  label+' · '+volumes[key]+'%',
                  h('input',{type:'range',value:volumes[key],min:0,max:100,step:5,onChange:e=>changeVolume(key,e.target.value)}))),
                button('试听投骰',()=>{audio.unlock();audio.cue('roll')})),
              h(
                'details',
                null,
                h('summary', null, '旅行记录'),
                ...v.trips.filter(t => t.result).map(t => h('div', {key:t.person, className:'teyvat-keepsake'},
                  h('strong', null, t.label + ' · ' + t.item), h('p', null, t.result),
                  h('p', null, '当初留下的话：「' + t.answer + '」'))),
                v.fieldNotes?.length > 0 && h('dl',null,...v.fieldNotes.map(n=>h(React.Fragment,{key:n.location},
                  h('dt',null,n.location),h('dd',null,n.words)))),
                h('ol', null, ...v.log.slice(-4).map((s, i) => h('li', { key: i }, s)))
              )
            )
      )
    }
    return {
      name: 'dsh-card-silly-teyvat',
      inject: ['tavernUi'],
      apply(ctx) {
        const ui = ctx.tavernUi
        ui.registerComposerTool?.({
          id: 'journey',
          modes: ['play'],
          render: ({ sessionId }) =>
            button(
              '旅行与打牌',
              () =>
                ui.openOverlay({
                  gameId: sessionId,
                  render: ({ gameId, close }) =>
                    h(
                      'section',
                      {
                        'aria-label': '提瓦特漫游',
                        style: { margin: 'auto', width: 'min(100%, 720px)', maxHeight: '90dvh', overflowY: 'auto' }
                      },
                      button('返回聊天', close),
                      h(Panel, { key: gameId, gameId, ui })
                    )
                }),
              false,
              { title: '打开旅行与打牌' }
            )
        })
        ui.registerPanel({
          id: 'journey',
          title: '提瓦特漫游',
          stage: true,
          render: ({ gameId, visible }) => (visible === false ? null : h(Panel, { key: gameId, gameId, ui }))
        })
      }
    }
  }
})
