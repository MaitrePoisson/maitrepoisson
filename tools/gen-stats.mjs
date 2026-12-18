// Statistiques GitHub du profil : node tools/gen-stats.mjs --fetch
// --fetch : interroge les mêmes services publics que les anciennes cartes (sans jeton) et écrit assets/stats-data.json.
// Si une source est indisponible, ses valeurs actuelles du JSON sont conservées (avertissement) ; rien d'autre n'est écrit.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const USER = 'MaitrePoisson';
const FILE = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'stats-data.json');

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
  console.log('Usage : node tools/gen-stats.mjs --fetch');
}
