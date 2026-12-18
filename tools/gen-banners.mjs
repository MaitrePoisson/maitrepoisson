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

let bad = 0;
for (const theme of ['light', 'dark']) {
  const out = translate(readFileSync(join(dir, `header-v2-${theme}.svg`), 'utf8'));
  const f = join(dir, `header-v2-${theme}-en.svg`);
  if (!check) writeFileSync(f, out);
  else if (!existsSync(f) || readFileSync(f, 'utf8') !== out) { console.log(`ERREUR : ${f} n'est pas à jour (relancer node tools/gen-banners.mjs)`); bad++; }
}
process.exit(bad ? 1 : 0);
