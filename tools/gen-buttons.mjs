// Génère les boutons pilule texte seul de assets/ (même gabarit que btn-youtube.svg) : node tools/gen-buttons.mjs [--check]
// --check : n'écrit rien, échoue si un fichier diffère de ce que le script produit.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const W = 170, H = 44; // largeur fixe : texte centré, lisible sur fond clair comme sombre (blanc sur couleur, contraste >= 4,5)
const BUTTONS = [
  { id: 'github', label: 'GitHub', aria: 'Mon profil GitHub', fill: '#3b6fe0' },
  { id: 'email', label: 'E-mail', aria: 'Mon adresse e-mail', fill: '#0b7d69' },
  { id: 'linkedin', label: 'LinkedIn', aria: 'Mon profil LinkedIn', fill: '#2f5fc4' },
  { id: 'portfolio', label: 'Portfolio', aria: 'Mon portfolio', fill: '#4b5563' },
];

const svg = ({ label, aria, fill }) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria}">
<style>.t{font-family:'Segoe UI',system-ui,-apple-system,Helvetica,Arial,sans-serif;font-size:15px;font-weight:700;fill:#fff}</style>
<rect width="${W}" height="${H}" rx="22" fill="${fill}"/>
<text class="t" x="${W / 2}" y="27.5" text-anchor="middle">${label}</text>
</svg>
`;

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const check = process.argv.includes('--check');
let bad = 0;
for (const b of BUTTONS) {
  const f = join(dir, `btn-${b.id}.svg`);
  if (!check) writeFileSync(f, svg(b));
  else if (!existsSync(f) || readFileSync(f, 'utf8') !== svg(b)) { console.log(`ERREUR : ${f} n'est pas à jour (relancer node tools/gen-buttons.mjs)`); bad++; }
}
process.exit(bad ? 1 : 0);
