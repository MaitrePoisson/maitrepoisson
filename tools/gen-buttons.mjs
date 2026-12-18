// Génère les boutons pilule texte seul de assets/ (même gabarit que btn-youtube.svg) : node tools/gen-buttons.mjs [--check]
// --check : n'écrit rien, échoue si un fichier diffère de ce que le script produit.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const H = 44; // pastilles texte seul, blanc sur couleur sobre (contraste >= 4,5), lisibles sur fond clair comme sombre
const BUTTONS = [
  { id: 'discord', label: 'Discord · maitrepoisson', aria: 'Discord : maitrepoisson', fill: '#4a56b8' },
  // Pastilles de langue : petites et discrètes (contour fin, fond transparent, gris moyen lisible en clair comme en sombre).
  { id: 'lang-fr', label: 'French version', aria: 'Read this page in French', small: true },
  { id: 'lang-en', label: 'Version anglaise', aria: 'Lire cette page en anglais', small: true },
];

// shortcut: largeur estimée à 8,4 px par caractère en 15 px gras ; revoir si un libellé long déborde.
const width = ({ label, small }) => Math.round([...label].length * (small ? 6.4 : 8.4) + (small ? 26 : 48));
const svg = (b) => { const { label, aria, fill, small } = b; const W = width(b); if (small) return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="24" viewBox="0 0 ${W} 24" role="img" aria-label="${aria}">
<style>.t{font-family:'Segoe UI',system-ui,-apple-system,Helvetica,Arial,sans-serif;font-size:12px;font-weight:600;fill:#66758c}</style>
<rect x=".75" y=".75" width="${W - 1.5}" height="22.5" rx="11.25" fill="none" stroke="#66758c" stroke-opacity=".55" stroke-width="1.5"/>
<text class="t" x="${W / 2}" y="16" text-anchor="middle">${label}</text>
</svg>
`; return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria}">
<style>.t{font-family:'Segoe UI',system-ui,-apple-system,Helvetica,Arial,sans-serif;font-size:15px;font-weight:700;fill:#fff}</style>
<rect width="${W}" height="${H}" rx="22" fill="${fill}"/>
<text class="t" x="${W / 2}" y="27.5" text-anchor="middle">${label}</text>
</svg>
`; };

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const check = process.argv.includes('--check');
let bad = 0;
for (const b of BUTTONS) {
  const f = join(dir, `btn-${b.id}.svg`);
  if (!check) writeFileSync(f, svg(b));
  else if (!existsSync(f) || readFileSync(f, 'utf8') !== svg(b)) { console.log(`ERREUR : ${f} n'est pas à jour (relancer node tools/gen-buttons.mjs)`); bad++; }
}
process.exit(bad ? 1 : 0);
