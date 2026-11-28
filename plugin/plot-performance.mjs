const styles = `
  .teyvat-plot-scene{flex:1;min-width:0;position:relative;isolation:isolate;overflow:hidden}
  .teyvat-plot-scene::before,.teyvat-plot-scene::after{content:"";position:absolute;inset:0;opacity:0}
  .teyvat-plot-scene figure{position:absolute;inset:.65rem;display:grid;place-items:center;margin:0;
    animation:teyvat-plot-title 2150ms ease-in-out both}
  .teyvat-plot-scene img{display:block;width:100%;height:100%;min-height:0;object-fit:contain;
    filter:drop-shadow(0 12px 25px #0c132acc)}
  .teyvat-plot-scene.wind::before,.teyvat-plot-scene.storm::before{
    background:linear-gradient(165deg,transparent 25%,#bcf9ed56 42%,transparent 46%,#dcfcf46b 50%,transparent 55%);
    inset:-45%;animation:teyvat-plot-wind 850ms ease-out both
  }
  .teyvat-plot-scene.storm::after{background:linear-gradient(#172439af,transparent 90%);animation:teyvat-plot-fade 850ms ease-out both}
  .teyvat-plot-scene.stone::before{
    background:linear-gradient(transparent 53%,#ffd59496 65%,transparent 74%),
      repeating-linear-gradient(110deg,transparent 0 13%,#ffdeae36 13% 13.25%,transparent 13.25% 20%);
    animation:teyvat-plot-lift 850ms ease-out both
  }
  .teyvat-plot-scene.thunder::before{
    background:linear-gradient(115deg,transparent 45%,#ba9de986 49%,#e5d7fe6b 50%,transparent 53%);
    animation:teyvat-plot-wind 850ms ease-out both
  }
  .teyvat-plot-scene.dream::before{
    background:radial-gradient(ellipse at center,transparent 22%,#8fdbad87 55%,transparent 82%);
    animation:teyvat-plot-bloom 850ms ease-out both
  }
  .teyvat-plot-scene.tide::before{
    background:radial-gradient(ellipse at bottom,#75c8e8b8,transparent 70%);
    animation:teyvat-plot-lift 850ms ease-out both
  }
  .teyvat-plot-scene.embers::before{
    background:radial-gradient(ellipse at 25% 85%,#ffc97a75,transparent 35%),
      radial-gradient(ellipse at 75% 95%,#f7876372,transparent 42%);
    animation:teyvat-plot-lift 850ms ease-out both
  }
  .teyvat-plot-scene.moon::before{
    background:radial-gradient(ellipse at 58% 26%,#e0e6ff80,transparent 48%),
      radial-gradient(ellipse at bottom,#93a6ec65,transparent 64%);
    animation:teyvat-plot-bloom 1050ms ease-out both
  }
  .teyvat-plot-scene.frost::before{
    background:linear-gradient(167deg,transparent 32%,#c8dffa7a 48%,transparent 64%),linear-gradient(#203a59a0,transparent 70%);
    inset:-30%;animation:teyvat-plot-wind 1000ms ease-out both
  }
  .teyvat-plot-scene.curtain::before,.teyvat-plot-scene.curtain::after{width:24%;background:linear-gradient(90deg,#51283dbb,transparent);animation:teyvat-plot-curtain 850ms ease-out both}
  .teyvat-plot-scene.curtain::after{inset:0 0 0 auto;scale:-1 1}
  .teyvat-plot-chapter{
    position:absolute;z-index:1;inset:clamp(1rem,8vh,4rem) 0 auto;text-align:center;
    color:#fff4d9;text-shadow:0 1px 4px #151e29,0 2px 14px #151e29;
    font:clamp(.8rem,2.2vw,1.1rem)/1.3 Georgia,"Songti SC",serif;
    letter-spacing:.12em;animation:teyvat-plot-title 1250ms ease-out both
  }
  .teyvat-plot-chapter strong{display:block;font-size:1.35em;font-weight:600;margin-top:.15em}
  @keyframes teyvat-plot-fade{0%,100%{opacity:0}38%{opacity:.68}}
  @keyframes teyvat-plot-wind{from{opacity:0;transform:translateX(-19%)}38%{opacity:.75}to{opacity:0;transform:translateX(24%)}}
  @keyframes teyvat-plot-lift{from{opacity:0;transform:translateY(24%)}40%{opacity:.74}to{opacity:0;transform:translateY(-6%)}}
  @keyframes teyvat-plot-bloom{from{opacity:0;scale:.83}42%{opacity:.7}to{opacity:0;scale:1.12}}
  @keyframes teyvat-plot-curtain{from{opacity:0;translate:-18% 0}38%{opacity:.68;translate:0 0}to{opacity:0;translate:-30% 0}}
  @keyframes teyvat-plot-title{0%,100%{opacity:0}20%,72%{opacity:1}}
  @media(prefers-reduced-motion:reduce){.teyvat-plot-scene{display:none}}
`

export function plotPerformanceElement(h,cue,cg) {
  return h('div',{className:'teyvat-plot-scene '+(cue.effect || '')},
    h('style',null,styles),
    cg && h('figure',null,h('img',{src:cg.url,alt:cg.name})),
    cue.title && h('div',{className:'teyvat-plot-chapter'},
      h('span',null,cue.chapter),h('strong',null,cue.title)))
}
