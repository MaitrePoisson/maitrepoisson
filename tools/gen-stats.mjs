// Statistiques GitHub du profil.
//   node tools/gen-stats.mjs --fetch   collecte les chiffres dans assets/stats-data.json (réseau)
//   node tools/gen-stats.mjs           génère les 12 bannières assets/stats-{overview,languages,streak}-{light,dark}-{en,fr}.svg depuis le JSON
//   node tools/gen-stats.mjs --check   n'écrit rien, échoue si un SVG diffère de ce que le JSON produit (hors ligne)
// --fetch : interroge les mêmes services publics que les anciennes cartes (sans jeton) et écrit assets/stats-data.json.
// Si une source est indisponible, ses valeurs actuelles du JSON sont conservées (avertissement) ; rien d'autre n'est écrit.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { PAL, esc, frame } from './banner-frame.mjs';

const USER = 'MaitrePoisson';
const ASSETS = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const FILE = join(ASSETS, 'stats-data.json');

const get = async (url, tries = 3) => {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(30000), redirect: 'follow' });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.text();
    } catch (e) { if (i >= tries) throw e; await new Promise((ok) => setTimeout(ok, 1500 * i)); }
  }
};
const num = (v, name) => { const n = Number(v); if (!Number.isFinite(n)) throw new Error(`valeur invalide pour ${name} : ${v}`); return n; };

// Totaux (étoiles, commits de l'année, PR, tickets, dépôts contribués) et rang : carte github-readme-stats, privé inclus.
const overview = async () => {
  const t = await get(`https://github-readme-stats.vercel.app/api?username=${USER}&show_icons=true&count_private=true&locale=en`);
  if (/something went wrong/i.test(t)) throw new Error('carte en erreur');
  const v = Object.fromEntries([...t.matchAll(/<text[^>]*data-testid="([a-z]+)"[^>]*>([^<]*)/g)].map((m) => [m[1], m[2].trim()]));
  const rank = (/class="rank-text"[\s\S]*?<text[^>]*data-testid="level-rank-icon"[\s\S]*?>\s*([A-Z][+-]?)\s*</.exec(t) || /class="rank-text"[\s\S]*?>\s*([A-Z][+-]?)\s*<\/text>/.exec(t) || [])[1] || null;
  return { stars: num(v.stars, 'stars'), commits: num(v.commits, 'commits'), prs: num(v.prs, 'prs'), issues: num(v.issues, 'issues'), contributedTo: num(v.contribs, 'contribs'), rank };
};

// Langages : pourcentages de la carte « top langages » (tous les commits, privé inclus).
const languages = async () => {
  const t = await get(`https://github-readme-stats.vercel.app/api/top-langs/?username=${USER}&include_all_commits=true&count_private=true&layout=compact&locale=en`);
  const colors = [...t.matchAll(/data-testid="lang-progress"[^>]*fill="(#[0-9a-fA-F]{3,6})"/g)].map((m) => m[1]);
  const items = [...t.matchAll(/data-testid="lang-name"[^>]*>\s*([^<]*?)\s+([\d.]+)%/g)].map((m, i) => ({ name: m[1], percent: num(m[2], 'langage'), color: colors[i] || null }));
  if (!items.length) throw new Error('aucun langage trouvé');
  return items;
};

// Régularité : JSON officiel de streak-stats.
const streak = async () => {
  const j = JSON.parse(await get(`https://streak-stats.demolab.com?user=${USER}&type=json`));
  const s = (x) => ({ length: num(x.length, 'série'), start: x.start, end: x.end });
  return { totalContributions: num(j.totalContributions, 'contributions'), since: j.firstContribution, current: s(j.currentStreak), longest: s(j.longestStreak) };
};

