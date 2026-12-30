// The look and the vault scene, shared by both phones.
const css = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=Inter:wght@400;600;700&display=swap');
:root { --ink:#14203a; --paper:#f6f1e7; --card:#fffdf8; --coral:#ff5c49; --teal:#1fb5a0; --amber:#f2b632; color-scheme: light; }
body { background: var(--paper) !important; color: var(--ink) !important; font-family: Inter, system-ui, sans-serif !important; }
h1 { font-family: 'Bricolage Grotesque', Inter, sans-serif; font-size: clamp(2.4rem, 8vw, 4rem); line-height: 1; letter-spacing: -.02em; }
#loot, #time, #hand { font-family: 'Bricolage Grotesque', Inter, sans-serif; font-weight: 800; }
button { font: 700 1rem Inter, system-ui, sans-serif; color: var(--ink); background: var(--card);
  border: 2.5px solid var(--ink) !important; border-radius: 14px; box-shadow: 0 5px 0 var(--ink);
  padding: .8rem 1.2rem; margin: 0 .4rem .8rem 0; touch-action: manipulation; user-select: none; -webkit-user-select: none; }
button:active { transform: translateY(4px); box-shadow: 0 1px 0 var(--ink); }
button:focus-visible { outline: 3px solid var(--teal); outline-offset: 3px; }
button[aria-disabled="true"] { opacity: .4; }
#pull { background: var(--coral) !important; color: #fff !important; }
#thief { background: var(--amber) !important; touch-action: none; }
#bot { background: var(--teal); }
#hand { color: #d98e04; }
#vault { display: block; width: 100%; max-width: 36rem; height: auto; margin: 1rem 0;
  background: var(--card); border: 2.5px solid var(--ink); border-radius: 22px; box-shadow: 0 7px 0 var(--ink); }
#vault .flow, #vault .field { opacity: 0; }
#vault.on .flow, #vault.on .field { opacity: 1; }
#vault.on .coin { animation: fly .8s linear infinite; }
#vault.on .field { animation: hum .5s ease-in-out infinite alternate; }
@keyframes fly { from { transform: translate(0,0) } 50% { transform: translate(-65px,-55px) } to { transform: translate(-135px,-10px) scale(.4) } }
@keyframes hum { to { opacity: .25 } }
@media (prefers-reduced-motion: reduce) { #vault * { animation: none !important; } }
`;

const coin = (delay: number, x: number, y: number) =>
  `<g class="flow"><g class="coin" style="animation-delay:-${delay}s"><ellipse cx="${x}" cy="${y + 3}" rx="13" ry="13" fill="#9a6a08"/><circle cx="${x}" cy="${y}" r="13" fill="url(#gold)"/><circle cx="${x}" cy="${y}" r="7" fill="none" stroke="#9a6a08" stroke-width="2"/></g></g>`;

const scene = `<svg id="vault" viewBox="0 0 420 240" role="img" aria-label="A thief pulling coins from a safe with a magnet">
<defs>
<linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6077ad"/><stop offset="1" stop-color="#202c52"/></linearGradient>
<radialGradient id="gold" cx=".35" cy=".3"><stop offset="0" stop-color="#ffe9a0"/><stop offset="1" stop-color="#e2a117"/></radialGradient>
<radialGradient id="skin" cx=".35" cy=".3"><stop offset="0" stop-color="#fbe0c4"/><stop offset="1" stop-color="#c98f66"/></radialGradient>
<linearGradient id="red" x1="0" x2="1"><stop offset="0" stop-color="#ff8a7a"/><stop offset="1" stop-color="#c22a1c"/></linearGradient>
</defs>
<ellipse cx="210" cy="220" rx="185" ry="10" fill="#14203a" opacity=".12"/>
<path d="M248 62l18-14h108l-18 14z" fill="#8093c4"/><path d="M356 62l18-14v138l-18 18z" fill="#182142"/>
<rect x="248" y="62" width="108" height="142" rx="8" fill="url(#steel)"/>
<circle cx="302" cy="133" r="40" fill="#2a3862" stroke="#8fa0cc" stroke-width="7"/><circle cx="302" cy="133" r="14" fill="#dfe6f5"/><path d="M302 133l9-9" stroke="#14203a" stroke-width="4"/>
<rect x="256" y="204" width="18" height="13" fill="#14203a"/><rect x="330" y="204" width="18" height="13" fill="#14203a"/>
<path d="M400 20q-10 45 0 90t0 60" fill="none" stroke="url(#red)" stroke-width="7" stroke-linecap="round"/><path d="M400 168q18 28 0 36q-18-8 0-36z" fill="url(#red)"/>
<path d="M28 214q0-70 52-70t52 70z" fill="#1d2b4d"/>
<circle cx="80" cy="112" r="34" fill="url(#skin)"/><path d="M46 100q2-40 34-40t34 40z" fill="#14203a"/>
<rect x="50" y="102" width="60" height="18" rx="9" fill="#14203a"/><circle cx="68" cy="111" r="4" fill="#fff"/><circle cx="92" cy="111" r="4" fill="#fff"/>
<path d="M68 130q12 7 24-2" fill="none" stroke="#14203a" stroke-width="3" stroke-linecap="round"/>
<path d="M104 176l36-22" stroke="#1d2b4d" stroke-width="18" stroke-linecap="round"/>
<path d="M172 126h-20a22 22 0 0 0 0 44h20" fill="none" stroke="url(#red)" stroke-width="15"/>
<path d="M167 126h11M167 170h11" stroke="#cfd6e4" stroke-width="15"/>
<g class="field" fill="none" stroke="#1fb5a0" stroke-width="3" stroke-linecap="round"><path d="M190 128q12 20 0 40"/><path d="M204 116q22 32 0 64"/></g>
${coin(0, 300, 140)}${coin(0.27, 304, 165)}${coin(0.54, 296, 118)}
</svg>`;

const style = document.createElement("style");
style.textContent = css;
document.head.append(style);
const title = document.querySelector("h1");
if (title) title.insertAdjacentHTML("afterend", scene);
else document.body.insertAdjacentHTML("afterbegin", scene);

const text = (id: string) => document.getElementById(id)?.textContent ?? "";
let loot = 0, rose = 0;
setInterval(() => {
  const now = Number(text("loot")) || 0;
  if (now > loot) rose = Date.now();
  loot = now;
  const on = Boolean(text("hand")) || text("thief").startsWith("HOT") || Date.now() - rose < 700;
  document.getElementById("vault")?.classList.toggle("on", on);
}, 150);
