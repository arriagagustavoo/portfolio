// Gus's options bar: the one way every site, prototype and preview shows options (Gus, Nov 26, 2026).
// A liquid shape in his portfolio look: a bar across the top, a "Try options" tag bottom right once you
// scroll, and a panel with the options (and, for client previews, "Send Gus my picks").
// Ported from TEF's preview bar (~/Code/tef-preview/base.js, round 5). No dependencies. Needs gus-logo.svg next to the page.
//
// GusBar({
//   title: 'TEF Strength',            // bold, left of the bar
//   label: 'Background round B1',     // quieter, after the title
//   hint: 'Try the backgrounds and lines.',   // bar text on wide screens
//   intro: 'One line at the top of the panel.',
//   store: 'tef-b1',                  // localStorage key for picks
//   groups: [{ key, label, help, section, options }],  // every group is a dropdown with < > arrows (Gus, Nov 27, 2026: "a dump of buttons" was overwhelming);
//     section: 'Hero' starts a bold heading above that group; kind: 'swatch' [v,l,'#hex'] stays round color swatches; more: true = "More options"
//   onChange(key, value) {},          // also runs once per group on load
//   reload: ['hero'],                 // keys that need a page reload to switch: the bar reloads with ?key=value and brings you
//                                     // back to the same section, same spot, with the panel open where it was (Gus, Nov 27, 2026)
//   send: { subject: 'TEF preview picks', key: '<web3forms public key>' }  // optional: adds step 2, emails Gus the picks
// })
// State classes are .is-bar / .is-tag / .is-open so a site's own .bar, .tag or .open styles can never hit the bar
// (a page's .tag label once dimmed the whole screen). Sets data-<key> on <html>; reads ?key=value or #key=value; ?bar=hide hides it (screenshots).
// On localhost (Gus's own review) there is no top bar, only the "Try options" tag bottom right (Gus, Nov 27, 2026).
// ?bar=corner forces that anywhere; ?bar=full brings the branded top bar back on localhost.
// The page leaves var(--xb-h) at the top (body padding is set here) and gives its own sticky/fixed nav
// the class .nav (top becomes var(--xb-top)).
window.GusBar = (cfg) => {
  const params = new URLSearchParams(location.search);
  new URLSearchParams(location.hash.slice(1)).forEach((v, k) => { if (!params.has(k)) params.set(k, v); });
  const root = document.documentElement, groups = cfg.groups || [], onChange = cfg.onChange;
  const hide = params.get('bar') === 'hide', key = cfg.store || 'gusbar';
  const local = /^(localhost|127\.0\.0\.1|\[::1\]|.+\.localhost)$/.test(location.hostname);
  const corner = !hide && (params.get('bar') === 'corner' || (local && params.get('bar') !== 'full'));
  const top = hide || corner ? 0 : 50;
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(key) || '{}'); } catch {}
  const st = document.createElement('style');
  st.textContent = `
:root{--xb-h:${top}px;--xb-top:${top}px}
@view-transition{navigation:auto}
::view-transition-old(root),::view-transition-new(root){animation-duration:.34s;animation-timing-function:cubic-bezier(.2,.8,.2,1)}
.xb{view-transition-name:xb-bar}
::view-transition-group(xb-bar){animation-duration:0s}
@media (prefers-reduced-motion:reduce){@view-transition{navigation:none}}
body{padding-top:var(--xb-h)}
.nav{top:var(--xb-top,0px)!important}
.xb{--n:#181816;--n2:#232220;--t:#ece9e3;--t2:#a29f97;--g:#1e9e45;--gt:#34b85b;--line:#34322e;--bo:16px;--W:min(420px,calc(100vw - 32px));position:fixed;inset:0;z-index:9999;pointer-events:none;font:500 15px/1.4 "Geist",ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased;color:var(--t)}
.xb[hidden]{display:none}
.xb *{box-sizing:border-box}
.xb button{font:inherit;color:inherit}
.xb .xb-goo{position:absolute;inset:0;filter:url(#xbgoo);pointer-events:none}
.xb .xb-s{position:absolute;background:repeating-linear-gradient(135deg,rgba(30,158,69,.05) 0 1px,transparent 1px 22px),var(--n);border-radius:16px;transition:all .62s linear(0,.06 2%,.23 5%,.5 9.5%,.78 15%,.94 21%,1.02 28%,1.035 34%,1.02 42%,1.005 52%,1 65%,1)}
.xb .xb-ui>*{position:absolute;opacity:0;filter:blur(5px);transition:opacity .2s ease,filter .3s ease;pointer-events:none;visibility:hidden}
.xb.is-bar .xb-u-bar,.xb.is-tag .xb-u-tag,.xb.is-open .xb-u-open{opacity:1;filter:none;pointer-events:auto;visibility:visible;transition-delay:.16s}
.xb.is-bar .xb-s1{left:0;top:calc(env(safe-area-inset-top,0px) - 20px);width:100%;height:70px;border-radius:0 0 16px 16px}
.xb.is-bar .xb-s2{left:calc(100% - 260px);top:calc(env(safe-area-inset-top,0px) - 20px);width:200px;height:70px;border-radius:0 0 16px 16px}
.xb.is-tag .xb-s1,.xb.is-tag .xb-s2{left:calc(100% - 190px - 16px - env(safe-area-inset-right,0px));top:calc(100% - 50px - var(--bo) - env(safe-area-inset-bottom,0px));width:190px;height:50px;border-radius:12px}
.xb.is-tag .xb-s2{left:calc(100% - 150px - 16px - env(safe-area-inset-right,0px));width:150px}
.xb.is-open .xb-s1,.xb.is-open .xb-s2{left:calc(100% - var(--W) - 16px - env(safe-area-inset-right,0px));width:var(--W);top:calc(100% - var(--ph,560px) - var(--bo) - env(safe-area-inset-bottom,0px));height:54px;border-radius:12px}
.xb.is-open .xb-s2{height:var(--ph,560px)}
.xb .gl{display:block;height:24px;width:auto;flex:none}
.xb .xb-u-bar{left:0;right:0;top:env(safe-area-inset-top,0px);height:50px;display:flex;align-items:center;gap:18px;padding:0 max(16px,env(safe-area-inset-right,0px)) 0 max(16px,env(safe-area-inset-left,0px));white-space:nowrap}
.xb .xb-what{display:flex;align-items:baseline;gap:10px}.xb .xb-what b{font-weight:600}.xb .xb-what span{color:var(--t2)}
.xb .xb-hint{margin-left:auto;color:var(--t2);font-size:14px}
.xb .xb-btn{font:600 14px/1 "Geist",system-ui,sans-serif;background:var(--g);color:#000;border:0;padding:10px 18px;clip-path:polygon(.45rem 0,100% 0,calc(100% - .45rem) 100%,0 100%);cursor:pointer;text-decoration:none;transition:transform .12s,background .15s;display:inline-flex;align-items:center;gap:8px}
.xb .xb-btn:hover{background:#25b052}.xb .xb-btn:active{transform:scale(.96)}
.xb .xb-btn svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2}
.xb .xb-u-tag{right:calc(16px + env(safe-area-inset-right,0px));bottom:calc(var(--bo) + env(safe-area-inset-bottom,0px));width:190px;height:50px;display:flex;align-items:center;justify-content:center;gap:10px;background:none;border:0;cursor:pointer;font-weight:600}
.xb .xb-u-tag svg{width:18px;height:18px;fill:none;stroke:var(--gt);stroke-width:2}
.xb .xb-u-tag .ping{position:absolute;right:10px;top:10px;width:8px;height:8px;border-radius:50%;background:var(--gt);box-shadow:0 0 0 0 rgba(52,184,91,.6);animation:xbping 1.8s infinite}
@keyframes xbping{70%{box-shadow:0 0 0 10px rgba(52,184,91,0)}100%{box-shadow:0 0 0 0 rgba(52,184,91,0)}}
.xb .xb-toast{right:calc(16px + env(safe-area-inset-right,0px));bottom:calc(var(--bo) + 62px + env(safe-area-inset-bottom,0px));max-width:250px;background:var(--t);color:#151515;padding:10px 12px;border-radius:8px;font-size:14px;box-shadow:0 10px 30px rgba(0,0,0,.35)}
.xb.is-tag .xb-toast.on{opacity:1;filter:none;visibility:visible}
.xb .xb-u-open{right:calc(16px + env(safe-area-inset-right,0px));bottom:calc(var(--bo) + env(safe-area-inset-bottom,0px));width:var(--W);max-height:calc(100% - var(--bo) - 16px - env(safe-area-inset-bottom,0px) - env(safe-area-inset-top,0px));display:flex;flex-direction:column}
.xb .xb-hd{height:54px;flex:none;display:flex;gap:10px;align-items:center;justify-content:space-between;padding:0 8px 0 18px;border-bottom:1px solid var(--line)}
.xb .xb-hd .x{background:none;border:0;color:var(--t2);cursor:pointer;padding:8px 10px}
.xb .xb-hd .x:hover{color:var(--t)}
.xb .xb-bd{padding:14px 18px 18px;display:grid;gap:18px;overflow-y:auto;overscroll-behavior:contain;min-height:0;flex:1 1 auto;-webkit-overflow-scrolling:touch}
.xb .xb-intro{margin:0;color:var(--t2);font-size:14px}
.xb .xb-step{display:grid;gap:10px}
.xb .xb-step>h4{margin:0;font-size:15px;font-weight:600;display:flex;align-items:center;gap:10px}
.xb .xb-step>h4 i{font-style:normal;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:var(--g);color:#000;font-size:12px;font-weight:700}
.xb .xb-dirs{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.xb .xb-dirs a{display:block;text-decoration:none;color:var(--t);background:var(--n2);border:1px solid var(--line);padding:9px 10px;border-radius:6px;font-size:14px}
.xb .xb-dirs a:hover{border-color:#6d6a63}
.xb .xb-dirs a[aria-current="page"]{border-color:var(--gt);box-shadow:inset 0 0 0 1px var(--gt)}
.xb .xb-dirs a:last-child:nth-child(odd){grid-column:1/-1}
.xb .xb-pages{display:grid;gap:7px}
.xb .xb-pages>span{font-size:13px;color:var(--t2)}
.xb .xb-pages div{display:flex;flex-wrap:wrap;gap:6px}
.xb .xb-pages a{text-decoration:none;color:var(--t);background:var(--n2);border:1px solid var(--line);padding:7px 11px;border-radius:6px;font-size:14px}
.xb .xb-pages a:hover{border-color:#6d6a63}
.xb .xb-pages a[aria-current="page"]{background:var(--t);color:#151515;border-color:var(--t)}
.xb .xb-dirs a small{display:block;color:var(--t2);font-size:12px}
.xb .xb-grp{display:grid;gap:6px}
.xb .xb-lab{font-size:15px;font-weight:600;color:var(--t);display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.xb .xb-lab small{font-size:12px;font-weight:500;color:var(--t2);font-variant-numeric:tabular-nums}
.xb .xb-sec{margin:10px 0 -4px;padding-top:14px;border-top:1px solid var(--line);font-size:18px;font-weight:700;color:var(--t);letter-spacing:-.01em}
.xb .xb-sec:first-child{margin-top:0;padding-top:0;border-top:0}
.xb .xb-row1{display:flex;gap:6px;align-items:stretch}
.xb .xb-row1 select{flex:1;min-width:0;height:42px;font-size:15px!important;font-weight:500}
.xb .xb-row1 .xb-st{flex:none;width:42px;height:42px;display:grid;place-items:center;background:var(--n2);border:1px solid var(--line);border-radius:6px;cursor:pointer;padding:0}
.xb .xb-row1 .xb-st:hover{border-color:#6d6a63}
.xb .xb-row1 .xb-st svg{width:16px;height:16px;fill:none;stroke:var(--t);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.xb .xb-seg{display:flex;flex-wrap:wrap;gap:6px}
.xb .xb-seg button{background:var(--n2);border:1px solid var(--line);padding:7px 11px;border-radius:6px;cursor:pointer;font-size:14px}
.xb .xb-seg button:hover{border-color:#6d6a63}
.xb .xb-seg button[aria-pressed="true"]{background:var(--t);color:#151515;border-color:var(--t)}
.xb .xb-sw button{width:34px;height:34px;padding:0;border-radius:50%;background:var(--c);border:1px solid rgba(255,255,255,.18);position:relative}
.xb .xb-sw button[aria-pressed="true"]{background:var(--c);border-color:var(--t);box-shadow:0 0 0 2px var(--n),0 0 0 4px var(--t)}
.xb .xb-text{display:grid;gap:6px}
.xb .xb-text button{text-align:left;width:100%;background:var(--n2);border:1px solid var(--line);padding:9px 11px;border-radius:6px;cursor:pointer;font-size:14px;line-height:1.35}
.xb .xb-text button[aria-pressed="true"]{border-color:var(--gt);box-shadow:inset 0 0 0 1px var(--gt)}
.xb .xb-font button{font-size:17px}
.xb .xb-dd select{appearance:none;-webkit-appearance:none;color-scheme:dark;width:100%;font:inherit;font-size:14px;color:var(--t);background:var(--n2) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%23a29f97' stroke-width='1.6'/%3E%3C/svg%3E") no-repeat right 12px center;border:1px solid var(--line);border-radius:6px;padding:9px 34px 9px 11px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.xb .xb-dd select:hover{border-color:#6d6a63}
.xb .xb-dd select:focus-visible{outline:2px solid var(--gt);outline-offset:0;border-color:transparent}
.xb .xb-dd select option{background:#232220;color:#ece9e3}
html.xb-swap *,html.xb-swap *::before,html.xb-swap *::after{transition:none!important}
.xb.xb-now *,.xb.xb-now{transition:none!important}
.xb .xb-more{border-top:1px solid var(--line);padding-top:12px;display:grid;gap:14px}
.xb .xb-morelab{margin:0;font-size:14px;color:var(--t2)}
.xb summary{cursor:pointer;color:var(--t2);font-size:14px;list-style:none;display:flex;justify-content:space-between}
.xb summary::-webkit-details-marker{display:none}
.xb summary::after{content:"Show";text-decoration:underline;text-underline-offset:3px}
.xb details[open] summary::after{content:"Hide"}
.xb details .xb-more{display:grid;gap:14px;margin-top:12px}
.xb .xb-send{display:grid;gap:10px}
.xb .xb-sum{margin:0;background:var(--n2);border:1px solid var(--line);border-radius:6px;padding:10px 12px;font-size:13px;color:var(--t2);display:grid;gap:3px}
.xb .xb-sum b{color:var(--t);font-weight:500}
.xb label{display:grid;gap:5px;font-size:13px;color:var(--t2)}
.xb input,.xb textarea{font:inherit;font-size:15px;color:var(--t);background:#11100f;border:1px solid var(--line);border-radius:6px;padding:9px 10px;width:100%}
.xb textarea{min-height:64px;resize:vertical}
.xb input:focus,.xb textarea:focus{outline:2px solid var(--gt);outline-offset:0;border-color:transparent}
.xb .xb-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.xb .xb-out{margin:0;font-size:14px;color:var(--gt);min-height:1em}
.xb .xb-out.err{color:#f0a3a3}
.xb .xb-reset:hover{color:#ff8f8f}
.xb .xb-reset{justify-self:start;background:none;border:0;padding:0;color:#ff6b6b;text-decoration:underline;text-underline-offset:3px;cursor:pointer;font-size:13px}
.xb .xb-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.xb :focus-visible{outline:2px solid var(--gt);outline-offset:2px}
@media (max-width:900px){.xb .xb-hint{display:none}.xb .xb-u-bar .xb-btn{margin-left:auto}}
@media (max-width:760px){.xb{--bo:84px}.xb .xb-what>span,.xb .xb-long{display:none}.xb.is-open{--bo:8px;--W:calc(100vw - 16px)}.xb.is-open .xb-s1,.xb.is-open .xb-s2{left:8px}.xb .xb-u-open{right:8px}.xb .xb-u-bar{gap:12px}.xb .gl{height:20px}}
@media (prefers-reduced-motion:reduce){.xb .xb-s,.xb .xb-ui>*{transition:none!important}.xb .ping{animation:none}}`;
  document.head.appendChild(st);
  if (!document.querySelector('link[href*="family=Geist"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&display=swap'; document.head.appendChild(l); }
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const logo = `<img class="gl" src="${cfg.logo || 'gus-logo.svg'}" alt="arriagagustavoo" width="985" height="209">`;
  const ico = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>';
  const opt = o => Array.isArray(o) ? { v: o[0], l: o[1], x: o[2] } : o;
  const grpHTML = g => {
    const os = g.options.map(opt), kind = g.kind || 'seg';
    const sec = g.section ? `<h5 class="xb-sec">${esc(g.section)}</h5>` : '';
    if (kind !== 'swatch') {
      const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
      return `${sec}<div class="xb-grp xb-dd"><label class="xb-lab" for="xb-${g.key}">${esc(g.label)}<small data-pos="${g.key}"></small></label>${g.help ? `<span class="xb-help">${esc(g.help)}</span>` : ''}<div class="xb-row1"><select id="xb-${g.key}" data-k="${g.key}">${os.map(o => `<option value="${esc(o.v)}">${esc(o.l)}</option>`).join('')}</select><button type="button" class="xb-st" data-step="-1" data-sk="${g.key}" aria-label="Previous ${esc(g.label)} option">${arrow('M15 6l-6 6 6 6')}</button><button type="button" class="xb-st" data-step="1" data-sk="${g.key}" aria-label="Next ${esc(g.label)} option">${arrow('M9 6l6 6-6 6')}</button></div></div>`;
    }
    const btn = o => kind === 'swatch'
      ? `<button type="button" data-k="${g.key}" data-v="${esc(o.v)}" aria-pressed="false" aria-label="${esc(o.l)}" title="${esc(o.l)}" style="--c:${o.x}"></button>`
      : `<button type="button" data-k="${g.key}" data-v="${esc(o.v)}" aria-pressed="false"${kind === 'font' && o.x ? ` style="font-family:${esc(o.x)}"` : ''}>${esc(o.l)}</button>`;
    const cls = kind === 'swatch' ? 'xb-seg xb-sw' : kind === 'font' ? 'xb-seg xb-font' : 'xb-seg';
    return `${sec}<div class="xb-grp" role="group" aria-label="${esc(g.label)}"><span class="xb-lab">${esc(g.label)}<b data-cur="${g.key}"></b></span>${g.help ? `<span class="xb-help">${esc(g.help)}</span>` : ''}<div class="${cls}">${os.map(btn).join('')}</div></div>`;
  };
  const main = groups.filter(g => !g.more), more = groups.filter(g => g.more);
  const box = document.createElement('div'); box.className = corner ? 'xb is-tag' : 'xb is-bar'; if (hide) box.hidden = true;
  box.innerHTML = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="xbgoo"><feGaussianBlur in="SourceGraphic" stdDeviation="6" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 20 -9" result="g"/><feComposite in="SourceGraphic" in2="g" operator="atop" result="s"/><feMorphology in="g" operator="dilate" radius="1" result="d"/><feFlood flood-color="#1e9e45"/><feComposite in2="d" operator="in"/><feMerge><feMergeNode/><feMergeNode in="s"/></feMerge></filter></svg>
<div class="xb-goo"><div class="xb-s xb-s1"></div><div class="xb-s xb-s2"></div></div>
<div class="xb-ui">
  <div class="xb-u-bar">${logo}<span class="xb-what"><b>${esc(cfg.title || 'Preview')}</b>${cfg.label ? `<span>${esc(cfg.label)}</span>` : ''}</span><span class="xb-hint">${esc(cfg.hint || 'Try the options.')}</span><button class="xb-btn" type="button" data-open>${ico}Try options</button></div>
  <button class="xb-u-tag" type="button" data-open aria-label="Try options">${ico}<span>Try options</span><span class="ping" aria-hidden="true"></span></button>
  <div class="xb-toast" role="status">${esc(cfg.toast || 'The options live here.')}</div>
  <div class="xb-u-open" role="dialog" aria-label="Try options" data-lenis-prevent>
    <div class="xb-hd">${logo}<button class="x" type="button" data-close>Close</button></div>
    <div class="xb-bd" data-lenis-prevent>
      ${cfg.intro ? `<p class="xb-intro">${esc(cfg.intro)}</p>` : ''}
      <section class="xb-step"><h4><i>1</i>${esc(cfg.step1 || 'Try the options')}</h4>
        ${main.map(grpHTML).join('')}
        ${more.length ? `<div class="xb-more"><p class="xb-morelab">More options</p>${more.map(grpHTML).join('')}</div>` : ''}
        <button class="xb-reset" type="button">Reset to how it started</button></section>
      ${cfg.send ? `<section class="xb-step"><h4><i>2</i>Send Gus your picks</h4>
        <form class="xb-send" novalidate>
          <div class="xb-sum" aria-live="polite"></div>
          <label for="xb-note">Anything to tell Gus? (optional)<textarea id="xb-note" name="note" placeholder="What you like, what to change..."></textarea></label>
          <label class="xb-hp" aria-hidden="true">Leave empty<input name="botcheck" tabindex="-1" autocomplete="off"></label>
          <div class="xb-row"><button class="xb-btn" type="submit">Send Gus my picks</button></div>
          <p class="xb-out" role="status"></p>
        </form></section>` : ''}
    </div>
  </div>
</div>`;
  document.body.appendChild(box);
  const extra = document.createElement('style');
  extra.textContent = '.xb .xb-help{font-size:13px;color:var(--t2);margin-top:-2px;line-height:1.35}';
  document.head.appendChild(extra);
  const panel = box.querySelector('.xb-u-open'), toast = box.querySelector('.xb-toast'), sum = box.querySelector('.xb-sum');
  const labelOf = (g, v) => (g.options.map(opt).find(o => o.v === v) || {}).l || v;
  const paintSum = () => { if (sum) sum.innerHTML = groups.map(g => `<span>${esc(g.label)}: <b>${esc(labelOf(g, root.dataset[g.key]))}</b></span>`).join(''); };
  // Reload in place: remember which page block is at the top of the screen (and how far into it), the panel and its scroll.
  const PLACE = 'gusbar-place:' + location.pathname;
  // a pin-spacer (GSAP) stands for the element it wraps, so paths match with or without pins
  const kidsOf = el => [...el.children].filter(c => !/^(SCRIPT|STYLE|LINK)$/.test(c.tagName));
  const boxOf = el => el.getBoundingClientRect();
  const reloadKeep = (k, val) => {
    const navH = 80, path = [];
    let list = kidsOf(document.body), off = 0;
    for (let depth = 0; depth < 4; depth++) {
      const i = list.findIndex(e => { const r = boxOf(e); return r.height > 0 && r.bottom > navH && !e.classList.contains('xb'); });
      if (i < 0) break;
      const el = list[i], r = boxOf(el); path.push(i); off = navH - r.top;
      // a big wrapper (like <main>): step into the block on screen
      const inner = el.classList.contains('pin-spacer') ? null : kidsOf(el);
      if (!inner || inner.length < 2 || r.height < innerHeight * 2) break;
      list = inner;
    }
    const idx = path, off2 = off;
    const bd = box.querySelector('.xb-bd'), btn = document.activeElement && box.contains(document.activeElement) ? document.activeElement : null;
    try { sessionStorage.setItem(PLACE, JSON.stringify({ idx, off: off2, top: scrollY === 0, open, bd: bd.scrollTop, focus: btn && (btn.dataset.step ? `[data-step="${btn.dataset.step}"][data-sk="${btn.dataset.sk}"]` : btn.id ? '#' + btn.id : null) })); } catch {}
    st.textContent = st.textContent.replace('@view-transition{navigation:auto}', ''); // no cross-fade on a reload in place
    const u = new URL(location.href); u.searchParams.set(k, val); location.replace(u);
  };
  const restorePlace = () => {
    let st = null; try { st = JSON.parse(sessionStorage.getItem(PLACE) || 'null'); sessionStorage.removeItem(PLACE); } catch {}
    if (!st) return;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (st.open) {
      box.classList.add('xb-now'); doOpen(null);
      const bd = box.querySelector('.xb-bd'); bd.scrollTop = st.bd;
      requestAnimationFrame(() => requestAnimationFrame(() => box.classList.remove('xb-now')));
      if (st.focus) { const f = box.querySelector(st.focus); if (f) setTimeout(() => f.focus({ preventScroll: true }), 60); }
    }
    if (st.top) return;
    const go = () => {
      if (window.ScrollTrigger) ScrollTrigger.refresh();
      let list = kidsOf(document.body), el = null;
      for (const want of st.idx) {
        let i = Math.min(want, list.length - 1);
        while (i < list.length - 1 && !boxOf(list[i]).height) i++; // that block is hidden now (another hero): use the next one
        el = list[i];
        if (el.classList.contains('pin-spacer')) break;
        list = kidsOf(el);
        if (!list.length) break;
      }
      if (!el) return;
      const h = boxOf(el).height;
      const y = el.getBoundingClientRect().top + scrollY - 80 + Math.min(st.off, Math.max(0, h - 1));
      const L = window.P && window.P.lenis;
      if (L) L.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y);
    };
    // effects mount and pin after load and change the page height: keep re-anchoring until it settles (max 4 s), stop when the visitor scrolls
    let stop = false, last = -1, calm = 0;
    const quit = () => { stop = true; };
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(e => addEventListener(e, quit, { once: true, passive: true }));
    const run = () => {
      const t0 = performance.now();
      const tick = () => {
        if (stop || performance.now() - t0 > 4000) return;
        const H = document.documentElement.scrollHeight;
        if (H !== last) { last = H; calm = 0; go(); } else if (++calm === 3) go();
        setTimeout(tick, 200);
      };
      tick();
    };
    if (document.readyState === 'complete') setTimeout(run, 60); else addEventListener('load', () => setTimeout(run, 60), { once: true });
  };
  const set = (k, val, fire = true) => {
    if (fire) { root.classList.add('xb-swap'); clearTimeout(set.t); set.t = setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('xb-swap'))), 60); }
    root.dataset[k] = val; saved[k] = val; try { localStorage.setItem(key, JSON.stringify(saved)); } catch {}
    box.querySelectorAll(`[data-k="${k}"]`).forEach(b => b.tagName === 'SELECT' ? (b.value = val) : b.setAttribute('aria-pressed', b.dataset.v === val));
    const g = groups.find(x => x.key === k), cur = box.querySelector(`[data-cur="${k}"]`);
    if (g && cur) cur.textContent = labelOf(g, val);
    const pos = box.querySelector(`[data-pos="${k}"]`);
    if (g && pos) { const os = g.options.map(opt); pos.textContent = `${os.findIndex(o => o.v === val) + 1} of ${os.length}`; }
    paintSum();
    if (fire && (cfg.reload || []).includes(k)) return reloadKeep(k, val);
    if (fire && onChange) onChange(k, val);
  };
  groups.forEach(g => { const os = g.options.map(opt), ok = v => os.some(o => o.v === v); set(g.key, ok(params.get(g.key)) ? params.get(g.key) : ok(saved[g.key]) ? saved[g.key] : os[0].v, false); });
  if (onChange) groups.forEach(g => onChange(g.key, root.dataset[g.key]));
  let open = false, opener = null, tried = false; try { tried = !!localStorage.getItem(key + '-tried'); } catch {}
  if (tried) box.querySelector('.ping').remove();
  const state = () => { if (open) return; const s = corner || scrollY > 80 ? 'tag' : 'bar'; box.className = 'xb is-' + s; root.style.setProperty('--xb-top', (s === 'bar' && !hide) ? '50px' : '0px'); };
  const measure = () => box.style.setProperty('--ph', panel.offsetHeight + 'px');
  const doOpen = from => { opener = from; open = true; box.className = 'xb is-open' + (box.classList.contains('xb-now') ? ' xb-now' : ''); root.style.setProperty('--xb-top', '0px'); measure(); toast.classList.remove('on'); try { localStorage.setItem(key + '-tried', '1'); } catch {} const p = box.querySelector('.ping'); if (p) p.remove(); setTimeout(() => panel.querySelector('[data-close]').focus({ preventScroll: true }), 50); };
  const doClose = () => { open = false; state(); if (opener) opener.focus({ preventScroll: true }); };
  addEventListener('scroll', state, { passive: true }); addEventListener('resize', () => open && measure()); state();
  box.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) return doClose();
    const o = e.target.closest('[data-open]'); if (o) return doOpen(o);
    const st = e.target.closest('[data-step]');
    if (st) { const g = groups.find(x => x.key === st.dataset.sk), os = g.options.map(opt); const i = os.findIndex(o => o.v === root.dataset[g.key]); return set(g.key, os[(i + +st.dataset.step + os.length) % os.length].v); }
    const b = e.target.closest('button[data-k]'); if (b) set(b.dataset.k, b.dataset.v);
  });
  box.addEventListener('change', e => { const s = e.target.closest('select[data-k]'); if (s) set(s.dataset.k, s.value); });
  box.querySelector('.xb-reset').addEventListener('click', () => groups.forEach(g => set(g.key, opt(g.options[0]).v)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && open) doClose(); });
  document.addEventListener('click', e => { if (open && !e.target.closest('.xb-u-open') && !e.target.closest('[data-open]')) doClose(); });
  let toasted = tried || corner; addEventListener('scroll', () => { if (!toasted && scrollY > 80 && !open) { toasted = true; toast.classList.add('on'); setTimeout(() => toast.classList.remove('on'), 5000); } }, { passive: true });
  const form = box.querySelector('.xb-send');
  if (form) form.addEventListener('submit', async e => {
    e.preventDefault(); const out = form.querySelector('.xb-out'); out.classList.remove('err');
    if (form.querySelector('[name=botcheck]').value) return;
    const note = form.querySelector('#xb-note');
    const link = location.origin + location.pathname + '?' + groups.map(g => g.key + '=' + encodeURIComponent(root.dataset[g.key])).join('&');
    const picks = groups.map(g => `${g.label}: ${labelOf(g, root.dataset[g.key])}`).join('\n');
    const btn = form.querySelector('[type=submit]'); btn.disabled = true; out.textContent = 'Sending...';
    try {
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: cfg.send.key, subject: cfg.send.subject, from_name: cfg.title, picks, note: note.value.trim() || '(none)', 'open these picks': link }) });
      const j = await r.json().catch(() => ({})); if (!r.ok || j.success === false) throw new Error();
      out.textContent = 'Sent. Gus has your picks.'; note.value = '';
    } catch { out.classList.add('err'); out.textContent = "Couldn't send from here. Try again, or text Gus a screenshot."; }
    btn.disabled = false;
  });
  restorePlace();
  return { set, get: k => root.dataset[k] };
};