// ---------- Bannières SVG (cadre et palette de banner-frame.mjs, identiques à l'en-tête) ----------
const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
};
const T = {
  en: {
    overview: 'Overview', languages: 'Most used languages', streak: 'Consistency',
    stars: 'Stars', commits: (y) => `Commits in ${y}`, prs: 'Pull requests', issues: 'Issues', contributedTo: 'Repos contributed to', rank: 'Rank',
    total: 'Total contributions', current: 'Current streak', longest: 'Longest streak', days: (n) => (n === 1 ? 'day' : 'days'),
    updated: 'Updated', since: 'Since', day: (m, d) => `${m} ${d}`, full: (m, d, y) => `${m} ${d}, ${y}`, thousands: ',',
  },
  fr: {
    overview: "Vue d'ensemble", languages: 'Langages les plus utilisés', streak: 'Régularité',
    stars: 'Étoiles', commits: (y) => `Commits en ${y}`, prs: 'Pull requests', issues: 'Tickets', contributedTo: 'Dépôts contribués à', rank: 'Rang',
    total: 'Contributions au total', current: 'Série actuelle', longest: 'Plus longue série', days: (n) => (n <= 1 ? 'jour' : 'jours'),
    updated: 'Mis à jour le', since: 'Depuis le', day: (m, d) => `${d} ${m}`, full: (m, d, y) => `${d} ${m} ${y}`, thousands: '\u202f',
  },
};
const dateParts = (iso) => { const [y, m, d] = iso.split('-').map(Number); return { y, m: m - 1, d }; };
const fmtDate = (lang, iso) => { const { y, m, d } = dateParts(iso); return T[lang].full(MONTHS[lang][m], d, y); };
// Plage « 15 déc. – 18 déc. 2026 » (l'année une seule fois quand elle est commune).
const fmtRange = (lang, a, b) => {
  const A = dateParts(a), B = dateParts(b), t = T[lang];
  return `${t.day(MONTHS[lang][A.m], A.d)}${A.y === B.y ? '' : ` ${A.y}`} – ${t.full(MONTHS[lang][B.m], B.d, B.y)}`;
};
const fmtNum = (lang, n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, T[lang].thousands);

const H = 240;
// Haut commun : invite, date de la capture, titre de la bannière.
const head = (p, lang, cmd, title, data) => `<text class="mono" x="62" y="52" font-size="15" fill="${p.acc}">~/maitrepoisson <tspan fill="${p.sub}">$</tspan> <tspan fill="${p.ink}">stats --${cmd}</tspan></text>
<text class="mono" x="1138" y="52" font-size="14" fill="${p.sub}" text-anchor="end">${esc(T[lang].updated)} ${esc(fmtDate(lang, data.fetched))}</text>
<text x="60" y="100" font-size="34" font-weight="800" fill="url(#ttl)" letter-spacing="-.5">${esc(title)}</text>
`;
const X0 = 62, W = 1076;
// Colonnes séparées par un filet fin : cellules(i, x, largeur).
const columns = (p, n, cell, y1 = 128, y2 = 208) => Array.from({ length: n }, (_, i) => {
  const w = W / n, x = X0 + i * w;
  return (i ? `<line x1="${x.toFixed(1)}" y1="${y1}" x2="${x.toFixed(1)}" y2="${y2}" stroke="${p.stroke}"/>\n` : '') + cell(i, x + (i ? 24 : 0));
}).join('');
const big = (x, y, v, size = 46, fill = 'url(#ttl)') => `<text x="${x.toFixed(1)}" y="${y}" font-size="${size}" font-weight="800" fill="${fill}" letter-spacing="-1">${esc(v)}</text>\n`;
const small = (x, y, v, p, size = 17, extra = '') => `<text x="${x.toFixed(1)}" y="${y}" font-size="${size}" fill="${p.sub}" font-weight="600"${extra}>${esc(v)}</text>\n`;

const overviewBody = (p, lang, d) => {
  const t = T[lang], o = d.overview, year = d.fetched.slice(0, 4);
  const cells = [[o.stars, t.stars], [o.commits, t.commits(year)], [o.prs, t.prs], [o.issues, t.issues], [o.contributedTo, t.contributedTo], [o.rank, t.rank]];
  return head(p, lang, 'overview', t.overview, d) + columns(p, cells.length, (i, x) => big(x, 172, typeof cells[i][0] === 'number' ? fmtNum(lang, cells[i][0]) : cells[i][0]) + small(x, 202, cells[i][1], p));
};

