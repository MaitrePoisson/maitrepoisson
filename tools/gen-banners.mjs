// Génère les en-têtes anglais de assets/ à partir des en-têtes français d'origine : node tools/gen-banners.mjs [--check]
// --check : n'écrit rien, échoue si un fichier diffère de ce que le script produit.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const check = process.argv.includes('--check');

// Remplacements de textes (chaque entrée doit exister dans l'original, sinon erreur).
const TEXTS = [
  ['aria-label="MaitrePoisson : je crée en Lua, et autour. Un terminal écrit un script Lua ligne par ligne."', 'aria-label="MaitrePoisson: I build in Lua, and around it. A terminal types a Lua script line by line."'],
  ['<title>MaitrePoisson : je crée en Lua, et autour.</title>', '<title>MaitrePoisson: I build in Lua, and around it.</title>'],
  ['Je crée en <tspan', 'I build in <tspan'],
  ['</tspan>, et autour.', '</tspan>, and around it.'],
  ["Des outils, du web, de l'infra et du contenu.", 'Tools, web, infrastructure and content.'],
  ['en ce moment : je code en Lua', 'currently: coding in Lua'],
];
// Code Lua de l'animation : identifiants traduits (police à chasse fixe de 9 px, `textLength` recalculé).
const CODE = [['Hello, monde !', 'Hello, world!'], ['monde', 'world'], ['creer', 'create'], ['idee', 'idea'], ['construire', 'build'], ['livrer', 'deliver'], ['du Lua', 'some Lua']];

const plain = (t) => t.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
function translate(src) {
  let s = src;
  for (const [a, b] of TEXTS) { if (!s.includes(a)) throw new Error(`texte absent de l'original : ${a}`); s = s.split(a).join(b); }
  return s.replace(/<text\b[^>]*\btextLength="[\d.]+"[^>]*>[\s\S]*?<\/text>/g, (t) => {
    for (const [a, b] of CODE) t = t.split(a).join(b);
    return t.replace(/textLength="[\d.]+"/, `textLength="${(plain(t).length * 9).toFixed(1)}"`);
  });
}

// Bannières de statistiques 1200×200 : fond, bord rx 24, points et lueur de l'en-tête, palette relevée dans header-v2-*.svg.
const PAL = {
  light: { bg: ['#f7f9fc', '#eaf0f8'], stroke: '#d0d9e4', dots: '#d6dfeb', glow: '#2c5be0', glowOp: 0.16, ttl: ['#0f1722', '#2c5be0'], ink: '#0f1722', sub: '#546273', acc: '#0e9f82' },
  dark: { bg: ['#0b0f14', '#111923'], stroke: '#202b38', dots: '#1b2531', glow: '#5b8cff', glowOp: 0.22, ttl: ['#f0f6fc', '#5b8cff'], ink: '#f0f6fc', sub: '#9aa7b6', acc: '#7ce3c9' },
};
const STATS = {
  en: { title: 'GitHub Statistics', legend: 'Contributions, languages and consistency, live from GitHub.' },
  fr: { title: 'Statistiques GitHub', legend: 'Contributions, langages et régularité, en direct depuis GitHub.' },
};
const statsBanner = (p, t) => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="200" viewBox="0 0 1200 200" role="img" aria-label="${t.title}. ${t.legend}">
<title>${t.title}</title>
<style>text{font-family:'Segoe UI',system-ui,-apple-system,Helvetica,Arial,sans-serif}.mono{font-family:ui-monospace,'SF Mono','Cascadia Code',Menlo,Consolas,monospace}.breathe{animation:breathe 5s ease-in-out infinite alternate}@keyframes breathe{from{opacity:.55}to{opacity:1}}</style>
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.bg[0]}"/><stop offset="1" stop-color="${p.bg[1]}"/></linearGradient>
<clipPath id="clip"><rect x=".5" y=".5" width="1199" height="199" rx="24"/></clipPath>
<pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="${p.dots}"/></pattern>
<radialGradient id="fadeG" cx="0.3" cy="0.4" r=".7"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<mask id="fade"><rect width="1200" height="200" fill="url(#fadeG)"/></mask>
<radialGradient id="glow" cx="0.72" cy="1.05" r="0.7"><stop offset="0" stop-color="${p.glow}" stop-opacity="${p.glowOp}"/><stop offset="1" stop-color="${p.glow}" stop-opacity="0"/></radialGradient>
<linearGradient id="ttl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${p.ttl[0]}"/><stop offset="1" stop-color="${p.ttl[1]}"/></linearGradient>
</defs>
<rect x=".5" y=".5" width="1199" height="199" rx="24" fill="url(#bg)" stroke="${p.stroke}"/>
<g clip-path="url(#clip)">
<rect width="1200" height="200" fill="url(#dots)" mask="url(#fade)"/>
<rect width="1200" height="200" fill="url(#glow)" class="breathe"/>
</g>
<text class="mono" x="62" y="58" font-size="17" fill="${p.acc}">~/maitrepoisson <tspan fill="${p.sub}">$</tspan> <tspan fill="${p.ink}">stats</tspan></text>
<text x="60" y="116" font-size="52" font-weight="800" fill="url(#ttl)" letter-spacing="-1">${t.title}</text>
<text x="62" y="158" font-size="22" fill="${p.sub}" font-weight="600">${t.legend}</text>
</svg>
`;

// Fichier → contenu attendu.
const files = new Map();
for (const theme of ['light', 'dark']) {
  files.set(`header-v2-${theme}-en.svg`, translate(readFileSync(join(dir, `header-v2-${theme}.svg`), 'utf8')));
  for (const lang of ['en', 'fr']) files.set(`stats-banner-${theme}-${lang}.svg`, statsBanner(PAL[theme], STATS[lang]));
}
let bad = 0;
for (const [name, out] of files) {
  const f = join(dir, name);
  if (!check) writeFileSync(f, out);
  else if (!existsSync(f) || readFileSync(f, 'utf8') !== out) { console.log(`ERREUR : ${f} n'est pas à jour (relancer node tools/gen-banners.mjs)`); bad++; }
}
process.exit(bad ? 1 : 0);
