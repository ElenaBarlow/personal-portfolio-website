import fs from 'node:fs';
import path from 'node:path';

const OUT = path.dirname(new URL(import.meta.url).pathname.replace(/^\//, ''));
const dir = path.join(OUT, 'candidates');
fs.mkdirSync(dir, { recursive: true });

const COLOR = { fire: '#e8590c', water: '#007a9c' };
const PAGE = { fire: '#090403', water: '#eaf7fb' };

// Every mark is one filled silhouette on a 64 grid, built from the same parts:
// a body, one flick on the left, and a cut-out in the lower half.
const CORE = 'M31 30C35 36 39 40 39 45C39 50 36 53 32 53C28 53 25 50 25 45C25 40 28 36 31 30Z';
const MARKS = {
  A: {
    name: 'A  Ember / Drop',
    note: 'One body, one inner shape. Fire is a three-tongue flame, water is a leaning drop; both carry the identical teardrop cut-out in the same place.',
    fire: `<path fill-rule="evenodd" d="M32 2C34 12 45 17 47 30C48 25 50 22 52 20C56 30 57 40 53 49C49 57 41 61 32 61C22 61 14 57 11 48C8 40 9 32 14 24C16 28 17 30 20 31C19 20 26 12 32 2Z ${CORE}"/>`,
    water: `<path fill-rule="evenodd" d="M33 2C40 16 52 26 52 41C52 53 43 61 32 61C21 61 12 53 12 41C12 31 18 24 24 17C28 12 31 8 33 2Z ${CORE}"/>`,
  },
  B: {
    name: 'B  E tongues',
    note: 'An E made of a spine and three bars. Fire bars end in rising points; water bars carry a wave along the top edge. Same spine, same bar weights.',
    fire: `<path d="M8 10Q8 6 12 6H20V58H12Q8 58 8 54Z M20 6H44C49 6 52 3 54 0C57 6 58 12 55 18H20Z M20 26H38C42 26 45 23 47 20C50 26 51 32 48 38H20Z M20 46H44C49 46 52 43 54 40C57 46 58 52 55 58H20Z"/>`,
    water: `<path d="M8 10Q8 6 12 6H20V58H12Q8 58 8 54Z M20 8H30C34 8 36 4 41 4C46 4 47 8 52 8C56 8 58 10 58 13C58 16 56 18 52 18H20Z M20 28H28C31 28 33 24 37 24C41 24 42 28 46 28C50 28 52 30 52 33C52 36 50 38 46 38H20Z M20 48H30C34 48 36 44 41 44C46 44 47 48 52 48C56 48 58 50 58 53C58 56 56 58 52 58H20Z"/>`,
  },
  C: {
    name: 'C  Badge with cut-out E',
    note: 'A solid squircle badge with a negative-space E. Fire cuts the bar ends on a rising slant; water rounds them. The badge is identical in both.',
    fire: `<path fill-rule="evenodd" d="M18 4H46Q60 4 60 18V46Q60 60 46 60H18Q4 60 4 46V18Q4 4 18 4Z M18 16H50L44 23H25V29H41L37 36H25V41H50L44 48H18Z"/>`,
    water: `<path fill-rule="evenodd" d="M18 4H46Q60 4 60 18V46Q60 60 46 60H18Q4 60 4 46V18Q4 4 18 4Z M21.5 16H46Q51 16 51 19.5T46 23H25V29H40Q44 29 44 32.5T40 36H25V41H46Q51 41 51 44.5T46 48H21.5Q18 48 18 44.5V19.5Q18 16 21.5 16Z"/>`,
  },
};

const svg = (theme, key, size, color, bg) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64" fill="${color}">${bg ? `<rect width="64" height="64" fill="${bg}"/>` : ''}${MARKS[key][theme]}</svg>`;

for (const theme of ['fire', 'water']) {
  for (const key of Object.keys(MARKS)) {
    fs.writeFileSync(path.join(dir, `${theme}-${key}.svg`), svg(theme, key, 512, COLOR[theme]));
  }
  const sizes = [16, 32, 64, 512];
  const surfaces = [['page background', PAGE[theme]], ['white', '#ffffff']];
  let html = `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#777;font:13px Segoe UI,Arial,sans-serif;color:#111"><div style="padding:16px 20px"><b style="font-size:18px">${theme.toUpperCase()} - three directions, real pixel sizes</b><br>One colour (${COLOR[theme]}). Columns: 16, 32, 64, 512 px on the page background, then the same on white.</div>`;
  for (const key of Object.keys(MARKS)) {
    html += `<div style="padding:0 20px 8px"><b>${MARKS[key].name}</b> - ${MARKS[key].note}</div><div style="display:flex;gap:0;margin-bottom:18px;padding:0 20px">`;
    for (const [label, bg] of surfaces) {
      html += `<div style="background:${bg};padding:16px;display:flex;align-items:flex-end;gap:18px">`;
      for (const size of sizes) html += `<div style="text-align:center;color:${bg === '#ffffff' || theme === 'water' ? '#444' : '#bbb'};font-size:11px">${svg(theme, key, size, COLOR[theme])}<div>${size}</div></div>`;
      html += `<div style="color:${bg === '#ffffff' || theme === 'water' ? '#444' : '#bbb'};font-size:11px;align-self:flex-start">${label}</div></div>`;
    }
    html += '</div>';
  }
  html += '</body>';
  fs.writeFileSync(path.join(OUT, `sheet-${theme}.html`), html);
}

// Sibling check: fire on its dark page beside water on its light page, per direction.
let fam = `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#777;font:13px Segoe UI,Arial,sans-serif;padding:20px;color:#111"><b style="font-size:18px">Family check - fire and water, same direction side by side (160px)</b><div style="display:flex;gap:28px;margin-top:14px">`;
for (const key of Object.keys(MARKS)) {
  fam += `<div><div style="margin-bottom:6px"><b>${MARKS[key].name}</b></div><div style="display:flex"><div style="background:${PAGE.fire};padding:16px">${svg('fire', key, 160, COLOR.fire)}</div><div style="background:${PAGE.water};padding:16px">${svg('water', key, 160, COLOR.water)}</div></div></div>`;
}
fam += '</div></body>';
fs.writeFileSync(path.join(OUT, 'sheet-family.html'), fam);
console.log('built', OUT);
