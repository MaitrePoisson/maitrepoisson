// Cadre commun des bannières 1200 px (gen-banners.mjs, gen-stats.mjs) : fond dégradé, bord rx 24, points, lueur, polices, palette relevée dans header-v2-*.svg.
export const PAL = {
  light: { bg: ['#f7f9fc', '#eaf0f8'], stroke: '#d0d9e4', dots: '#d6dfeb', glow: '#2c5be0', glowOp: 0.16, ttl: ['#0f1722', '#2c5be0'], ink: '#0f1722', sub: '#546273', acc: '#0e9f82' },
  dark: { bg: ['#0b0f14', '#111923'], stroke: '#202b38', dots: '#1b2531', glow: '#5b8cff', glowOp: 0.22, ttl: ['#f0f6fc', '#5b8cff'], ink: '#f0f6fc', sub: '#9aa7b6', acc: '#7ce3c9' },
};
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const frame = (p, { h = 200, title, label, body }) => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${h}" viewBox="0 0 1200 ${h}" role="img" aria-label="${esc(label)}">
<title>${esc(title)}</title>
<style>text{font-family:'Segoe UI',system-ui,-apple-system,Helvetica,Arial,sans-serif}.mono{font-family:ui-monospace,'SF Mono','Cascadia Code',Menlo,Consolas,monospace}.breathe{animation:breathe 5s ease-in-out infinite alternate}@keyframes breathe{from{opacity:.55}to{opacity:1}}</style>
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.bg[0]}"/><stop offset="1" stop-color="${p.bg[1]}"/></linearGradient>
<clipPath id="clip"><rect x=".5" y=".5" width="1199" height="${h - 1}" rx="24"/></clipPath>
<pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="${p.dots}"/></pattern>
<radialGradient id="fadeG" cx="0.3" cy="0.4" r=".7"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<mask id="fade"><rect width="1200" height="${h}" fill="url(#fadeG)"/></mask>
<radialGradient id="glow" cx="0.72" cy="1.05" r="0.7"><stop offset="0" stop-color="${p.glow}" stop-opacity="${p.glowOp}"/><stop offset="1" stop-color="${p.glow}" stop-opacity="0"/></radialGradient>
<linearGradient id="ttl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${p.ttl[0]}"/><stop offset="1" stop-color="${p.ttl[1]}"/></linearGradient>
</defs>
<rect x=".5" y=".5" width="1199" height="${h - 1}" rx="24" fill="url(#bg)" stroke="${p.stroke}"/>
<g clip-path="url(#clip)">
<rect width="1200" height="${h}" fill="url(#dots)" mask="url(#fade)"/>
<rect width="1200" height="${h}" fill="url(#glow)" class="breathe"/>
</g>
${body}</svg>
`;
