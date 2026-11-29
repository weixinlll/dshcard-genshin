export default `
.teyvat-reader-actions,.teyvat-workspace:is([data-campaign-entry],[data-table-setup],.teyvat-reader-table){
  --teyvat-surface:var(--gal-skin-bg,#151e2a);
  --teyvat-ink:var(--gal-skin-fg,#fff4e1);
  --teyvat-muted:var(--gal-skin-muted,#d5dce4);
  --teyvat-accent:var(--gal-skin-accent,#efce92);
  --teyvat-on-accent:var(--gal-ui-accent-ink,#151e2a);
  --teyvat-edge:var(--gal-skin-border,#9f987a);
  --teyvat-radius:var(--gal-skin-radius,6px);
  --teyvat-title-font:var(--gal-ui-title-font,"Songti SC",SimSun,serif);
  --teyvat-ui-font:var(--gal-ui-font,system-ui,sans-serif)
}
.teyvat-reader-backdrop{position:absolute;inset:0;pointer-events:none}
.teyvat-reader-backdrop .teyvat-scene-backdrop{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;animation:none}
.teyvat-reader-cast{position:absolute;inset:8% 8% 0;display:flex;align-items:end;justify-content:center;overflow:hidden}
.teyvat-reader-cast img{position:relative;min-width:0;max-width:100%;object-fit:contain;object-position:center bottom;
  filter:brightness(.88) drop-shadow(0 8px 10px #10182755)}
.teyvat-reader-cast img[data-speaking]{filter:drop-shadow(0 8px 10px #10182755)}
.teyvat-reader-actions{--teyvat-action-bottom:var(--teyvat-dialogue-clearance,9rem);
  position:absolute;inset-inline:0;bottom:var(--teyvat-action-bottom);width:min(90%,36rem);
  margin-inline:auto;max-height:max(0px,calc(100% - var(--teyvat-action-bottom) - 4rem));overflow:auto;overscroll-behavior:contain;
  padding:4px;box-sizing:border-box;color:var(--teyvat-ink);font:var(--gal-ui-choice-size,1rem)/1.45 var(--teyvat-ui-font)}
.teyvat-reader-actions[hidden],.fork-gal-stage.is-ui-hidden .teyvat-reader-actions{display:none}
.teyvat-reader-actions button,.teyvat-scene-choices[data-campaign-stage] .teyvat-scene-actions button{
  min-block-size:2.75rem;font:inherit;padding:.45rem .85rem;color:var(--teyvat-ink);
  background:var(--teyvat-surface);border:1px solid var(--teyvat-edge);border-radius:var(--teyvat-radius);cursor:pointer}
:is(.teyvat-reader-actions,.teyvat-scene-choices[data-campaign-stage]) .teyvat-scene-actions > button{
  text-align:start;justify-self:stretch;width:100%;padding-inline:1rem}
:is(.teyvat-reader-actions,.teyvat-scene-choices[data-campaign-stage]) .teyvat-scene-actions button:not(:disabled):is([data-featured],:hover,:focus-visible),
.teyvat-reader-actions button[type=submit]{color:var(--teyvat-on-accent);background:var(--teyvat-accent);border-color:var(--teyvat-accent)}
.fork-gal-stage[data-fk-skin-choices] :is(.teyvat-reader-actions,.teyvat-scene-choices[data-campaign-stage]) .teyvat-scene-actions > button{
  --teyvat-option-art:var(--art-choice);--teyvat-option-ink:var(--art-choice-ink,var(--teyvat-ink));
  padding-inline:clamp(2.15rem,8%,3rem) 1.25rem;
  color:var(--teyvat-option-ink);background:transparent;border:1px solid transparent;
  border-image:var(--teyvat-option-art) var(--art-choice-st) var(--art-choice-sr) var(--art-choice-sb) var(--art-choice-sl) fill /
    calc(var(--art-choice-st) * .65px) calc(var(--art-choice-sr) * .65px) calc(var(--art-choice-sb) * .65px) calc(var(--art-choice-sl) * .65px) stretch}
.fork-gal-stage[data-fk-skin-choices] :is(.teyvat-reader-actions,.teyvat-scene-choices[data-campaign-stage]) .teyvat-scene-actions > button:not(:disabled):is([data-featured], :hover, :focus-visible){
  --teyvat-option-art:var(--art-choice-focus,var(--art-choice));
  --teyvat-option-ink:var(--art-choice-focus-ink,var(--teyvat-ink));
  color:var(--teyvat-option-ink);background:transparent;border-color:transparent}
.teyvat-reader-actions button:disabled{opacity:.5;cursor:default}
.teyvat-reader-actions button:focus-visible{outline:2px solid var(--teyvat-accent);outline-offset:2px}
.teyvat-reader-controls,.teyvat-reader-actions .teyvat-scene-actions{display:grid;gap:.35rem;border:0;margin:0;padding:0;min-width:0}
.teyvat-reader-actions .teyvat-stage-notice{
  padding:.65rem .8rem;border:1px solid var(--teyvat-edge);border-radius:var(--teyvat-radius);background:var(--teyvat-surface);margin:0}
.teyvat-reader-actions .teyvat-stage-back{justify-self:end}
.teyvat-route-notes{display:grid;gap:.35rem;padding:.5rem .65rem;max-block-size:min(30dvh,15rem);
  overflow:auto;overscroll-behavior:contain;
  background:var(--teyvat-surface);border:1px solid var(--teyvat-edge);border-radius:var(--teyvat-radius)}
.teyvat-reader-actions .teyvat-reader-inline{display:flex;flex-wrap:wrap;justify-content:flex-end}
.teyvat-reader-actions .teyvat-scene-actions.teyvat-reader-inline > button{width:auto;max-inline-size:100%}
.teyvat-chapter-preview{display:grid;gap:.55rem;padding:.65rem .8rem;
  background:var(--teyvat-surface);border:1px solid var(--teyvat-edge);border-radius:var(--teyvat-radius)}
.teyvat-chapter-nav{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:.6rem;text-align:center}
.teyvat-chapter-nav button{font-size:1.4em;min-width:2.75rem;padding:0}
.teyvat-chapter-nav small{color:var(--teyvat-muted);font-size:.8em}
.teyvat-chapter-nav h2{margin:.1rem 0;font:600 clamp(1.05rem,2.4vw,1.45rem)/1.3 var(--teyvat-title-font)}
.teyvat-chapter-footer{display:flex;gap:.4rem;flex-wrap:wrap}
.teyvat-chapter-footer{justify-content:space-between;border-top:1px solid var(--teyvat-edge);padding-top:.5rem}
.teyvat-chapter-preview button:not(:disabled):is([aria-pressed=true],[data-start],:hover){
  color:var(--teyvat-on-accent);background:var(--teyvat-accent);border-color:var(--teyvat-accent)}
.teyvat-reader-compose{display:grid;grid-template-columns:minmax(0,1fr) auto;margin-top:.15rem;
  gap:3px;border:1px solid var(--teyvat-edge);border-radius:var(--teyvat-radius);background:var(--teyvat-surface);padding:3px}
.teyvat-reader-compose[data-routes]{grid-template-columns:minmax(0,1fr) auto auto}
.teyvat-reader-actions .teyvat-input-routes{min-inline-size:44px;min-block-size:44px;padding:0;
  border-color:transparent;color:var(--teyvat-accent);font-size:1.35em;line-height:1}
.teyvat-reader-actions .teyvat-input-routes:is(:hover,[aria-expanded=true]){background:var(--teyvat-edge);color:var(--teyvat-surface)}
.teyvat-reader-compose input{
  min-width:0;min-height:2.75rem;box-sizing:border-box;padding:.45rem .85rem;
  color:var(--teyvat-ink);background:transparent;border:0;
  border-radius:var(--teyvat-radius);font:inherit}
.teyvat-reader-compose input::placeholder{color:var(--teyvat-muted)}
.teyvat-reader-compose input:focus-visible{outline:2px solid var(--teyvat-accent);outline-offset:-2px}
.teyvat-reader-compose .teyvat-stage-notice{grid-column:1/-1}
.fork-gal-stage[data-stage-reader]:has(.teyvat-reader-table:not([hidden])) > .fork-gal-reader-scene{z-index:4!important}
.fork-gal-stage[data-stage-reader]:has(.teyvat-reader-table:not([hidden])) > .fork-gal-box{visibility:hidden;pointer-events:none}
.teyvat-workspace.teyvat-reader-table{position:absolute;inset:0;width:auto;min-height:0;
  padding:calc(var(--fk-area-t, 0px) + 3.75rem) max(.9rem,env(safe-area-inset-right))
    max(.9rem,env(safe-area-inset-bottom)) max(.9rem,env(safe-area-inset-left));
  color:var(--teyvat-ink);background:var(--teyvat-surface)!important;
  border-radius:0!important;font-family:var(--teyvat-ui-font)}
.teyvat-reader-table .teyvat-workspace-head h2{font:600 clamp(1.1rem,2.3vw,1.8rem)/1.25 var(--teyvat-title-font)}
.teyvat-reader-table .teyvat-workspace-head button{
  margin-inline-start:auto;min-height:2.25rem;padding:.3rem .75rem;font:inherit;color:var(--teyvat-ink);
  background:var(--teyvat-surface);border:1px solid var(--teyvat-edge);border-radius:var(--teyvat-radius)}
.teyvat-reader-table .teyvat-workspace-head button:not(:disabled):is(:hover,:focus-visible){
  color:var(--teyvat-on-accent);background:var(--teyvat-accent)}
.teyvat-reader-table[hidden]{display:none}
.teyvat-reader-table>fieldset{border:0;margin-block:0;padding:0;min-width:0}
.teyvat-reader-table .teyvat-table-feedback{margin-block:.4rem 0;text-align:center}
@media(max-width:640px){
  .teyvat-workspace.teyvat-reader-table{padding-block-start:calc(var(--fk-area-t, 0px) + 5.5rem)}
}
.fork-gal-status[data-plugin-panel][data-size=full]:has(.teyvat-workspace) {background:#151d28}
.fork-gal-status[data-plugin-panel]:has(.teyvat-workspace) .fork-gal-status-head {padding-block:6px;color:#f8e9ca}
.fork-gal-status[data-plugin-panel]:has(.teyvat-workspace) .fork-gal-status-title {font-size:15px}
.fork-gal-status[data-plugin-panel]:has(.teyvat-workspace) .fork-gal-status-close {color:#f8e9ca}
.fork-gal-status[data-plugin-panel]:has(.teyvat-workspace[data-native]) .fork-gal-status-head {display:none}
.fork-gal-status[data-plugin-panel]:has(.teyvat-stage-launch) {background:transparent}
.fork-gal-status[data-plugin-panel]:has(.teyvat-stage-launch) > .fork-gal-status-sheet {background:transparent}
.teyvat-stage-launch {display:grid;min-height:100%;place-items:center;padding:1rem;box-sizing:border-box}
.teyvat-stage-launch p {max-width:28rem;margin:0;padding:.6rem 1rem;border:1px solid #d6b67d99;border-radius:6px;background:#142330e8;color:#fff1d1}
.teyvat-workspace {
  --gold:#dfbd80;--ink:#fbefd9;--muted:#d7c8ac;--edge:#dabc8055;--base:#16252e;
  box-sizing:border-box;width:100%;max-height:100dvh;min-height:100%;overflow:auto;overscroll-behavior:contain;
  padding:clamp(12px,2.6vw,32px);border-radius:0!important;
  background:radial-gradient(ellipse at 20% 4%,#38434d,#1b2836 55%,#151e2a)!important;
  font:15px/1.5 system-ui,"Microsoft YaHei",sans-serif
}
.teyvat-workspace > fieldset {max-width:1400px;margin-inline:auto!important}
.teyvat-workspace [hidden] {display:none!important}
.teyvat-workspace :is(h2,h3,h4,p) {margin:0 0 .45rem}
.teyvat-workspace :is(h2,h3) {font-family:"Noto Serif SC","Songti SC",SimSun,serif}
.teyvat-workspace button {font:inherit;cursor:pointer}
.teyvat-workspace button:disabled {cursor:default}
.teyvat-workspace button:focus-visible,.teyvat-workspace select:focus-visible {outline:2px solid #ffda8b;outline-offset:2px}
.teyvat-workspace :is(select,input:not([type=range],[type=checkbox])) {
  box-sizing:border-box;min-height:38px;max-width:100%;padding:5px 8px;background:#14232d;color:var(--ink);border:1px solid var(--edge);border-radius:5px;font:inherit
}
.teyvat-workspace-head {display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding-block-end:10px}
.fork-gal-status[data-size=full] .teyvat-workspace[data-host-close] .teyvat-workspace-head {padding-inline-end:3.25rem}
.teyvat-workspace-head h2 {font-size:clamp(25px,3.2vw,42px);margin:0;line-height:1.2}
.teyvat-workspace-head small,.teyvat-lobby small {color:#ead4ad}
.teyvat-workspace .teyvat-round {margin:0 0 0 auto;color:var(--muted)}
.teyvat-workspace-close {margin-inline-start:auto}
.teyvat-workspace[data-journal] {
  --ink:#293349;--muted:#56617b;--gold:#8a623c;--edge:#a6b0c5;
  background:radial-gradient(ellipse at 15% 0,#e9effb,#d5ddee 58%,#c4cfe5)!important;color:var(--ink);color-scheme:light
}
.teyvat-workspace[data-journal] .teyvat-workspace-head small {color:#4f5f7e}
.fork-gal-status[data-plugin-panel]:has(.teyvat-workspace[data-journal]) .fork-gal-status-close {
  color:#fff4dd;background:#334b72;border:1px solid #ad9467;border-radius:50%;text-shadow:none
}
.teyvat-journal {max-width:1140px;margin:1rem auto 2rem}
.teyvat-journal > nav {display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:.95rem}
.teyvat-workspace .teyvat-journal > nav button {border-radius:7px;border-color:#a3aec6;background:#f7f4ef;color:#354661;padding-inline:1rem}
.teyvat-workspace .teyvat-journal > nav button[aria-pressed=true] {background:#38527d;color:#fff8ec;border-color:#38527d;outline-offset:2px}
.teyvat-workspace[data-journal] button:focus-visible,.teyvat-workspace[data-journal] summary:focus-visible {outline:2px solid #3f5986;outline-offset:2px}
.teyvat-journal-spread {display:grid;grid-template-columns:minmax(178px,220px) minmax(0,1fr);border:1px solid #a2aec8;border-radius:10px;overflow:hidden;background:#f6f0e4;box-shadow:0 10px 26px #3046751c}
.teyvat-journal-spread aside {padding:clamp(.9rem,2vw,1.5rem);background:#e1e7f4;color:#384a6a}
.teyvat-journal-spread aside h3 {font-size:1.25rem;margin-bottom:1rem}
.teyvat-journal-spread aside ol {list-style:none;margin:0;padding:0}
.teyvat-journal-spread aside li {display:flex;align-items:center;gap:.4rem;padding:.58rem .55rem;border-block-end:1px solid #889bbb38}
.teyvat-journal-spread aside li[data-status=active] {background:#f9f6ef;border-inline-start:3px solid #546d98;color:#2d4163;font-weight:650}
.teyvat-journal-spread aside li[data-status=locked] {color:#626f88}
.teyvat-journal-spread aside small {margin-inline-start:auto;white-space:nowrap;font-size:.72rem}
.teyvat-journal-paper {padding:clamp(1rem,3vw,2.2rem);background:#f9f4ea;color:#30384a;min-width:0;overflow-wrap:anywhere}
.teyvat-journal-cover {display:block;width:100%;height:clamp(140px,25dvh,222px);object-fit:cover;border-radius:6px;margin-bottom:1.15rem;background:#c0cce1}
.teyvat-journal-paper h3 {font-size:clamp(1.6rem,3vw,2.55rem);line-height:1.17;margin:.3rem 0 .8rem}
.teyvat-journal-paper small,.teyvat-story-card small {color:#596581}
.teyvat-journal-paper p {max-width:52ch;line-height:1.7}
.teyvat-journal-paper .teyvat-journal-objective {border-block-start:1px solid #aeb6c8;margin-block:.8rem;padding-block-start:.7rem;font-weight:650}
.teyvat-workspace .teyvat-journal-continue {background:#38527d;color:#fff8ec;border:1px solid #38527d;padding-inline:.95rem;border-radius:6px;min-height:44px}
.teyvat-workspace .teyvat-journal-continue:hover {background:#496791}
.teyvat-journal-paper details {margin-top:.8rem}
.teyvat-journal-paper li,.teyvat-journal-entries li {margin-block:.4rem}
.teyvat-journal-entries {padding:clamp(.9rem,2.5vw,2rem);background:#f7f1e7;color:#353e53;border:1px solid #a9b3cb;border-radius:9px}
.teyvat-journal-entries .teyvat-keepsake {margin-block:.8rem;padding-block:.5rem}
.teyvat-journal-entries .teyvat-keepsake button {margin-inline-start:.65rem}
.teyvat-rival-toolbar {display:flex;align-items:center;gap:.55rem;flex-wrap:wrap;margin-bottom:1.1rem}
.teyvat-workspace[data-journal] .teyvat-rival-toolbar :is(input,select) {min-height:42px;background:#f8f5ef;color:#30456a;border-color:#a5b1ca;border-radius:6px}
.teyvat-rival-toolbar input {flex:0 1 22rem;min-width:0}
.teyvat-rival-toolbar select {flex:0 0 auto;max-inline-size:100%}
.teyvat-rival-gallery {display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,112px),1fr));gap:clamp(.58rem,1.25vw,1rem)}
.teyvat-workspace .teyvat-rival-cover {display:grid;grid-template-rows:minmax(0,1fr) auto;aspect-ratio:7/12;min-height:0;padding:4px;position:relative;isolation:isolate;overflow:hidden;
  border:1px solid #ad986f;border-radius:9px;background:linear-gradient(155deg,#f2e7cf,#a7b9da);color:#344363;box-shadow:0 5px 12px #233e6c29;text-align:center}
.teyvat-workspace .teyvat-rival-cover:hover {border-color:#77613a;box-shadow:0 6px 19px #35486843}
.teyvat-workspace .teyvat-rival-cover:focus-visible {outline:3px solid #38527d;outline-offset:2px}
.teyvat-rival-cover img {display:block;width:100%;height:100%;object-fit:contain;border-radius:5px;background:#c3cfe6}
.teyvat-rival-cover:not(:has(img))::before {content:'';width:39%;aspect-ratio:1;justify-self:center;align-self:center;rotate:45deg;border:3px double #9c8156;background:#f9edcd}
.teyvat-rival-cover span {padding:.3rem .1rem .1rem;color:#2e4164;font-family:"Noto Serif SC","Songti SC",SimSun,serif;font-weight:650;line-height:1.2}
.teyvat-workspace .teyvat-rival-back {margin-bottom:.8rem;border-radius:6px;background:#f6f0e3;color:#365079;border-color:#a0aecb}
.teyvat-rival-detail {display:grid;max-width:870px;gap:1.2rem;padding:clamp(1rem,3vw,2rem);border:1px solid #a2aec8;border-radius:10px;background:#f9f4e9;color:#303d58;box-shadow:0 8px 25px #30467523}
.teyvat-rival-detail:has(> img) {grid-template-columns:minmax(85px,28%) minmax(0,1fr)}
.teyvat-rival-detail > img {width:100%;align-self:start;aspect-ratio:7/11;object-fit:contain;border-radius:7px;border:1px solid #b5a178;background:#dfdfec}
.teyvat-rival-detail h3 {font-size:clamp(1.5rem,3vw,2.75rem);margin:.2rem 0 .75rem}
.teyvat-rival-detail h4 {font-size:1.2rem;margin:.6rem 0}
.teyvat-rival-detail small {color:#566686}
.teyvat-rival-detail > div {min-width:0;overflow-wrap:anywhere}
.teyvat-rival-detail footer {display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.7rem}
.teyvat-rival-routes {padding:0;list-style:none}
.teyvat-rival-routes li {border-block-start:1px solid #b2bdd4}
@media(max-width:460px) {
  .teyvat-journal > nav {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.3rem}
  .teyvat-workspace .teyvat-journal > nav button {min-height:44px;padding-inline:.2rem;font-size:.84rem}
  .teyvat-rival-toolbar input {flex:1 1 9rem}
  .teyvat-rival-gallery {grid-template-columns:repeat(3,minmax(0,1fr))}
  .teyvat-rival-detail:has(> img) {grid-template-columns:minmax(0,1fr)}
  .teyvat-rival-detail > img {width:min(40%,125px);justify-self:center}
}
.teyvat-opening-hand {display:grid;grid-template-columns:repeat(auto-fit,minmax(66px,1fr));gap:.35rem;margin-bottom:.6rem;max-height:8rem;overflow:auto}
.teyvat-workspace .teyvat-opening-hand button {display:grid;justify-items:center;align-content:start;gap:.2rem;padding:.25rem;min-width:0;border-radius:4px}
.teyvat-opening-hand img {width:36px;aspect-ratio:5/7;object-fit:cover;border-radius:2px}
.teyvat-opening-hand strong {font-size:.76rem;overflow-wrap:anywhere}
@media(max-width:600px) {
  .teyvat-journal-spread {grid-template-columns:minmax(0,1fr)}
  .teyvat-journal-paper {grid-row:1}
  .teyvat-journal-spread aside {border-block-start:1px solid #a2aec8}
}
.teyvat-lobby-card,.teyvat-lobby-settings {
  border:1px solid var(--edge);border-radius:9px;padding:clamp(14px,2.7vw,28px);background:#172430b5
}
.teyvat-lobby-card h3 {font-size:clamp(24px,3vw,38px)}
.teyvat-lobby {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:16px}
.teyvat-workspace .teyvat-narrative-link {margin-top:8px;border-radius:4px;background:#273b63;color:#f2e3be}
.teyvat-lobby-settings {display:grid;align-content:start;gap:7px}
.teyvat-lobby-settings label + small {margin-bottom:9px}
.teyvat-lobby-actions {display:flex;flex-wrap:wrap;gap:6px;padding-top:13px;margin-top:13px;border-top:1px solid var(--edge)}
.teyvat-scene-choices {max-inline-size:46rem;margin-inline:auto;display:grid;gap:.9rem;
  background:#f6f0e4;color:#293752;border:1px solid #c8af7a}
.teyvat-scene-backdrop {inline-size:100%;aspect-ratio:16/7;object-fit:cover;border-radius:5px}
@media(prefers-reduced-motion:no-preference) {
  .teyvat-scene-backdrop {animation:teyvat-backdrop-in .42s ease-out}
  @keyframes teyvat-backdrop-in {from{opacity:0}to{opacity:1}}
}
.teyvat-scene-choices header {display:flex;align-items:center;gap:.9rem;border-block-end:1px solid #d6c7a8;padding-block-end:.85rem}
.teyvat-scene-choices header img {inline-size:clamp(52px,10vw,82px);aspect-ratio:7/10;object-fit:contain;
  border:1px solid #b39a6c;border-radius:5px;background:#dbe1ed}
.teyvat-scene-choices header small {color:#51607b}
.teyvat-scene-choices h3 {font-size:clamp(1.25rem,1rem + 1dvw,2rem);color:#293752;margin:.2rem 0 0}
.teyvat-scene-choices p {margin:0;max-inline-size:58ch;line-height:1.75}
.teyvat-scene-lines{display:grid;gap:.55rem}
.teyvat-workspace[data-campaign-entry]{background:var(--teyvat-surface)!important;color:var(--teyvat-ink);font-family:var(--teyvat-ui-font)}
.teyvat-workspace[data-campaign-entry] .teyvat-workspace-head{justify-content:end;padding:0}
.teyvat-workspace[data-campaign-entry] .teyvat-workspace-head > div{display:none}
.teyvat-scene-choices[data-campaign-stage]{position:relative;isolation:isolate;max-inline-size:52rem;
  background:var(--teyvat-surface);color:var(--teyvat-ink);border-color:var(--teyvat-edge);border-radius:var(--teyvat-radius)}
.teyvat-scene-choices[data-campaign-stage]:has(> .teyvat-scene-backdrop:not([hidden])){padding-block-start:clamp(7rem,24vh,15rem)}
.teyvat-scene-choices[data-campaign-stage] > .teyvat-scene-backdrop{position:absolute;inset:0;z-index:-1;
  block-size:min(100%,26rem);object-position:center top;mask-image:linear-gradient(#000 12%,transparent 92%)}
.teyvat-scene-choices[data-campaign-stage] header{border-color:color-mix(in srgb,var(--teyvat-edge),transparent 48%)}
.teyvat-scene-choices[data-campaign-stage] h3{color:var(--teyvat-ink);font-family:var(--teyvat-title-font)}
.teyvat-scene-choices[data-campaign-stage] small{color:var(--teyvat-accent)}
.teyvat-scene-choices[data-campaign-stage] .teyvat-scene-actions{justify-items:stretch}
.teyvat-scene-choices [role=group] {display:grid;justify-items:start;gap:8px}
.teyvat-workspace .teyvat-scene-choices button {border-radius:5px;min-block-size:44px;justify-self:start}
.teyvat-workspace .teyvat-scene-choices [role=group] button:hover {background:#f4dfac;color:#293752}
@media(max-width:460px) {
  .teyvat-scene-choices [role=group] {justify-items:stretch}
  .teyvat-workspace .teyvat-scene-choices [role=group] button {justify-self:stretch;text-align:start}
}
.teyvat-companion-toolbar {display:flex;flex-wrap:wrap;align-items:start;gap:8px;padding:8px 0 15px}
.teyvat-companion-toolbar > strong {align-self:center;margin-inline-end:auto}
.teyvat-companion-toolbar details[open] {flex:1 1 16rem}
.teyvat-companion-toolbar summary {padding:.65rem;color:#efd9ad}
.teyvat-companion-gallery {display:grid;grid-template-columns:minmax(124px,.45fr) minmax(0,2fr);gap:clamp(10px,3dvw,30px)}
.teyvat-companion-roster {display:flex;flex-direction:column;gap:7px;min-width:0}
.teyvat-workspace .teyvat-companion-roster button {display:flex;align-items:center;gap:8px;padding:4px 8px;border-radius:6px;
  color:#f4e6ca;background:#1b2b3a;border-color:#bba17a65;text-align:start}
.teyvat-workspace .teyvat-companion-roster button[aria-pressed=true] {background:#4a4337;border-color:#edca94;outline:0}
.teyvat-companion-roster img {width:30px;aspect-ratio:7/9;object-fit:cover;border-radius:4px}
.teyvat-companion-portrait {display:grid;grid-template-columns:minmax(80px,.6fr) minmax(0,1fr);align-items:center;gap:clamp(9px,3dvw,35px);
  padding:clamp(12px,3dvw,30px);border:1px solid #daba8380;border-radius:10px;
  background:radial-gradient(ellipse at 18% 50%,#596e95,#3d5177 55%,#273555)}
.teyvat-companion-portrait > img {width:100%;max-height:440px;object-fit:contain;filter:drop-shadow(0 5px 13px #121a25)}
.teyvat-companion-portrait h3 {font-size:clamp(1.6rem,1.2rem + 3dvw,3.5rem)}
.teyvat-companion-portrait small {color:#efd9ad}
.teyvat-companion-lead {max-width:45ch;color:#e4d9c5}
.teyvat-companion-actions {display:flex;align-items:center;flex-wrap:wrap;gap:.35rem;margin-top:.5rem}
.teyvat-companion-actions button {border-radius:5px}
.teyvat-deck {display:grid;grid-template-columns:minmax(0,1fr) minmax(200px,300px);align-items:start;gap:18px}
.teyvat-deck-tools {display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:12px}
.teyvat-deck-tools h3 {margin:0 auto 0 0}
.teyvat-deck .teyvat-collection {grid-template-columns:repeat(auto-fill,minmax(min(6rem,100%),1fr))}
.teyvat-deck .teyvat-card-detail {display:grid;gap:7px;margin:0;padding:clamp(12px,2vw,22px);background:#f4ecdc;color:#273754;
  border:1px solid #c7ad7d;border-radius:8px;position:sticky;top:0}
.teyvat-card-detail small {color:#475979}
.teyvat-card-display {width:min(100%,145px);aspect-ratio:7/11;justify-self:center;border:1px solid #94794e;border-radius:8px;overflow:hidden;
  box-shadow:0 4px 14px #51493938}
.teyvat-card-display :is(img,.teyvat-card-emblem) {display:block;width:100%;height:100%;object-fit:cover}
.teyvat-deck .teyvat-collection button {background:#e8e0d0;border-color:#aa936e}
.teyvat-deck .teyvat-collection button[data-owned=false] {background:#cdd7e7}
.teyvat-deck .teyvat-collection button[aria-pressed=true] {outline:2px solid #d0af73;outline-offset:2px}
.teyvat-foil {position:relative;--foil-light:#e6c98e;--foil-dark:#435580}
.teyvat-foil[data-foil=anemo],.teyvat-card-emblem[data-foil=anemo] {--foil-light:#9eead8;--foil-dark:#315c71}
.teyvat-foil[data-foil=geo],.teyvat-card-emblem[data-foil=geo] {--foil-light:#ffd48c;--foil-dark:#66513b}
.teyvat-foil[data-foil=electro],.teyvat-card-emblem[data-foil=electro] {--foil-light:#dcc5ff;--foil-dark:#503f78}
.teyvat-foil[data-foil=hydro],.teyvat-card-emblem[data-foil=hydro] {--foil-light:#9dd9ff;--foil-dark:#2d5b8c}
.teyvat-foil[data-foil=cryo],.teyvat-card-emblem[data-foil=cryo] {--foil-light:#c9f2ff;--foil-dark:#476287}
.teyvat-foil[data-foil=pyro],.teyvat-card-emblem[data-foil=pyro] {--foil-light:#ffd2aa;--foil-dark:#7b4146}
.teyvat-foil[data-foil=dendro],.teyvat-card-emblem[data-foil=dendro] {--foil-light:#e1edab;--foil-dark:#46624c}
.teyvat-foil::after {content:'';position:absolute;pointer-events:none;inset:1px;border-radius:inherit;
  border:1px solid #fff0c25c;background:linear-gradient(124deg,#fff9de44,transparent 20% 64%,#a8c2fa24);
  opacity:.66}
.teyvat-foil:is(:hover,:focus-visible,[aria-pressed=true],[data-active=true])::after {
  border-color:var(--foil-light);background:linear-gradient(128deg,#fff7da55,transparent 25% 73%,#aec6f444);opacity:1
}
.teyvat-workspace .teyvat-card-emblem {position:relative;display:block;width:100%;aspect-ratio:7/10;overflow:hidden;border-radius:4px;
  color:var(--foil-light,#ead0a0);background:radial-gradient(ellipse at 35% 25%,#fff6dd20,transparent 60%),
    repeating-linear-gradient(115deg,transparent 0 8px,#fff7df09 8px 9px),var(--foil-dark,#415275)}
.teyvat-card-emblem::before,.teyvat-card-emblem::after {content:'';position:absolute;inset:50% auto auto 50%;translate:-50% -50%;
  width:55%;aspect-ratio:1;border:1px solid currentColor;rotate:45deg}
.teyvat-card-emblem::after {width:36%;background:linear-gradient(145deg,#fff6dc,currentColor 48%,#fcf0c34d);border:0;
  clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)}
.teyvat-card-emblem[data-foil=anemo]::after {clip-path:polygon(2% 18%,90% 0,66% 42%,97% 52%,14% 100%,37% 54%)}
.teyvat-card-emblem[data-foil=geo]::after {clip-path:polygon(12% 12%,88% 12%,88% 88%,12% 88%)}
.teyvat-card-emblem[data-foil=electro]::after {clip-path:polygon(54% 0,100% 4%,63% 42%,89% 39%,14% 100%,36% 56%,5% 59%)}
.teyvat-card-emblem[data-foil=hydro]::after {rotate:0deg;border-radius:60% 40% 52% 48%;clip-path:polygon(50% 0,99% 65%,85% 91%,50% 100%,15% 91%,1% 65%)}
.teyvat-card-emblem[data-foil=cryo]::after {clip-path:polygon(50% 0,65% 29%,100% 28%,80% 54%,99% 82%,66% 78%,50% 100%,35% 78%,1% 82%,20% 54%,0 28%,35% 29%)}
.teyvat-card-emblem[data-foil=pyro]::after {clip-path:polygon(45% 0,68% 19%,60% 42%,83% 31%,100% 59%,80% 92%,42% 100%,10% 78%,3% 46%,27% 59%)}
.teyvat-latest {padding:6px 10px;color:var(--muted)}
.teyvat-voice {color:var(--muted)}
.teyvat-latest {margin-block:14px!important;border-inline-start:2px solid #deb37070;background:#15242c64}
[data-battle] .teyvat-workspace-head h2 {font-size:clamp(1.25rem,1rem + 1.4dvw,2rem)}
.teyvat-battle-tools {display:flex;align-items:center;flex-wrap:wrap;gap:8px 14px;margin-inline-start:auto}
.teyvat-workspace .teyvat-battle-catalogue {min-height:38px;padding-inline:13px;border-radius:6px;color:#f5e3bc;background:#263d55;border-color:#baa478}
.teyvat-table-layout {min-width:0;container-type:inline-size}
.teyvat-table-status {
  display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.3rem .85rem;
  margin-block-end:.55rem;padding:.45rem .85rem;border:1px solid #bda576;border-radius:.45rem;
  background:#263a50;color:#f5e7c9;font-size:.86rem;font-variant-numeric:tabular-nums
}
.teyvat-table-status strong {color:#ffe1a2;font-size:1rem}
.teyvat-workspace .teyvat-match {
  --card-width:clamp(64px,12dvh,118px);
  position:relative;display:grid;isolation:isolate;box-sizing:border-box;
  grid-template-columns:minmax(100px,.65fr) minmax(0,2fr) minmax(105px,.65fr);
  grid-template-rows:minmax(0,1fr) minmax(24px,auto) minmax(0,1fr) auto;
  grid-template-areas:"deck field dice" "deck field dice" "deck field dice" "hand hand actions";
  align-items:center;justify-content:stretch;gap:5px 16px;margin:0;min-height:min(79dvh,840px);padding:clamp(14px,2dvw,30px);
  border:5px solid #715337;border-radius:14px;color:#fff2cf;
  background:
    radial-gradient(ellipse at 50% 24%,#ce886228,transparent 34%),
    radial-gradient(ellipse at 50% 73%,#79c9de1e,transparent 37%),
    repeating-linear-gradient(45deg,#f1d9a00a 0 1px,transparent 1px 18px),
    repeating-linear-gradient(-45deg,#f1d9a00a 0 1px,transparent 1px 18px),
    radial-gradient(ellipse at 50% 46%,#3e5775,#22364f 59%,#141e37);
  box-shadow:0 0 0 1px #ebd3a2,inset 0 0 0 1px #d7b276,inset 0 0 0 5px #2b2530,0 14px 30px #0a101d8c;
}
.teyvat-match:before {content:'';pointer-events:none;position:absolute;inset:10px;z-index:-1;border:1px solid #dcb88590;border-radius:6px;
  background:
    linear-gradient(135deg,#ebc88f 0 10%,transparent 10% 18%,#b38e60 18% 20%,transparent 20%) left top/40px 40px no-repeat,
    linear-gradient(225deg,#ebc88f 0 10%,transparent 10% 18%,#b38e60 18% 20%,transparent 20%) right top/40px 40px no-repeat,
    linear-gradient(45deg,#ebc88f 0 10%,transparent 10% 18%,#b38e60 18% 20%,transparent 20%) left bottom/40px 40px no-repeat,
    linear-gradient(315deg,#ebc88f 0 10%,transparent 10% 18%,#b38e60 18% 20%,transparent 20%) right bottom/40px 40px no-repeat;
  box-shadow:inset 0 0 0 3px #dec29b16}
.teyvat-field {grid-area:field;min-width:0;display:grid;align-self:stretch;grid-template-rows:1fr auto 1fr;gap:9px;padding:7px 0 10px}
.teyvat-table-row {display:grid;align-content:center;min-width:0;
  background:radial-gradient(ellipse 43% 44% at 50% 70%,var(--field-glow),transparent)}
.teyvat-table-row[data-side=enemy] {--field-glow:#efae783b}
.teyvat-table-row[data-side=party] {--field-glow:#72cfdf38}
.teyvat-fighters {display:flex;align-items:center;justify-content:center;gap:clamp(6px,1.4dvw,21px);min-width:0}
.teyvat-workspace .teyvat-on-field {
  position:relative;box-sizing:border-box;display:block;flex:0 1 var(--card-width);min-width:0;
  aspect-ratio:7/11;border-radius:8px;border:1px solid #c7b78b;
  background:linear-gradient(155deg,var(--element),#243448);box-shadow:0 5px 12px #0b162fbf;
  color:#fff5dc;text-align:center
}
.teyvat-workspace .teyvat-on-field[data-active=true] {outline:2px double #f6d394;outline-offset:3px;box-shadow:0 0 19px #edc98572}
.teyvat-workspace .teyvat-on-field[data-defeated=true] {opacity:.46;filter:grayscale(.75)}
.teyvat-workspace .teyvat-on-field:is([data-aim],[data-casting]) {outline:2px solid #fff1bf;outline-offset:4px;box-shadow:0 0 19px #ffbc8490}
.teyvat-workspace .teyvat-on-field img {display:block;width:100%;height:100%;max-width:none;object-fit:cover;border-radius:inherit}
.teyvat-fighter-name,.teyvat-fighter-effect {position:absolute;inset:auto 0 0;padding:4px 2px 3px;border-radius:0 0 7px 7px;
  background:linear-gradient(transparent,#172439ed 28%);color:#fff3d6;font:600 .91em/1.3 "Songti SC",SimSun,serif;text-shadow:0 1px 3px #0c1825}
.teyvat-fighter-effect {inset:auto 0 1.6rem;color:#fbe8a3;font-size:.78em}
.teyvat-workspace .teyvat-life {
  position:absolute;display:grid;place-items:center;top:-9px;left:-9px;z-index:1;min-width:30px;height:32px;padding:0 4px;
  border:2px solid #a7875a;border-radius:50%;background:linear-gradient(#fff4d1,#d9c59e);
  color:#342a33;font:700 1.1rem/1 Georgia,serif;box-shadow:0 2px 5px #131d2f
}
.teyvat-energy {position:absolute;display:flex;flex-direction:column;gap:4px;top:12%;right:-5px}
.teyvat-energy i {width:8px;height:8px;rotate:45deg;background:#1e273a;border:1px solid #dbbc7e}
.teyvat-energy [data-filled=true] {background:#ffe3a2;box-shadow:0 0 7px #ffe1ab}
.teyvat-clash {position:relative;display:grid;justify-items:center;gap:4px;min-width:0;padding-block:5px;text-align:center}
.teyvat-clash::before {position:absolute;inset:50% 0 auto;content:'';border-top:1px solid transparent;
  border-image:linear-gradient(90deg,transparent,#d3b785 32%,#fce0a8 50%,#d3b785 68%,transparent) 1;z-index:-1}
.teyvat-intent,.teyvat-beat {display:flex;align-items:baseline;justify-content:center;flex-wrap:wrap;gap:1px 8px;
  padding:4px 12px;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere;border:1px solid #e5c58d80;
  background:#19293ff5;color:#fff1d6;border-radius:6px;font-size:.88em}
.teyvat-intent small,.teyvat-beat small {color:#f1cd90}
.teyvat-beat[data-side=enemy] {background:#50323cf5;border-color:#cf8c80}
.teyvat-beat[data-side=party] {background:#284265f5;border-color:#90b6dc}
.teyvat-workspace .teyvat-match .impact {position:absolute;top:24%;z-index:4;white-space:nowrap;pointer-events:none;font-family:Georgia,serif;font-weight:bold;
  left:50%;translate:-50%;padding:3px 9px;background:#192339e6;border:1px solid #d9c59275;
  border-radius:6px;color:#ffe5b2;font-size:clamp(1.15rem,1rem + 1.2dvw,2rem);font-variant-numeric:tabular-nums}
.teyvat-match .impact[data-kind=heal] {color:#bde9a1}
.teyvat-match .impact[data-kind=shield] {color:#acedef}
.teyvat-tray {grid-area:dice;justify-self:end;display:grid;place-items:center;gap:5px;align-self:center;padding:8px;color:#eadab9}
.teyvat-tray > button {max-width:104px;font-size:.75rem;line-height:1.25}
.teyvat-dice-grid {display:grid;grid-template-columns:repeat(2,auto);justify-content:center;gap:4px;perspective:500px}
.teyvat-workspace .teyvat-die {
  position:relative;display:grid;place-items:center;width:39px;aspect-ratio:.9;min-height:0;padding:0;
  clip-path:polygon(50% 0,97% 23%,97% 77%,50% 100%,3% 77%,3% 23%);border:0;border-radius:0;
  color:#fffdf1;background:linear-gradient(140deg,#e8dcc0,var(--die) 29%,var(--die) 58%,#243044);
  font:700 1rem/1 "Microsoft YaHei",sans-serif;text-shadow:0 1px 4px #1a2435;
}
.teyvat-workspace .teyvat-die[aria-pressed=true],.teyvat-workspace .teyvat-die[data-payment] {background:linear-gradient(#fff0c4,#cfaa67);color:#292331;text-shadow:none;outline:none}
.teyvat-workspace .teyvat-die:focus-visible {background:#ffe4ae;color:#252030;text-shadow:none;outline:none}
.teyvat-die img {width:47%;aspect-ratio:1;object-fit:contain}
.teyvat-die:is([aria-pressed=true],[data-payment],:focus-visible) img {filter:brightness(.35)}
.teyvat-draw-stack {grid-area:deck;justify-self:start;display:grid;place-content:center;text-align:center;min-width:57px;aspect-ratio:7/10;
  border:3px double #dbc28e;border-radius:5px;background:repeating-linear-gradient(45deg,transparent 0 9px,#c7d2f72b 9px 10px),#354a6a;
  box-shadow:2px 2px #bca784,4px 4px #26344b;color:#f6e7c8}
.teyvat-draw-stack b {font:700 1.25rem Georgia,serif}
.teyvat-effects {grid-area:deck;align-self:end;color:#e8d7b9;overflow-wrap:anywhere}
.teyvat-table-actions {grid-area:actions;position:relative;z-index:4;min-width:0;align-self:end;text-align:end}
.teyvat-table-actions > details {margin-block-start:4px;font-size:.81rem}
.teyvat-table-actions > details summary {padding:3px 0;color:#e7d6b5}
.teyvat-action-bar {display:flex;align-items:end;justify-content:end;gap:6px;flex-wrap:wrap}
.teyvat-workspace .teyvat-action-bar .teyvat-skill {display:grid;justify-items:center;gap:3px;flex:0 1 62px;min-width:56px;padding:3px 2px;border-color:transparent;background:transparent;color:#fff2cf;line-height:1.25;font-size:.8rem}
.teyvat-workspace .teyvat-skill img {width:47px;aspect-ratio:1;border-radius:50%;background:#31465b;border:3px double #e1c791;box-shadow:0 2px 8px #131b2f}
.teyvat-skill[data-usable=false] img {filter:saturate(.38) brightness(.77)}
.teyvat-workspace .teyvat-skill small {font-size:.7rem;color:#ead8ad}
.teyvat-workspace .teyvat-action-bar .teyvat-skill:is([aria-pressed=true],:focus-visible) {outline:none;background:#1b2d46;color:#fff2d0;border-color:#ead2a1}
.teyvat-workspace :is(.teyvat-end,.teyvat-primary) {min-height:37px;border-radius:4px;font-weight:700}
.teyvat-workspace .teyvat-end {flex:1 0 100%;background:#24374f;color:#fff3d5}
.teyvat-workspace .teyvat-primary {background:linear-gradient(#fff1c9,#ddbb7a);color:#352b34}
.teyvat-table-hand {grid-area:hand;position:relative;z-index:4;min-width:0;align-self:end;text-align:center}
.teyvat-hand-label {color:#eadab9;letter-spacing:.13em}
.teyvat-workspace .teyvat-hand {display:flex;overflow-x:auto;justify-content:safe center;align-items:end;gap:0;padding:10px 9px 8px}
.teyvat-hand img {display:block;width:100%;height:100%;object-fit:cover}
.teyvat-hand .teyvat-card-label {position:absolute;inset:auto 0 0;background:#202e39ed;color:white;font-size:.69rem}
.teyvat-hand .teyvat-card-emblem {height:100%}
.teyvat-workspace .teyvat-hand button {position:relative;flex:0 0 clamp(48px,8dvh,80px);aspect-ratio:7/11;min-height:0;overflow:hidden;padding:0;
  rotate:var(--tilt);transform-origin:50% 94%;margin-inline:-2px;border-radius:5px;box-shadow:0 3px 8px #101a2b;transition:rotate .18s,translate .18s}
.teyvat-workspace .teyvat-hand button:is(:hover,[aria-pressed=true],:focus-visible) {rotate:0deg;translate:0 -5px;z-index:2;outline:none;border-color:#ffe9ae}
.teyvat-hand-cost {position:absolute;display:grid;place-items:center;left:1px;top:1px;width:19px;height:19px;border-radius:50%;
  background:#f8e8b9;color:#322b31;border:1px solid #ad9160;font:700 12px Georgia,serif}
.teyvat-card-flight {z-index:6;pointer-events:none;border:2px solid #f8da9a;border-radius:7px;box-shadow:0 0 20px #ffe2aa;object-fit:cover}
.teyvat-roll {display:grid;justify-items:center;gap:10px;padding:12px clamp(10px,2.5cqw,23px);background:linear-gradient(150deg,#425a81,#202d48 72%);
  border:1px solid #d1b584;border-radius:6px;box-shadow:0 8px 32px #121f28;width:min(100%,370px);min-width:0;box-sizing:border-box;text-align:center}
.teyvat-roll header {display:grid;grid-template-columns:1fr auto;gap:1rem;align-items:baseline;width:100%;border-block-end:1px solid #d4ba8355;padding-bottom:.55rem;text-align:start}
.teyvat-roll header small {color:#e2c996;font-variant-numeric:tabular-nums}
.teyvat-roll p {font-size:.85rem;color:#e9ddc4}
.teyvat-starting-cards {width:100%;border-top:1px solid #d4ba8355}
.teyvat-starting-cards summary {color:#eacb93}
.teyvat-workspace .teyvat-roll h3 {font-size:clamp(1.25rem,1rem + 1.1dvw,1.85rem);margin:0}
.teyvat-roll .teyvat-dice-grid {grid-template-columns:repeat(4,minmax(39px,57px));gap:6px}
.teyvat-workspace .teyvat-roll .teyvat-die {width:100%;font-size:1.3rem}
.teyvat-workspace .teyvat-roll .teyvat-die:disabled {opacity:.92}
.teyvat-match[data-rolling] .teyvat-field {opacity:.4}
.teyvat-match[data-rolling] .teyvat-clash {visibility:hidden}
.teyvat-match[data-rolling] .teyvat-table-actions {grid-area:1/2/4;align-self:center;justify-self:center}
@container (min-width:681px) {
  .teyvat-reader-table .teyvat-match {
    --card-width:clamp(60px,10dvh,102px);
    height:max(25rem,calc(100dvh - var(--fk-area-t, 0px) - 10.5rem));
    min-height:0;padding:clamp(12px,1.5dvw,24px);
  }
}
@container (max-width:680px) {
  .teyvat-workspace .teyvat-match {
    --card-width:clamp(47px,8.7dvh,77px);
    grid-template-columns:1fr auto;grid-template-rows:minmax(98px,auto) auto minmax(98px,auto) auto auto;
    grid-template-areas:"field dice" "field dice" "field dice" "hand hand" "actions actions";
    gap:5px;padding:11px 13px;min-height:min(77dvh,680px)
  }
  .teyvat-field {padding:6px;gap:8px}
  .teyvat-match:before {inset:6px}
  .teyvat-tray {padding:2px}
  .teyvat-dice-grid {gap:3px}
  .teyvat-workspace .teyvat-die {width:29px;font-size:.86rem}
  .teyvat-draw-stack {display:none}
  .teyvat-effects {grid-area:4/1;align-self:start;justify-self:start;font-size:.75rem}
  .teyvat-workspace .teyvat-life {min-width:24px;height:25px;font-size:.93rem;top:-7px;left:-7px}
  .teyvat-intent,.teyvat-beat {padding:3px 6px;font-size:.77rem}
  .teyvat-table-actions {text-align:center}
  .teyvat-action-bar {justify-content:center}
  .teyvat-workspace .teyvat-end {flex:0 0 auto;align-self:center;min-height:42px;padding-inline:8px}
  .teyvat-workspace .teyvat-skill img {width:37px}
  .teyvat-match[data-rolling] .teyvat-table-actions {grid-area:1/1/5/3}
}
@media (max-width:760px) {
  .teyvat-companion-gallery {grid-template-columns:minmax(0,1fr)}
  .teyvat-companion-roster {flex-direction:row;overflow-x:auto;padding:3px}
  .teyvat-companion-roster button {flex:none}
  .teyvat-companion-toolbar > strong {flex-basis:100%}
  .teyvat-companion-portrait {align-items:start}
  .teyvat-deck {display:flex;flex-direction:column-reverse}
  .teyvat-deck > * {width:100%;box-sizing:border-box}
  .teyvat-deck .teyvat-card-detail {position:static}
  .teyvat-card-display {width:min(100%,106px)}
}

.teyvat-workspace[data-table-setup] {
  background:radial-gradient(ellipse at 30% 40%,#425875,#23344b 55%,#142037)!important;
}
.teyvat-workspace[data-table-setup] > fieldset {max-width:1030px;margin-block:auto!important}
.teyvat-workspace[data-table-setup] {background:var(--teyvat-surface)!important;color:var(--teyvat-ink);font-family:var(--teyvat-ui-font)}
.teyvat-workspace[data-table-setup] :is(h2,h3){font-family:var(--teyvat-title-font)}
.teyvat-workspace[data-table-setup] .teyvat-workspace-head {margin-block-end:clamp(12px,4vh,48px)}
.teyvat-workspace[data-table-setup] .teyvat-lobby {
  grid-template-columns:minmax(165px,.7fr) minmax(0,1.35fr);align-items:center;gap:clamp(20px,5vw,68px);
  padding:clamp(18px,4vw,55px);border:1px solid var(--teyvat-edge);border-radius:var(--teyvat-radius);
  background:color-mix(in srgb,var(--teyvat-surface),var(--teyvat-ink) 5%);
}
.teyvat-lobby-portrait {
  position:relative;place-self:center;inline-size:min(100%,230px);aspect-ratio:7/10;
  border:3px double #dfbd80;border-radius:13px;overflow:hidden;box-shadow:0 18px 48px #111821b0;
  background:radial-gradient(ellipse at top,#74836d,#293844 65%);
}
.teyvat-lobby-portrait img {display:block;width:100%;height:100%;object-fit:cover}
.teyvat-lobby-portrait span {position:absolute;inset:auto 0 0;text-align:center;padding:20px 5px 8px;color:#fff2d7;background:linear-gradient(transparent,#101e2ae8);font-size:1.2rem}
.teyvat-workspace[data-table-setup] .teyvat-lobby-card,.teyvat-workspace[data-table-setup] .teyvat-lobby-settings {padding:0;border:0;background:none}
.teyvat-workspace[data-table-setup] .teyvat-lobby-card h3 {font-size:clamp(1.6rem,3.3vw,3.1rem)}
.teyvat-workspace[data-table-setup] .teyvat-lobby-settings {margin-block:1rem}
.teyvat-workspace .teyvat-duel-options {margin:0;padding:0;border:none;min-inline-size:0}
.teyvat-workspace .teyvat-duel-options legend {padding:0;margin-block-end:6px;font-weight:650}
.teyvat-duel-options > div {display:flex;gap:7px}
.teyvat-workspace[data-table-setup] .teyvat-duel-options button {
  display:grid;justify-items:start;gap:3px;flex:1;min-inline-size:0;padding:9px clamp(8px,1.5vw,17px);
  border-radius:var(--teyvat-radius);background:var(--teyvat-surface);color:var(--teyvat-ink);border-color:var(--teyvat-edge);text-align:start
}
.teyvat-duel-options button strong {font-size:1rem}
.teyvat-lobby .teyvat-duel-options button small {color:inherit;font-size:.76rem}
.teyvat-workspace[data-table-setup] .teyvat-duel-options button[aria-pressed=true] {
  background:var(--teyvat-accent);color:var(--teyvat-on-accent);border-color:var(--teyvat-accent);
  outline:none
}
.teyvat-workspace[data-table-setup] .teyvat-duel-options button:focus-visible {outline:2px solid var(--teyvat-accent);outline-offset:3px}
.teyvat-lobby-card details {margin-block-start:8px;color:#edd8af}
.teyvat-volume {display:grid;grid-template-columns:9em minmax(0,1fr);gap:6px;align-items:center;margin-block:6px}
.teyvat-volume input {width:100%;accent-color:var(--teyvat-accent,#e4c68b)}
.teyvat-volume input:focus-visible {outline:2px solid var(--teyvat-accent,#e4c68b);outline-offset:3px}
.teyvat-workspace[data-table-setup] .teyvat-lobby-actions {align-items:center;gap:8px}
.teyvat-workspace[data-table-setup] .teyvat-lobby-actions button:not(.teyvat-primary),.teyvat-review-actions button:not(.teyvat-primary) {color:#f2dfbd;background:#2b3c64;border-color:#ab8d67;border-radius:5px}
.teyvat-workspace .teyvat-match[data-review] {
  grid-template-rows:minmax(0,1fr) minmax(24px,auto) minmax(0,1fr) auto auto;
  grid-template-areas:"deck field dice" "deck field dice" "deck field dice" "review review actions" "hand hand actions";
}
.teyvat-review {grid-area:review;z-index:3;min-width:0;align-self:end}
.teyvat-review > section {display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:8px 12px;background:#132733f5;border:1px solid #c8aa75;border-radius:8px;text-align:start}
.teyvat-review .teyvat-review-art {inline-size:38px;aspect-ratio:7/10;object-fit:cover;border-radius:4px;border:1px solid #c8aa75}
.teyvat-review-text {flex:1 1 180px;min-inline-size:0;color:#fbefd9}
.teyvat-review-text p {margin:2px 0;font-size:.84rem;line-height:1.35;color:#ebe0cc}
.teyvat-review-text small {display:inline-block;margin-inline-end:.6em;color:#efd39b}
.teyvat-review-actions {display:flex;flex-wrap:wrap;gap:6px}
.teyvat-workspace .teyvat-review-actions button {min-height:44px;padding-inline:12px}
.teyvat-workspace .teyvat-pick-target {position:absolute;inset:0;z-index:2;width:100%;height:100%;color:transparent;background:transparent;border-color:transparent;border-radius:inherit}
.teyvat-workspace .teyvat-pick-target:is(:hover,[aria-pressed=true],:focus-visible) {background:#f8d58e1a;color:transparent;border-color:#ffde98;outline:2px solid #ffde98;outline-offset:2px}
.teyvat-review > .teyvat-pending-picker {display:grid;grid-template-columns:minmax(0,1fr);justify-items:start;padding:clamp(8px,2cqw,21px)}
.teyvat-pending-picker h3 {margin:0;color:#f4ddab}
.teyvat-pending-cards {display:flex;gap:8px;max-inline-size:100%;overflow-x:auto;padding:3px}
.teyvat-workspace .teyvat-pending-cards button {position:relative;display:grid;justify-items:center;align-content:start;flex:none;gap:4px;inline-size:clamp(75px,11cqw,112px);min-height:96px;padding:.3rem;border-radius:5px;background:linear-gradient(135deg,#465b84,#293957);color:#f4dfbc;border-color:#b3996e}
.teyvat-workspace .teyvat-pending-cards button[aria-pressed=true] {box-shadow:0 0 0 2px #f3cc80;outline:none}
.teyvat-pending-cards b {position:absolute;top:5px;left:5px;min-width:1.4rem;padding:.1rem;background:#eed8aa;color:#382e31;border-radius:50%;font-family:Georgia,serif}
.teyvat-pending-cards span {font-size:.8rem;overflow-wrap:anywhere}
.teyvat-pending-cards img {display:block;width:100%;aspect-ratio:7/10;border-radius:4px;object-fit:cover}
.teyvat-pending-review {display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;border-top:1px solid #d0b47e55;padding-top:.55rem}
.teyvat-pending-review p {margin:0;color:#f3e1bb}
.teyvat-pending-review button {flex:none}
@container (max-width:680px) {
  .teyvat-workspace .teyvat-match[data-review] {
    grid-template-rows:minmax(86px,auto) auto minmax(86px,auto) auto auto auto;
    grid-template-areas:"field dice" "field dice" "field dice" "hand hand" "review review" "actions actions";
  }
  .teyvat-review > section {padding:7px;gap:5px 8px}
  .teyvat-review-actions {justify-content:end;width:100%}
}
@media (max-width:560px) {
  .teyvat-workspace[data-table-setup] .teyvat-lobby {grid-template-columns:1fr;gap:10px}
  .teyvat-lobby-portrait {inline-size:104px}
}
@media (prefers-reduced-motion:reduce) {
  .teyvat-workspace .teyvat-hand button {transition:none}
}
`
