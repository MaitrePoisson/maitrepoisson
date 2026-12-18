// Génère les en-têtes anglais de assets/ à partir des en-têtes français d'origine : node tools/gen-banners.mjs [--check]
// --check : n'écrit rien, échoue si un fichier diffère de ce que le script produit.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { PAL, frame } from './banner-frame.mjs';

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

// Bannières de titre des statistiques et des projets 1200×200 : cadre commun de banner-frame.mjs.
const STATS = {
  en: { title: 'GitHub Statistics', legend: 'Contributions, languages and consistency, a dated snapshot from GitHub.' },
  fr: { title: 'Statistiques GitHub', legend: 'Contributions, langages et régularité, instantané daté depuis GitHub.' },
};
const PROJECTS = {
  en: { title: 'Projects', legend: 'A few of my public projects, from a web browser to Minecraft mods and a web application.', cmd: 'projects' },
  fr: { title: 'Projets', legend: "Quelques-uns de mes projets publics, d'un navigateur web à des mods Minecraft et une application web.", cmd: 'projects' },
};
const statsBanner = (p, t) => frame(p, { title: t.title, label: `${t.title}. ${t.legend}`, body: `<text class="mono" x="62" y="58" font-size="17" fill="${p.acc}">~/maitrepoisson <tspan fill="${p.sub}">$</tspan> <tspan fill="${p.ink}">${t.cmd || 'stats'}</tspan></text>
<text x="60" y="116" font-size="52" font-weight="800" fill="url(#ttl)" letter-spacing="-1">${t.title}</text>
<text x="62" y="158" font-size="22" fill="${p.sub}" font-weight="600">${t.legend}</text>
` });

// Fichier → contenu attendu.
const files = new Map();
for (const theme of ['light', 'dark']) {
  files.set(`header-v2-${theme}-en.svg`, translate(readFileSync(join(dir, `header-v2-${theme}.svg`), 'utf8')));
  for (const lang of ['en', 'fr']) files.set(`stats-banner-${theme}-${lang}.svg`, statsBanner(PAL[theme], STATS[lang]));
  for (const lang of ['en', 'fr']) files.set(`projects-banner-${theme}-${lang}.svg`, statsBanner(PAL[theme], PROJECTS[lang]));
}
let bad = 0;
for (const [name, out] of files) {
  const f = join(dir, name);
  if (!check) writeFileSync(f, out);
  else if (!existsSync(f) || readFileSync(f, 'utf8') !== out) { console.log(`ERREUR : ${f} n'est pas à jour (relancer node tools/gen-banners.mjs)`); bad++; }
}
process.exit(bad ? 1 : 0);
