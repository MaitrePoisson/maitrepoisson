// Bannières de projets : node tools/gen-projects.mjs [--check]
// Lit assets/projects-data.json et écrit assets/projects-<id>-{light,dark}-{en,fr}.svg (cadre et palette de banner-frame.mjs, comme gen-stats.mjs).
// --check : n'écrit rien, échoue si un SVG diffère de ce que le JSON produit (hors ligne).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { PAL, esc, frame } from './banner-frame.mjs';

const ASSETS = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const { projects } = JSON.parse(readFileSync(join(ASSETS, 'projects-data.json'), 'utf8'));
const X0 = 62, W = 1076;
// shortcut: largeur des lettres estimée (0,54 em, police système non mesurable ici) ; si un texte déborde à l'écran, baisser CPE ou raccourcir le texte.
const CPE = 0.54, DESC = 21, LH = 31;

const wrap = (text, size) => {
  const max = Math.floor(W / (size * CPE)), lines = [];
  let cur = '';
  for (const w of text.split(' ')) { if (cur && (cur + ' ' + w).length > max) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; }
  return [...lines, cur];
};

const body = (p, lang, pr) => {
  const lines = wrap(pr.desc[lang], DESC), y0 = 146;
  const ty = y0 + (lines.length - 1) * LH + 34; // haut des pastilles
  let x = X0, tags = '';
  for (const t of pr.tags[lang]) {
    const w = Math.round(t.length * 8.6 + 30);
    tags += `<rect x="${x}" y="${ty}" width="${w}" height="30" rx="15" fill="none" stroke="${p.stroke}"/>\n<text class="mono" x="${x + 15}" y="${ty + 20}" font-size="14" fill="${p.ink}">${esc(t)}</text>\n`;
    x += w + 10;
  }
  const svg = `<text class="mono" x="62" y="52" font-size="15" fill="${p.acc}">~/maitrepoisson <tspan fill="${p.sub}">$</tspan> <tspan fill="${p.ink}">projects --${esc(pr.id)}</tspan></text>
<text class="mono" x="1138" y="52" font-size="14" fill="${p.sub}" text-anchor="end">${esc(pr.lang)} · ${esc(pr.kind[lang])}</text>
<text x="60" y="100" font-size="34" font-weight="800" fill="url(#ttl)" letter-spacing="-.5">${esc(pr.name)}</text>
` + lines.map((l, i) => `<text x="62" y="${y0 + i * LH}" font-size="${DESC}" font-weight="600" fill="${p.sub}">${esc(l)}</text>\n`).join('') + tags;
  return { svg, h: ty + 30 + 34 };
};

let bad = 0, n = 0;
const check = process.argv.includes('--check');
for (const pr of projects) for (const theme of ['light', 'dark']) for (const lang of ['en', 'fr']) {
  const p = PAL[theme], { svg, h } = body(p, lang, pr);
  const out = frame(p, { h, title: pr.name, label: `${pr.name}. ${pr.lang} · ${pr.kind[lang]}. ${pr.desc[lang]} ${pr.tags[lang].join(', ')}.`, body: svg });
  const f = join(ASSETS, `projects-${pr.id}-${theme}-${lang}.svg`);
  n++;
  if (!check) writeFileSync(f, out);
  else if (!existsSync(f) || readFileSync(f, 'utf8') !== out) { console.log(`ERREUR : ${f} n'est pas à jour (relancer node tools/gen-projects.mjs)`); bad++; }
}
console.log(check ? `${n - bad}/${n} bannières de projets à jour` : `${n} bannières de projets écrites`);
process.exit(bad ? 1 : 0);
