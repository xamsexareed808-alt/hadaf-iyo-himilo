#!/usr/bin/env node
/* Wuxuu ka dhisaa en/index.html iyo ar/index.html bogga index.html (Soomaaliga), wuxuuna dhisaa boggaga asturnaanta iyo sitemap.xml.
   Kici mar kasta oo index.html la beddelo:  node tools/i18n/dhis.js
   Wuu istaagayaa haddii qoraal index.html ka mid ah la beddelay oo aan tarjumaaddiisa la cusboonaysiin. */
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '../..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8');
const wr = (f, t) => { fs.mkdirSync(path.dirname(path.join(R, f)), { recursive: true }); fs.writeFileSync(path.join(R, f), t); console.log('✓', f); };
const BASE = 'https://xamsexareed808-alt.github.io/hadaf-iyo-himilo/';
const NAMES = { so: 'Soomaali', en: 'English', ar: 'العربية' };
const HOME = { so: '', en: 'en/', ar: 'ar/' };
const PRIV = { so: 'asturnaanta.html', en: 'en/privacy.html', ar: 'ar/privacy.html' };
const alt = (P, l) => `<link rel="canonical" href="${BASE + P[l]}">\n` + Object.keys(P).map(x => `<link rel="alternate" hreflang="${x}" href="${BASE + P[x]}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${BASE + P.en}">`;
const menu = (P, l) => { const up = l === 'so' ? './' : '../'; return Object.keys(P).map(x => `<a href="${(up + P[x]).replace(/^\.\/(?=.)/, '')}" lang="${x}" hreflang="${x}"${x === 'ar' ? ' dir="rtl"' : ''}${x === l ? ' aria-current="true"' : ''}>${NAMES[x]}</a>`).join(''); };
const between = (s, a, b, v) => { const i = s.indexOf(a), j = s.indexOf(b); if (i < 0 || j < i) throw Error('Lama helin ' + a); return s.slice(0, i + a.length) + v + s.slice(j); };
const AR_FONT = 'family=IBM+Plex+Sans+Arabic:wght@400;600;700';
const AR_CSS = `html[lang=ar] body,html[lang=ar] .btn,html[lang=ar] .khead .n,html[lang=ar] .kbody h4,html[lang=ar] .qcard .n{font-family:"IBM Plex Sans Arabic",Inter,system-ui,sans-serif;letter-spacing:0}
html[lang=ar] :is(h1,h2,h3){font-family:Amiri,"Traditional Arabic",serif;line-height:1.35;letter-spacing:0}
html[lang=ar] :is(.brand,.stats b,.q p,.fariin,.qcard .big,.nxt strong,.faq summary,.arch .lvld>summary b){font-family:Amiri,"Traditional Arabic",serif}
html[lang=ar] :is(.q p,.fariin,.lvl .ask,.hero h1 em){font-style:normal}
@media(min-width:761px){html[lang=ar] .hero{background:radial-gradient(ellipse 60% 75% at 26% 62%,rgba(243,190,84,.5),rgba(217,166,46,.16) 48%,transparent 74%),linear-gradient(180deg,#0b1d38 0%,#13315c 46%,#2c5f97 100%)}}
html[lang=ar] .scene{transform:scaleX(-1)}
html[lang=ar] .khead{background:radial-gradient(circle at 8% 0,rgba(217,166,46,.5),transparent 46%),var(--navy)}
`;

// --- bogga hore
const src = rd('index.html'), T = require('./bogga-hore.js');
const bad = T.filter(r => !src.includes(r[0]));
if (bad.length) { console.error('✗ Qoraalladan index.html kuma jiraan (waa la beddelay?). Ku sax tools/i18n/bogga-hore.js:\n' + bad.map(r => '  - ' + r[0].slice(0, 110)).join('\n')); process.exit(1); }
for (const [i, l] of [[1, 'en'], [2, 'ar']]) {
  let h = src;
  // kuwa dheer marka hore, si qoraal gaaban uusan mid dheer u jebin
  for (const r of [...T].sort((a, b) => b[0].length - a[0].length)) h = h.split(r[0]).join(r[i]);
  h = h.replace('<html lang="so">', `<html lang="${l}"${l === 'ar' ? ' dir="rtl"' : ''}>`);
  h = between(h, '<!--alt-->', '<!--/alt-->', '\n' + alt(HOME, l) + '\n');
  h = between(h, '<!--lang-->', '<!--/lang-->', menu(HOME, l)).replace('<span>SO</span>', `<span>${l === 'ar' ? 'ع' : 'EN'}</span>`);
  h = h.replace(`property="og:url" content="${BASE}"`, `property="og:url" content="${BASE + HOME[l]}"`);
  h = h.split('href="asturnaanta.html"').join('href="privacy.html"');
  h = h.replace(/(src|href)="(logo-sm\.png|logo\.png|apple-touch-icon\.png|img\/[^"]+|horumarka\.html(?:#jadwal)?|jadwal\.html|kulamada\.js|su-aalaha\.js)"/g, '$1="../$2"');
  h = h.replace('<script src="../su-aalaha.js"></script>', '<script src="../su-aalaha.js"></script>\n<script src="tarjumaad.js"></script>\n<script src="../i18n/ku-dar.js"></script>');
  if (l === 'ar') h = h.replace('&display=swap', '&' + AR_FONT + '&display=swap').replace('</style>\n</head>', AR_CSS + '</style>\n</head>');
  h = h.replace('<!doctype html>\n', '<!doctype html>\n<!-- Ha gacan ku beddelin: waxaa dhisay tools/i18n/dhis.js -->\n');
  wr(l + '/index.html', h);
  const m = JSON.parse(rd('manifest.webmanifest'));
  Object.assign(m, l === 'en' ? { description: 'Hadaf iyo Himilo (Goals and Aspirations) · Al Huda Institute, Burao' } : { name: 'الهدف والطموح', short_name: 'الهدف والطموح', description: 'برنامج الهدف والطموح · معهد الهدى، برعو', dir: 'rtl' });
  m.lang = l; m.icons.forEach(x => { x.src = '../' + x.src; });
  wr(l + '/manifest.webmanifest', JSON.stringify(m, null, 1) + '\n');
}

// --- asturnaanta
const P = require('./asturnaanta.js');
const css = src.match(/:root\{[^}]*\}/)[0], langCss = src.split('\n').filter(x => /^\.lang/.test(x)).join('\n');
const langSvg = src.match(/<details class="lang"[\s\S]*?<summary[^>]*>([\s\S]*?)<span>/)[1];
for (const l of ['so', 'en', 'ar']) {
  const p = P[l], up = l === 'so' ? '' : '../', home = './';
  wr(PRIV[l], `<!doctype html>
<!-- Ha gacan ku beddelin: qoraalku wuxuu ku jiraa tools/i18n/asturnaanta.js, waxaa dhisa tools/i18n/dhis.js -->
<html lang="${l}"${l === 'ar' ? ' dir="rtl"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${p.title}</title>
<meta name="description" content="${p.desc}">
<!--alt-->
${alt(PRIV, l)}
<!--/alt-->
<meta name="theme-color" content="#13315c">
<meta name="format-detection" content="telephone=no">
<link rel="icon" type="image/png" href="${up}logo-sm.png">
<link rel="apple-touch-icon" href="${up}apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Lora:wght@700&family=Inter:wght@400;600;700${l === 'ar' ? '&family=Amiri:wght@400;700&' + AR_FONT : ''}&display=swap" rel="stylesheet">
<style>
${css}
*{box-sizing:border-box;min-width:0}
body{background:var(--bg);color:var(--ink);font:17px/1.65 ${l === 'ar' ? '"IBM Plex Sans Arabic",' : ''}Inter,system-ui,-apple-system,sans-serif;margin:0;-webkit-text-size-adjust:100%}
h1,h2,.brand{font-family:${l === 'ar' ? 'Amiri,"Traditional Arabic"' : 'Lora,Georgia'},serif;margin:0;line-height:1.3}
nav{position:sticky;top:0;z-index:20;background:#0f284c;color:#fff;padding:10px max(5vw,16px);padding-top:max(10px,env(safe-area-inset-top,0px));border-bottom:1px solid rgba(217,166,46,.25)}
.in{max-width:760px;margin:0 auto}
nav .in{display:flex;align-items:center;gap:16px}
.brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:18px;color:#fff;text-decoration:none;white-space:nowrap}
.brand img{border-radius:50%;box-shadow:0 0 0 2px var(--gold)}
${langCss}
main{padding:clamp(28px,5vw,56px) max(5vw,16px)}
h1{font-size:clamp(34px,5vw,48px)}
h2{font-size:24px;margin:36px 0 8px}
.upd{color:var(--soft);font-size:15px;margin:4px 0 16px}
.sum{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px 20px;margin:20px 0 0}
ul{margin:0;padding-inline-start:22px}
li{margin:8px 0}
li::marker{color:var(--gold)}
main a{color:inherit;font-weight:700;text-decoration-color:var(--gold);text-underline-offset:3px}
.home{display:inline-flex;margin-top:36px;padding:12px 22px;border-radius:999px;background:var(--navy);border:1px solid rgba(217,166,46,.6);color:#fff!important;text-decoration:none}
footer{background:#0b1d38;color:#a9b8cf;font-size:14px;padding:22px max(5vw,16px)}
</style>
</head>
<body>
<nav><div class="in"><a class="brand" href="${home}"><img src="${up}logo-sm.png" alt="" width="36" height="36">${p.brand}</a><details class="lang" id="lang"><summary aria-label="Luqadda / Language / اللغة">${langSvg}<span>${{ so: 'SO', en: 'EN', ar: 'ع' }[l]}</span></summary><div>${menu(PRIV, l)}</div></details></div></nav>
<main><div class="in">
<h1>${p.h1}</h1>
<p class="upd">${p.upd}</p>
<p>${p.lead}</p>
<div class="sum"><ul>${p.sum.map(x => `<li>${x}</li>`).join('')}</ul></div>
${p.s.map(([h, a]) => `<section><h2>${h}</h2>${a.length > 1 ? `<ul>\n${a.map(x => `<li>${x}</li>`).join('\n')}\n</ul>` : `<p>${a[0]}</p>`}</section>`).join('\n')}
<a class="home" href="${home}">${p.back}</a>
</div></main>
<footer><div class="in">${p.foot}</div></footer>
<script>{const g=document.getElementById('lang');document.addEventListener('pointerdown',e=>{if(g.open&&!g.contains(e.target))g.open=false})}</script>
</body>
</html>
`);
}

// --- sitemap
const url = (Q, l) => ` <url>\n  <loc>${BASE + Q[l]}</loc>\n${Object.keys(Q).map(x => `  <xhtml:link rel="alternate" hreflang="${x}" href="${BASE + Q[x]}"/>`).join('\n')}\n  <xhtml:link rel="alternate" hreflang="x-default" href="${BASE + Q.en}"/>\n </url>`;
wr('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${[HOME, PRIV].map(Q => Object.keys(Q).map(l => url(Q, l)).join('\n')).join('\n')}\n</urlset>\n`);
