export default `
.fork-gal-status[data-page="plot-journal"] > .fork-gal-status-sheet {
  width:min(54rem,100%);height:auto;max-height:calc(100dvh - 3rem);
  border:1px solid #bb9c68;border-radius:1rem;background:#f8f1df;color:#233b3c;
  box-shadow:0 1.5rem 5rem #061b2a70;
}
.fork-gal-stage > .fork-gal-status[data-page="plot-journal"] > .fork-gal-status-sheet > .fork-gal-status-head {
  justify-content:flex-start;padding:1rem 3.5rem 1rem 1.45rem;
}
.fork-gal-status[data-page="plot-journal"] .fork-gal-status-head::after {border-top:1px solid #d9c6a1}
.fork-gal-status[data-page="plot-journal"] .fork-gal-status-title {color:#294649;text-shadow:none;letter-spacing:.13em}
.fork-gal-stage .fork-gal-status[data-page="plot-journal"] .fork-gal-status-close {color:#294649}
.fork-gal-status[data-page="plot-journal"] .fork-gal-status-plugin {flex:0 1 auto}

.teyvat-plot-journal {
  padding:clamp(.9rem,2.25vw,1.55rem);font:clamp(.95rem,.83rem + .33vw,1.1rem)/1.6 var(--gal-ui-font,system-ui,sans-serif)
}
.teyvat-plot-journal h2 {margin:.28rem 0 .6rem;color:#233b3c;font:600 clamp(1.45rem,1.1rem + 1vw,2rem)/1.28 var(--gal-ui-title-font,"Songti SC",serif)}
.teyvat-journal-current {display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);border:1px solid #d9c6a1;border-radius:.7rem;overflow:hidden;background:#fffaf0}
.teyvat-journal-scene {position:relative;display:grid;align-items:end;isolation:isolate;min-height:12rem;margin:0;background:#31575e}
.teyvat-journal-scene img {position:absolute;z-index:-2;inset:0;width:100%;height:100%;object-fit:cover}
.teyvat-journal-scene::before {content:"";position:absolute;z-index:-1;inset:36% 0 0;background:linear-gradient(transparent,#12292eeb)}
.teyvat-journal-scene figcaption {padding:.8rem 1rem;color:#fff3d2;font-family:var(--gal-ui-title-font,"Songti SC",serif);letter-spacing:.1em}
.teyvat-journal-current > div {padding:clamp(.85rem,2vw,1.4rem)}
.teyvat-journal-current small {color:#665437;line-height:1.4}
.teyvat-plot-journal p {margin:.35rem 0 .95rem}
.teyvat-plot-journal button {min-height:2.6em;padding:.45em 1em;border:1px solid #294649;border-radius:.35rem;background:#294649;color:#fff2d2;font:inherit;font-weight:600}
.teyvat-plot-journal button:not(:disabled),.teyvat-plot-journal summary {cursor:pointer}
.teyvat-plot-journal button:not(:disabled):hover {background:#365a5b}
.teyvat-plot-journal button:focus-visible,.teyvat-plot-journal summary:focus-visible {outline:2px solid #825726;outline-offset:3px}
.teyvat-plot-journal button:disabled {opacity:.6}
.teyvat-journal-input-hint {display:block;margin-top:.65rem;color:#565645}
.teyvat-plot-journal details {margin-top:1rem;border:1px solid #d9c6a1;border-radius:.6rem;background:#f4ead3}
.teyvat-plot-journal summary {padding:.7rem 1rem;color:#294649;font-weight:600}
.teyvat-plot-journal details ol {margin:0;padding:.1rem 1rem .65rem 2.2rem}
.teyvat-plot-journal li {padding:.35rem .2rem}
.teyvat-plot-journal li + li {border-top:1px solid #e3d4b4}
.teyvat-plot-journal li p {margin:.1rem 0 .3rem;color:#4d5041}

@media(max-width:38rem) {
  .fork-gal-status[data-page="plot-journal"] {place-items:center;padding:max(.65rem,env(safe-area-inset-top)) max(.65rem,env(safe-area-inset-right)) max(.65rem,env(safe-area-inset-bottom)) max(.65rem,env(safe-area-inset-left))}
  .fork-gal-status[data-page="plot-journal"] > .fork-gal-status-sheet {max-height:100%;border-radius:.8rem}
  .teyvat-journal-current {grid-template-columns:minmax(0,1fr)}
  .teyvat-journal-scene {min-height:0;aspect-ratio:2.6}
}
`