const languagesBody = (p, lang, d) => {
  const t = T[lang], L = d.languages, total = L.reduce((a, l) => a + l.percent, 0);
  let x = X0, bar = '';
  for (const l of L) { const w = (l.percent / total) * W; bar += `<rect x="${x.toFixed(1)}" y="122" width="${w.toFixed(1)}" height="14" fill="${l.color || p.sub}"/>\n`; x += w; }
  const pct = (v) => (lang === 'fr' ? `${v.toFixed(1).replace('.', ',')}\u202f%` : `${v.toFixed(1)}%`);
  const legend = L.map((l, i) => { const lx = X0 + i * (W / L.length); return `<circle cx="${(lx + 7).toFixed(1)}" cy="170" r="6" fill="${l.color || p.sub}"/>\n` + `<text x="${(lx + 22).toFixed(1)}" y="176" font-size="19" font-weight="700" fill="${p.ink}">${esc(l.name)}</text>\n` + `<text class="mono" x="${(lx + 22).toFixed(1)}" y="204" font-size="16" fill="${p.sub}">${pct(l.percent)}</text>\n`; }).join('');
  return head(p, lang, 'languages', t.languages, d) + `<clipPath id="barclip"><rect x="${X0}" y="122" width="${W}" height="14" rx="7"/></clipPath>\n<g clip-path="url(#barclip)"><rect x="${X0}" y="122" width="${W}" height="14" fill="${p.stroke}"/>\n${bar}</g>\n` + legend;
};

const streakBody = (p, lang, d) => {
  const t = T[lang], s = d.streak;
  const cells = [
    { v: fmtNum(lang, s.totalContributions), label: t.total, sub: `${t.since} ${fmtDate(lang, s.since)}` },
    { v: `${s.current.length}`, unit: t.days(s.current.length), label: t.current, sub: fmtRange(lang, s.current.start, s.current.end) },
    { v: `${s.longest.length}`, unit: t.days(s.longest.length), label: t.longest, sub: fmtRange(lang, s.longest.start, s.longest.end) },
  ];
  return head(p, lang, 'streak', t.streak, d) + columns(p, 3, (i, x) => {
    const c = cells[i];
    // L'unité suit le chiffre : largeur estimée (≈ 26 px par chiffre de 46 px).
    const u = c.unit ? `<text x="${(x + c.v.length * 26 + 8).toFixed(1)}" y="172" font-size="20" font-weight="700" fill="${p.sub}">${esc(c.unit)}</text>\n` : '';
    return big(x, 172, c.v) + u + small(x, 196, c.label, p, 18) + `<text class="mono" x="${x.toFixed(1)}" y="220" font-size="14" fill="${p.sub}">${esc(c.sub)}</text>\n`;
  }, 128, 226);
};

const BODIES = { overview: overviewBody, languages: languagesBody, streak: streakBody };
function generate() {
  if (!existsSync(FILE)) { console.log(`ERREUR : ${FILE} absent (lancer node tools/gen-stats.mjs --fetch)`); process.exit(1); }
  const data = JSON.parse(readFileSync(FILE, 'utf8'));
  const check = process.argv.includes('--check');
  let bad = 0, n = 0;
  for (const [kind, body] of Object.entries(BODIES)) for (const theme of ['light', 'dark']) for (const lang of ['en', 'fr']) {
    const p = PAL[theme], t = T[lang];
    const out = frame(p, { h: H, title: t[kind], label: `${t[kind]}. ${data.user}`, body: body(p, lang, data) });
    const f = join(ASSETS, `stats-${kind}-${theme}-${lang}.svg`);
    n++;
    if (!check) writeFileSync(f, out);
    else if (!existsSync(f) || readFileSync(f, 'utf8') !== out) { console.log(`ERREUR : ${f} n'est pas à jour (relancer node tools/gen-stats.mjs)`); bad++; }
  }
  console.log(check ? `${n - bad}/${n} bannières à jour` : `${n} bannières écrites`);
  process.exit(bad ? 1 : 0);
}

if (process.argv.includes('--fetch')) {
  const old = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {};
  const data = { user: USER, fetched: new Date().toISOString().slice(0, 10) };
  let failed = 0;
  for (const [key, fn] of [['overview', overview], ['languages', languages], ['streak', streak]]) {
    try { data[key] = await fn(); } catch (e) {
      failed++; console.log(`AVERTISSEMENT : source « ${key} » indisponible (${e.message})`);
      if (old[key]) data[key] = old[key]; else { console.log(`ERREUR : aucune valeur de repli pour « ${key} »`); process.exit(1); }
    }
  }
  if (failed) data.fetched = old.fetched ?? data.fetched; // la date ne ment pas : au moins une source est ancienne
  writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n');
  console.log(`stats-data.json écrit (${failed} source(s) de repli)`);
} else {
  generate();
}
