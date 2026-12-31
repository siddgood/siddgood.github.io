// Draws the Bay Area panorama on the home page.
// Run `node scripts/draw-bay.mjs` to rebuild src/assets/bay-panorama.svg after changing it.
import { writeFileSync } from 'node:fs';

const W = 712, H = 158, Y = 122; // Y is the waterline
const n = (v) => String(+(+v).toFixed(1));
let seed = 11;
const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const out = [];
const add = (s) => out.push(s);

// Lines: outlines are heavier than detail. Shapes are filled with the page color so they hide what is behind them.
const path = (d, w = 1.1, o = 1, extra = '') => add(`<path d="${d}" stroke-width="${w}"${o < 1 ? ` opacity="${o}"` : ''}${extra}/>`);
const solid = (d, w = 1.1, tint = 0) => {
  path(d, w, 1, ' class="paper"');
  if (tint) add(`<path d="${d}" class="ink" opacity="${tint}"/>`);
};
const fine = (d, o = 0.55, w = 0.55) => path(d, w, o);
const poly = (...p) => `M${p.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}`;
const box = (x, y, w, h) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`;
const dots = (list, cls, o) => list.length && add(`<path d="${list.join('')}" class="${cls}"${o ? ` opacity="${o}"` : ''}/>`);

// ---------- pieces ----------
function windows(x, y, w, h, kind, dx = 3.2, dy = 4) {
  if (kind === 'rows') { let d = ''; for (let j = y + 3; j < y + h - 1; j += 3) d += `M${n(x + 1.5)} ${n(j)}h${n(w - 3)}`; fine(d); }
  if (kind === 'cols') { let d = ''; for (let i = x + 2.2; i < x + w - 1; i += 2.2) d += `M${n(i)} ${n(y + 2.5)}V${n(y + h - 2)}`; fine(d); }
  if (kind === 'grid') {
    const cols = Math.max(1, Math.floor((w - 2) / dx)), pad = (w - cols * dx + dx - 1.7) / 2;
    const dim = [], lit = [];
    for (let j = y + 3; j < y + h - 3; j += dy) for (let i = 0; i < cols; i++) (rand() < 0.35 ? lit : dim).push(box(x + pad + i * dx, j, 1.7, 2.1));
    dots(dim, 'ink', 0.4); dots(lit, 'ink lit');
  } else {
    const lit = [];
    for (let j = y + 3.6; j < y + h - 3; j += 3) if (rand() < 0.5) lit.push(box(x + 2 + rand() * (w - 6), j, 2.2, 1.6));
    dots(lit, 'ink night');
  }
}
function building(x, w, h, { side = 3, kind = 'grid', base = Y } = {}) {
  const y = base - h;
  if (side) solid(poly([x + w, y], [x + w + side, y + 1.6], [x + w + side, base], [x + w, base]) + 'z', 0.9, 0.3);
  solid(box(x, y, w, h));
  windows(x, y, w, h, kind);
}
function tree(x, y, k = 1, kind = 'round') {
  if (kind === 'round') {
    path(`M${n(x)} ${n(y)}v${n(-4 * k)}`, 0.8);
    solid(`M${n(x - 3.4 * k)} ${n(y - 4 * k)}c${n(-2.4 * k)} ${n(-2 * k)} ${n(-1 * k)} ${n(-5 * k)} ${n(1.2 * k)} ${n(-4.8 * k)}c${n(0.8 * k)} ${n(-3 * k)} ${n(4 * k)} ${n(-3 * k)} ${n(4.6 * k)} 0c${n(2.6 * k)} 0 ${n(3.2 * k)} ${n(3.4 * k)} ${n(1 * k)} ${n(4.8 * k)}z`, 0.8, 0.16);
  } else if (kind === 'cypress') {
    solid(`M${n(x)} ${n(y - 13 * k)}c${n(2.4 * k)} ${n(4 * k)} ${n(2.4 * k)} ${n(9 * k)} 0 ${n(13 * k)}c${n(-2.4 * k)} ${n(-4 * k)} ${n(-2.4 * k)} ${n(-9 * k)} 0 ${n(-13 * k)}z`, 0.8, 0.35);
  } else {
    solid(poly([x - 3 * k, y - 1.5 * k], [x, y - 11 * k], [x + 3 * k, y - 1.5 * k]) + 'z', 0.8, 0.35);
    path(`M${n(x)} ${n(y)}v${n(-1.5 * k)}`, 0.8);
  }
}
function house(x, y, w = 6, h = 5) {
  solid(poly([x, y], [x, y - h], [x + w / 2, y - h - 3.4], [x + w, y - h], [x + w, y]) + 'z', 0.8);
  dots([box(x + w / 2 - 0.8, y - h + 1.2, 1.6, 1.7)], 'ink lit');
}
function victorian(x, y, h = 13) { // one of the Painted Ladies
  const w = 8;
  solid(poly([x, y], [x, y - h], [x + w / 2, y - h - 6], [x + w, y - h], [x + w, y]) + 'z', 0.9);
  fine(`M${x} ${y - h}h${w}M${x} ${y - h + 6}h${w}M${n(x + 1.4)} ${y}v${n(-h + 6)}h3.4v${n(h - 6)}`, 0.8);
  dots([box(x + 1.5, y - h + 1.6, 1.3, 2.8), box(x + 3.4, y - h + 1.6, 1.3, 2.8), box(x + 5.6, y - h + 1.6, 1.3, 2.8), box(x + 2.4, y - h + 7.6, 1.4, 2.6)], 'ink lit');
  dots([box(x + 5.6, y - 4, 1.6, 4)], 'ink', 0.8);
  add(`<circle cx="${x + w / 2}" cy="${n(y - h - 2.2)}" r=".9" class="ink"/>`);
}
const curve = (x1, y1, x2, y2, sag, steps = 28) => (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + sag * 4 * t * (1 - t)];
function cable(c, deck, hangers, w = 1.1) {
  path(poly(...Array.from({ length: 29 }, (_, i) => c(i / 28))), w);
  let d = '';
  for (let i = 1; i < hangers; i++) { const [x, y] = c(i / hangers); if (y < deck - 1) d += `M${n(x)} ${n(y)}V${n(deck)}`; }
  fine(d, 0.6, 0.5);
}
function truss(x1, x2, y, depth, step) {
  let d = `M${x1} ${y + depth}`;
  for (let x = x1, i = 0; x < x2; x += step, i++) d += `L${n(Math.min(x + step, x2))} ${i % 2 ? y + depth : y}`;
  fine(d, 0.7, 0.5);
  path(`M${x1} ${y}H${x2}M${x1} ${y + depth}H${x2}`, 0.9);
}
function fog(x, y, w, h) { // a low bank of fog: one soft swell with wisps trailing off both ends
  const p = (a, b) => `${n(x + a * w)} ${n(y - b * h)}`;
  const crest = `M${p(0, 0)}C${p(0.08, 0.1)} ${p(0.1, 0.62)} ${p(0.2, 0.55)}C${p(0.26, 1.15)} ${p(0.42, 1.2)} ${p(0.5, 0.72)}C${p(0.58, 1)} ${p(0.7, 0.9)} ${p(0.74, 0.45)}C${p(0.84, 0.55)} ${p(0.9, 0.1)} ${p(1, 0)}`;
  add(`<path d="${crest}z" class="paper-only"/>`);
  path(crest, 0.8);
  path(`M${p(-0.14, 0)}H${n(x + w * 0.62)}M${p(0.68, 0)}H${n(x + w * 1.12)}M${p(0.08, -0.32)}H${n(x + w * 0.4)}M${p(0.46, -0.32)}H${n(x + w * 0.94)}M${p(0.3, 0.42)}q${n(w * 0.07)} ${n(-h * 0.3)} ${n(w * 0.14)} 0`, 0.7, 0.7);
}
function sailboat(x, y, k = 1, flip = 1) {
  const p = (a, b) => [x + a * k * flip, y + b * k];
  solid(poly(p(0, -2), p(0, -20), p(10, -3)) + 'z', 0.9);
  solid(poly(p(-1.5, -3), p(-1.5, -17), p(-8, -3)) + 'z', 0.9, 0.2);
  fine(poly(p(0, -8), p(6.6, -8)) + poly(p(0, -13), p(4, -13)), 0.6);
  solid(poly(p(-10, -1), p(12, -1), p(8, 3), p(-7, 3)) + 'z', 0.9, 0.35);
}

// ---------- sky ----------
add('<g class="sun"><circle cx="556" cy="24" r="9.5" stroke-width="1.1"/>');
{ let d = ''; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, r = i % 2 ? 15.5 : 17.5; d += poly([556 + 12.5 * Math.cos(a), 24 + 12.5 * Math.sin(a)], [556 + r * Math.cos(a), 24 + r * Math.sin(a)]); } path(d, 0.9); }
add('</g><g class="moon"><path d="M560 14.5a10 10 0 1 0 6.5 13.5a8.4 8.4 0 0 1 -6.5 -13.5z" class="ink"/>');
[[232, 16], [270, 30], [40, 22], [120, 12], [470, 14], [500, 34], [610, 18], [648, 34], [690, 14], [205, 38], [420, 26], [16, 46]].forEach(([x, y], i) => { const r = i % 3 ? 1.3 : 2.2; path(`M${n(x - r)} ${y}h${n(2 * r)}M${x} ${n(y - r)}v${n(2 * r)}`, 0.8, 0.8); });
add('</g>');
[[216, 30, 1], [227, 24, 0.8], [206, 22, 0.7], [476, 40, 0.9], [487, 46, 0.7]].forEach(([x, y, k]) => path(`M${n(x - 5 * k)} ${n(y - 1)}q${n(3 * k)} ${n(-3 * k)} ${n(5 * k)} ${n(1.4 * k)}q${n(2 * k)} ${n(-4.4 * k)} ${n(5 * k)} ${n(-1.4 * k)}`, 0.9));
fine('M598 40h22m4 0h9M606 43h16M448 22h14m4 0h20M456 25h18', 0.6, 0.8);

// ---------- Marin Headlands ----------
solid(`M-3 ${Y - 38}C12 ${Y - 50} 24 ${Y - 50} 34 ${Y - 40}S56 ${Y - 20} 70 ${Y - 14}L84 ${Y}H-3z`, 1.1);
fine(`M2 ${Y - 34}C14 ${Y - 43} 22 ${Y - 43} 31 ${Y - 34}M8 ${Y - 30}C18 ${Y - 35} 24 ${Y - 32} 30 ${Y - 26}M36 ${Y - 34}C42 ${Y - 28} 50 ${Y - 22} 60 ${Y - 16}M20 ${Y - 47}C19 ${Y - 40} 23 ${Y - 34} 20 ${Y - 26}M30 ${Y - 42}C30 ${Y - 36} 36 ${Y - 30} 36 ${Y - 24}`, 0.6);
solid(`M-3 ${Y - 18}C10 ${Y - 28} 24 ${Y - 26} 34 ${Y - 16}S50 ${Y - 6} 58 ${Y}H-3z`, 1, 0.1);
fine(`M4 ${Y - 14}C14 ${Y - 20} 22 ${Y - 18} 30 ${Y - 10}M14 ${Y - 22}C15 ${Y - 16} 12 ${Y - 10} 16 ${Y - 4}M26 ${Y - 20}C26 ${Y - 14} 30 ${Y - 8} 30 ${Y - 3}M38 ${Y - 11}l4 8M46 ${Y - 6}l3 4`, 0.6);
// lighthouse on the point
solid(poly([4, Y - 23], [5, Y - 33], [9, Y - 33], [10, Y - 23]) + 'z', 0.9);
solid(box(4.8, Y - 36.5, 4.4, 3.5), 0.9, 0.5); path(poly([4, Y - 36.5], [7, Y - 40], [10, Y - 36.5]), 0.9); fine(`M4.6 ${Y - 28}h4.8`, 0.9);
add(`<path d="M10 ${Y - 35}L34 ${Y - 42}V${Y - 30}z" class="ink night" style="--night:.22"/>`);

// ---------- Alcatraz, seen through the bridge ----------
fine(`M96 ${Y - 5}C120 ${Y - 13} 132 ${Y - 9} 152 ${Y - 6}`, 0.35);
solid(`M100 ${Y}c2 -5 6 -6 10 -7h26c5 1 8 4 10 7z`, 0.9, 0.12);
solid(box(114, Y - 12.5, 16, 5.5), 0.8); dots([115.6, 118.6, 121.6, 124.6, 127.2].map((x) => box(x, Y - 10.8, 1.2, 1.8)), 'ink', 0.7);
solid(box(132, Y - 18, 2, 11), 0.8); dots([box(131.6, Y - 20, 2.8, 2)], 'ink'); solid(box(106.5, Y - 10, 5, 3), 0.7);

// ---------- Golden Gate Bridge ----------
const deck = Y - 27, top = Y - 96, T1 = 74, T2 = 168;
// Fort Point arch and the south approach
solid(`M206 ${Y}C214 ${Y - 14} 226 ${Y - 20} 240 ${Y - 20}S262 ${Y - 10} 270 ${Y}z`, 1);
path(`M184 ${Y}Q197 ${Y - 36} 210 ${Y}`, 1); fine([188, 192, 197, 202, 206].map((x) => `M${x} ${deck + 5}V${n(Y - 18 + ((x - 197) ** 2) / 9.5)}`).join(''), 0.8);
solid(box(191, Y - 6, 12, 6), 0.8); dots([192.6, 195.4, 198.2, 200.8].map((x) => box(x, Y - 4.4, 1.2, 1.7)), 'ink', 0.7);
truss(30, 226, deck, 4.5, 4.5);
for (const [a, b, c, d, sag, hang] of [[T1, top, T2, top, 66, 27], [T1, top, 32, deck, 9, 11], [T2, top, 216, deck, 10, 13]]) {
  cable(curve(a, b, c, d, sag), deck, hang, 1.2);
  path(poly(...Array.from({ length: 29 }, (_, i) => { const [x, y] = curve(a, b, c, d, sag)(i / 28); return [x + 1, y + 1.7]; })), 0.5, 0.55);
}
for (const x of [T1, T2]) {
  solid(box(x - 8, Y - 4, 16, 5), 1, 0.35); // pier
  const steps = [[Y - 4, 6.2, 3], [deck - 12, 5.6, 2.7], [deck - 31, 5, 2.4], [deck - 50, 4.4, 2.1]];
  steps.forEach(([y, half, leg], i) => {
    const up = i < 3 ? steps[i + 1][0] : top;
    for (const s of [-1, 1]) { const l = s < 0 ? x - half : x + half - leg; solid(box(l, up, leg, y - up), 0.8, 0.45); }
    solid(box(x - half + leg, up, 2 * (half - leg), 4), 0.8, 0.3); // strut
    fine(`M${n(x - 1)} ${n(up + 0.8)}v2.4M${n(x + 1)} ${n(up + 0.8)}v2.4`, 0.8);
  });
  const l = x - 3.2, r = x + 3.2;
  path(poly([l, Y - 5], [r, Y - 13], [l, Y - 21]) + poly([r, Y - 5], [l, Y - 13], [r, Y - 21]) + `M${l} ${Y - 13}H${r}`, 0.7);
  path(`M${n(x - 4.4)} ${top}V${top - 2.4}h2.1v2.4M${n(x + 2.3)} ${top}v-2.4h2.1v2.4M${x} ${top}v-3`, 0.8);
  add(`<circle cx="${x}" cy="${top - 4}" r="1.1" class="ink night"/>`);
}
fog(14, Y - 33, 50, 11); fog(56, Y - 13, 52, 10);

// ---------- Presidio, Palace of Fine Arts, Sutro Tower ----------
solid(`M244 ${Y}C252 ${Y - 26} 262 ${Y - 44} 276 ${Y - 47}S300 ${Y - 40} 316 ${Y - 24}V${Y}z`, 1);
fine(`M256 ${Y - 28}C264 ${Y - 39} 272 ${Y - 42} 282 ${Y - 40}M288 ${Y - 42}C294 ${Y - 38} 300 ${Y - 34} 306 ${Y - 28}M264 ${Y - 32}C270 ${Y - 36} 276 ${Y - 36} 282 ${Y - 32}`, 0.55);
{ const b = Y - 46, x = 272; // Sutro Tower
  path(`M${x - 5} ${b}C${x - 2.4} ${b - 14} ${x - 2.4} ${b - 20} ${x - 4.4} ${b - 40}M${x + 5} ${b}C${x + 2.4} ${b - 14} ${x + 2.4} ${b - 20} ${x + 4.4} ${b - 40}M${x} ${b}V${b - 38}`, 0.9);
  path(`M${x - 4.2} ${b - 7}h8.4M${x - 3} ${b - 15}h6M${x - 3} ${b - 23}h6M${x - 3.8} ${b - 31}h7.6`, 0.9);
  fine(`M${x - 3.6} ${b - 7}l6.4 -8M${x + 3.6} ${b - 7}l-6.4 -8M${x - 2.8} ${b - 15}l5.6 -8M${x + 2.8} ${b - 15}l-5.6 -8M${x - 2.8} ${b - 23}l6.4 -8M${x + 2.8} ${b - 23}l-6.4 -8`, 0.8);
  dots([`M${x - 5.2} ${b - 40}a.9 .9 0 1 0 1.8 0a.9 .9 0 1 0 -1.8 0z`, `M${x + 3.5} ${b - 40}a.9 .9 0 1 0 1.8 0a.9 .9 0 1 0 -1.8 0z`], 'ink night'); }
[[212, 0.75], [217, 0.9], [262, 0.8]].forEach(([x, k]) => tree(x, Y - (x < 215 ? 7 : x < 230 ? 11 : 20), k, 'pine'));
{ const x = 238, y = Y; // the Palace's dome and colonnade
  solid(box(x - 21, y - 11, 42, 2.4), 0.8);
  for (const c of [-20, -16, -12, 11, 15, 19]) solid(box(x + c, y - 8.6, 1.5, 8.6), 0.6);
  solid(box(x - 8, y - 15, 16, 15), 0.9); path(`M${x - 5.6} ${y}v-8a2 2.4 0 0 1 4 0v8M${x + 1.6} ${y}v-8a2 2.4 0 0 1 4 0v8`, 0.7);
  solid(box(x - 9, y - 17.4, 18, 2.4), 0.8); solid(`M${x - 7.4} ${y - 17.4}C${x - 7.4} ${y - 29} ${x + 7.4} ${y - 29} ${x + 7.4} ${y - 17.4}z`, 1, 0.2);
  fine(`M${x} ${y - 26}v8.4M${x - 3.6} ${y - 24.6}q-1.4 3 -1.2 7M${x + 3.6} ${y - 24.6}q1.4 3 1.2 7`, 0.8); }
[[256, Y, 1, 'round'], [250, Y - 27 + 20, 0.7, 'pine']].forEach((t) => tree(...t));
// a row of Victorians climbing the hill
[[262, Y - 8], [270, Y - 10], [278, Y - 12]].forEach(([x, y]) => victorian(x, y));
[[258, 1], [266, 0.9], [274, 1], [283, 0.85]].forEach(([x, k]) => tree(x, Y, k));

// ---------- San Francisco: back row ----------
building(318, 9, 48, { kind: 'cols' }); building(349, 11, 60, { kind: 'rows' }); building(377, 10, 66, { kind: 'cols' });
building(408, 10, 57, { kind: 'grid' }); building(426, 9, 45, { kind: 'rows' }); building(306, 9, 34, { kind: 'grid', side: 2 });
// 555 California, with its bay windows
building(330, 14, 64, { kind: 'cols', side: 4 }); fine([12, 24, 36, 48].map((j) => `M330 ${Y - j}h14`).join(''), 0.9);
// Salesforce Tower
{ const x = 389, w = 17, t = Y - 97;
  const shape = `M${x} ${Y}V${t + 30}C${x} ${t + 12} ${x + 2.6} ${t + 1.5} ${x + 6} ${t}H${x + w - 6}C${x + w - 2.6} ${t + 1.5} ${x + w} ${t + 12} ${x + w} ${t + 30}V${Y}z`;
  solid(shape, 1.2); let d = ''; for (let j = t + 13; j < Y; j += 3) { const inset = j < t + 30 ? 3.4 * ((t + 30 - j) / 30) ** 2 * 1.6 : 0; d += `M${n(x + 0.8 + inset)} ${n(j)}H${n(x + w - 0.8 - inset)}`; } fine(d, 0.5);
  fine(`M${x + 5.6} ${t + 0.8}V${Y}M${x + 11.4} ${t + 0.8}V${Y}M${x + 8.5} ${t + 0.4}v11`, 0.7);
  add(`<path d="M${x + 1.8} ${t + 11}C${x + 3} ${t + 4} ${x + 4.6} ${t + 1} ${x + 6} ${t}H${x + w - 6}C${x + w - 4.6} ${t + 1} ${x + w - 3} ${t + 4} ${x + w - 1.8} ${t + 11}z" class="ink crown"/>`);
  add(`<path d="M${x + 11.4} ${t + 1}C${x + w - 1.5} ${t + 6} ${x + w} ${t + 20} ${x + w} ${t + 30}V${Y}H${x + 11.4}z" class="ink" opacity=".2"/>`); }
// 181 Fremont
solid(poly([417, Y], [418.4, Y - 74], [425, Y - 79], [427, Y]) + 'z', 1.1); path(`M424.6 ${Y - 79}v-10`, 0.9);
fine(poly([417.4, Y - 8], [426.4, Y - 24], [417.8, Y - 40], [426, Y - 56], [418.3, Y - 70]) + poly([426.8, Y - 8], [417.6, Y - 24], [426.2, Y - 40], [418, Y - 56], [425.4, Y - 70]), 0.8, 0.6);
// Transamerica Pyramid
{ const x = 366, t = Y - 88, half = 10; const at = (h) => half * (1 - h / 88);
  solid(poly([x - half, Y], [x, t], [x + half, Y]) + 'z', 1.2); add(`<path d="${poly([x + 2.6, Y], [x, t], [x + half, Y])}z" class="ink" opacity=".22"/>`);
  let d = ''; for (let j = 7; j < 68; j += 2.8) d += `M${n(x - at(j) + 1)} ${n(Y - j)}H${n(x + at(j) - 1)}`; fine(d, 0.6);
  solid(poly([x - at(42), Y - 42], [x - at(42), Y - 68], [x - at(68), Y - 68]) + 'z', 0.7, 0.4); solid(poly([x + at(42), Y - 42], [x + at(42), Y - 68], [x + at(68), Y - 68]) + 'z', 0.7, 0.4);
  path(`M${x} ${t}v-6`, 0.8); path(poly([x - half, Y], [x - 6, Y - 6], [x - 3, Y], [x, Y - 6], [x + 3, Y], [x + 6, Y - 6], [x + half, Y]), 0.7); }

// ---------- Telegraph Hill and Coit Tower ----------
solid(`M284 ${Y}C288 ${Y - 14} 296 ${Y - 25} 304 ${Y - 26}S320 ${Y - 14} 326 ${Y}z`, 1.1);
{ const x = 304, b = Y - 25; solid(box(x - 5, b - 3, 10, 4), 0.8); solid(poly([x - 3.1, b - 3], [x - 2.7, b - 25], [x + 2.7, b - 25], [x + 3.1, b - 3]) + 'z', 1);
  fine(`M${x - 1.4} ${b - 4}v-20M${x} ${b - 4}v-20M${x + 1.4} ${b - 4}v-20`, 0.7); solid(box(x - 3.3, b - 31, 6.6, 6), 0.9);
  path(`M${x - 2} ${b - 25.4}v-3a.8 .9 0 0 1 1.6 0v3M${x + 0.5} ${b - 25.4}v-3a.8 .9 0 0 1 1.6 0v3`, 0.6); solid(box(x - 2.4, b - 33, 4.8, 2), 0.8); }
[[293, Y - 13, 0.7], [298, Y - 18, 0.75], [310, Y - 18, 0.75], [315, Y - 12, 0.7]].forEach(([x, y, k]) => tree(x, y, k));
[[288, Y - 1], [296, Y - 2], [304, Y - 1], [312, Y - 2]].forEach(([x, y]) => house(x, y, 6.4, 5));
house(300, Y - 9, 6, 4.4); house(307, Y - 9.6, 6, 4.4);

// ---------- waterfront ----------
building(322, 9, 24, { side: 2 }); building(334, 12, 31, { kind: 'rows', side: 3 }); building(350, 8, 22, { side: 2 });
building(377, 10, 30, { kind: 'grid', side: 2 }); building(391, 9, 21, { kind: 'cols', side: 2 }); building(433, 9, 27, { side: 2 }); building(445, 7, 17, { side: 2 });
{ const x = 414; // Ferry Building
  solid(box(x - 21, Y - 9, 42, 9), 1); solid(poly([x - 21, Y - 9], [x - 19, Y - 11.6], [x + 19, Y - 11.6], [x + 21, Y - 9]) + 'z', 0.8, 0.2);
  let d = ''; for (let i = -19; i < 19; i += 3.9) if (Math.abs(i + 1.2) > 4) d += `M${n(x + i)} ${Y}v-4.4a1.2 1.5 0 0 1 2.4 0v4.4`; path(d, 0.6);
  solid(box(x - 3.4, Y - 27, 6.8, 27), 1); solid(box(x - 4, Y - 28.4, 8, 1.6), 0.8); solid(box(x - 2.6, Y - 34, 5.2, 5.6), 0.8); solid(box(x - 1.8, Y - 37.6, 3.6, 3.6), 0.8);
  solid(`M${x - 1.8} ${Y - 37.6}q1.8 -4 3.6 0z`, 0.8, 0.4); path(`M${x} ${Y - 39.4}v-6l3.4 1.2l-3.4 1.2`, 0.7);
  fine(`M${x - 1.2} ${Y - 29}v-4M${x} ${Y - 29}v-4M${x + 1.2} ${Y - 29}v-4M${x - 1.6} ${Y - 5}v-10M${x + 1.6} ${Y - 5}v-10`, 0.8);
  add(`<circle cx="${x}" cy="${Y - 22.4}" r="2.4" stroke-width=".8" class="paper"/>`); path(`M${x} ${n(Y - 22.4)}v-1.6M${x} ${n(Y - 22.4)}h1.1`, 0.6); }
[[329, 0.75], [347, 0.7], [361, 0.75], [372, 0.7], [388, 0.7], [440, 0.7]].forEach(([x, k]) => tree(x, Y, k));

// ---------- Bay Bridge, west span ----------
const d2 = Y - 23, t2 = Y - 60;
truss(438, 566, d2, 4, 4);
for (const [a, b] of [[458, 490], [514, 546]]) {
  cable(curve(a, t2, b, t2, 32), d2, 12, 1); cable(curve(a, t2, a - 17, d2 - (a > 500 ? 0 : 0), 6), d2, 5, 1); cable(curve(b, t2, b + 17 - (b > 500 ? 3 : 5), d2, 6), d2, 5, 1);
  for (const x of [a, b]) {
    solid(box(x - 4.5, Y - 3, 9, 4), 0.8, 0.35);
    path(`M${x - 2.6} ${Y - 3}V${t2}M${x + 2.6} ${Y - 3}V${t2}M${n(x - 3.2)} ${t2}h6.4`, 1.1);
    let q = ''; for (let y = t2 + 1; y < Y - 10; y += 9) q += poly([x - 2.6, y], [x + 2.6, y + 9]) + poly([x + 2.6, y], [x - 2.6, y + 9]) + `M${x - 2.6} ${y + 9}h5.2`; path(q, 0.55, 0.8);
    add(`<circle cx="${x}" cy="${t2 - 2.2}" r="1" class="ink night"/>`);
  }
}
solid(poly([498.5, Y], [499.5, d2 - 5], [504.5, d2 - 5], [505.5, Y]) + 'z', 1, 0.3); // center anchorage
// Yerba Buena Island
solid(`M556 ${Y}C560 ${Y - 18} 568 ${Y - 31} 580 ${Y - 31}S600 ${Y - 14} 606 ${Y}z`, 1.1);
fine(`M564 ${Y - 14}C570 ${Y - 22} 578 ${Y - 24} 586 ${Y - 20}M572 ${Y - 8}C580 ${Y - 14} 588 ${Y - 12} 596 ${Y - 7}`, 0.6);
[[569, Y - 20, 0.7], [574, Y - 25, 0.8], [580, Y - 27, 0.85], [586, Y - 25, 0.8], [591, Y - 19, 0.75], [566, Y - 9, 0.8], [576, Y - 11, 0.8], [585, Y - 9, 0.9], [594, Y - 7, 0.8]].forEach(([x, y, k]) => tree(x, y, k));

// ---------- East Bay hills ----------
solid(`M596 ${Y}C606 ${Y - 16} 618 ${Y - 38} 638 ${Y - 44}S664 ${Y - 58} 680 ${Y - 60}S702 ${Y - 54} 716 ${Y - 58}V${Y}z`, 1.1);
fine(`M620 ${Y - 30}C630 ${Y - 38} 640 ${Y - 39} 650 ${Y - 42}M640 ${Y - 47}C644 ${Y - 40} 640 ${Y - 34} 644 ${Y - 28}M682 ${Y - 58}C688 ${Y - 50} 684 ${Y - 44} 690 ${Y - 38}M690 ${Y - 52}C698 ${Y - 48} 704 ${Y - 48} 712 ${Y - 50}M650 ${Y - 36}C656 ${Y - 41} 660 ${Y - 42} 664 ${Y - 42}`, 0.55);
{ const x = 698, y = Y - 45; // the domed lab in the hills
  solid(box(x - 7, y - 3, 14, 4), 0.8); solid(`M${x - 6} ${y - 3}C${x - 5} ${y - 10} ${x + 5} ${y - 10} ${x + 6} ${y - 3}z`, 0.9, 0.15); solid(box(x - 1.4, y - 10.4, 2.8, 2), 0.7); }
[[628, Y - 28], [637, Y - 32], [646, Y - 30], [684, Y - 35], [694, Y - 33], [704, Y - 35], [622, Y - 20], [632, Y - 22]].forEach(([x, y]) => house(x, y, 5.4, 3.8));
[[626, Y - 27, 0.6], [635, Y - 30, 0.65], [644, Y - 32, 0.65], [652, Y - 33, 0.75], [682, Y - 33, 0.7], [692, Y - 34, 0.6], [702, Y - 33, 0.65], [640, Y - 20, 0.75], [648, Y - 23, 0.8], [709, Y - 41, 0.7]].forEach(([x, y, k], i) => tree(x, y, k, i % 3 ? 'round' : 'pine'));
// east span: one white tower
path(`M596 ${Y - 18}C606 ${Y - 21} 624 ${Y - 18} 640 ${Y - 11}M596 ${Y - 16}C606 ${Y - 19} 624 ${Y - 16} 640 ${Y - 9}`, 0.9);
solid(poly([612.6, Y], [613.4, Y - 56], [616.6, Y - 56], [617.4, Y]) + 'z', 1, 0.15); path(`M615 ${Y}v-56`, 0.5);
{ let d = poly([615, Y - 56], [599, Y - 18.6]) + poly([615, Y - 56], [634, Y - 13.6]); path(d, 0.9); d = ''; for (let i = 1; i < 6; i++) { const t = i / 6; d += `M${n(615 - 16 * t)} ${n(Y - 56 + 37.4 * t)}V${Y - 19}M${n(615 + 19 * t)} ${n(Y - 56 + 42.4 * t)}V${n(Y - 19 + 5 * t)}`; } fine(d, 0.7, 0.5); path(`M604 ${Y}v-19M624 ${Y}v-16M631 ${Y}v-13`, 0.9); }
// Berkeley: Doe Library, Sather Gate, the Campanile
{ const x = 686; solid(box(x - 13, Y - 13, 34, 13), 1); solid(poly([x - 14, Y - 13], [x - 9, Y - 18], [x + 17, Y - 18], [x + 22, Y - 13]) + 'z', 0.9, 0.25);
  for (let i = -11; i < 20; i += 3.4) { solid(box(x + i, Y - 11, 1.2, 9), 0.5); } fine(`M${x - 13} ${Y - 11.4}h34M${x - 13} ${Y - 2}h34`, 0.9); }
{ const x = 664; solid(box(x - 7, Y - 3, 14, 3), 0.8); solid(box(x - 4.6, Y - 62, 9.2, 60), 1.2); add(`<path d="${box(x + 2, Y - 62, 2.6, 60)}" class="ink" opacity=".22"/>`);
  fine(`M${x - 2.4} ${Y - 5}v-46M${x} ${Y - 5}v-46M${x + 2.2} ${Y - 5}v-46`, 0.7);
  solid(box(x - 5.6, Y - 64, 11.2, 2), 0.8); solid(box(x - 4.2, Y - 73, 8.4, 9), 1); path(`M${x - 2.8} ${Y - 64}v-5a.9 1.1 0 0 1 1.8 0v5M${x - 0.9} ${Y - 64}v-5a.9 1.1 0 0 1 1.8 0v5M${x + 1} ${Y - 64}v-5a.9 1.1 0 0 1 1.8 0v5`, 0.6);
  solid(box(x - 5, Y - 74.6, 10, 1.6), 0.8); path(`M${x - 4.4} ${Y - 74.6}v-3M${x + 4.4} ${Y - 74.6}v-3`, 0.9);
  solid(poly([x - 3.4, Y - 74.6], [x, Y - 90], [x + 3.4, Y - 74.6]) + 'z', 1.1); add(`<path d="${poly([x + 0.8, Y - 74.6], [x, Y - 90], [x + 3.4, Y - 74.6])}z" class="ink" opacity=".3"/>`); path(`M${x} ${Y - 90}v-3.4`, 0.8);
  add(`<circle cx="${x}" cy="${Y - 56.4}" r="3" stroke-width=".9" class="paper"/>`); path(`M${x} ${n(Y - 56.4)}v-2M${x} ${n(Y - 56.4)}l1.4 .8`, 0.6); }
{ const x = 645; for (const s of [-7, 5]) { solid(box(x + s, Y - 10, 2.6, 10), 0.8, 0.2); add(`<circle cx="${n(x + s + 1.3)}" cy="${Y - 11.6}" r="1.3" class="ink lit"/>`); }
  path(`M${n(x - 4.4)} ${Y - 9}Q${x + 0.3} ${Y - 16} ${x + 5} ${Y - 9}M${n(x - 4.4)} ${Y - 7.6}Q${x + 0.3} ${Y - 13} ${x + 5} ${Y - 7.6}`, 0.8); fine(`M${x - 2} ${Y - 11.6}v1.4M${x + 0.3} ${Y - 12.4}v1.6M${x + 2.6} ${Y - 11.6}v1.4`, 0.9); }
[[634, 0.8, 'round'], [654, 0.9, 'cypress'], [674, 0.9, 'cypress'], [709, 0.9, 'round']].forEach(([x, k, t]) => tree(x, Y, k, t));

// ---------- water ----------
path(`M0 ${Y}H${W}`, 1.2);
// broken reflections under the tall things
for (const [x, w, len] of [[T1, 12, 20], [T2, 12, 20], [366, 14, 22], [397, 16, 26], [414, 8, 14], [458, 7, 14], [490, 7, 14], [514, 7, 14], [546, 7, 14], [615, 6, 16], [664, 9, 24], [336, 14, 14]]) {
  let d = ''; for (let j = 3; j < len; j += 2.6) { const k = w * (1 - (j / len) * 0.55) * (0.7 + rand() * 0.5); d += `M${n(x - k / 2 + (rand() - 0.5) * 3)} ${n(Y + j)}h${n(k)}`; } fine(d, 0.65, 0.8);
}
{ let d = ''; for (let j = 0; j < 6; j++) for (let x = rand() * 30; x < W - 14; x += 26 + rand() * 46 + j * 5) { const y = Y + 5 + j * 5.4 + rand() * 2, l = 4 + rand() * 6 + j; d += `M${n(x)} ${n(y)}q${n(l / 4)} -1.6 ${n(l / 2)} 0t${n(l / 2)} 0`; } fine(d, 0.55, 0.7); }
// ferry, with its wake
{ const x = 268, y = Y + 17; solid(`M${x - 18} ${y - 4}H${x + 20}L${x + 15} ${y + 2}H${x - 16}z`, 1, 0.35); solid(box(x - 14, y - 9, 26, 5), 0.9); solid(box(x - 9, y - 13, 16, 4), 0.9); solid(box(x + 1, y - 16, 5, 3), 0.8); path(`M${x - 5} ${y - 13}v-4h2.6v4M${x - 14} ${y - 9}v-3l-3 .8`, 0.8);
  dots([-12, -8.6, -5.2, -1.8, 1.6, 5, 8.4].map((i) => box(x + i, y - 7.6, 2, 1.8)), 'ink lit'); dots([-7, -4, -1, 2].map((i) => box(x + i, y - 11.8, 1.6, 1.5)), 'ink lit'); path(`M${x - 20} ${y + 2.6}h-9m-3 0h-7M${x - 18} ${y + 5}h-15M${x - 14} ${y + 3.6}q3 -1.4 6 0t6 0t6 0t6 0t6 0`, 0.7, 0.8); }
// container ship
{ const x = 528, y = Y + 18; [[-22, 3], [-15, 2], [-8, 3], [-1, 3], [6, 2]].forEach(([i, k]) => { for (let j = 0; j < k; j++) solid(box(x + i, y - 8 - j * 3, 6.4, 3), 0.6, (j + i) % 2 ? 0.4 : 0.12); });
  solid(box(x + 15, y - 15, 6, 10), 0.8); dots([box(x + 16.2, y - 13.6, 3.6, 1.4)], 'ink lit'); path(`M${x + 18} ${y - 15}v-4`, 0.8); solid(`M${x - 31} ${y - 6}l5 1H${x + 26}l-3 7H${x - 25}z`, 1, 0.35); path(`M${x + 27} ${y + 2.6}h8m3 0h5`, 0.7, 0.8); }
sailboat(128, Y + 15, 0.9); sailboat(206, Y + 24, 1.05, -1); sailboat(616, Y + 24, 1.05); sailboat(452, Y + 27, 0.75, -1); sailboat(36, Y + 22, 0.8);
// sea lions on a dock
{ const y = Y + 13; for (const [x, w] of [[336, 15], [354, 12]]) solid(box(x, y, w, 2), 0.7, 0.3); for (const [x, s] of [[341, 1], [347, -1], [359, 1]]) solid(`M${x - 4 * s} ${y}c${2 * s} -2.6 ${4 * s} -2 ${5 * s} -5c${0.4 * s} -1.6 ${2.6 * s} -1.2 ${2.8 * s} .2c0 2.4 ${-1 * s} 3.6 ${-1.6 * s} 4.8z`, 0.7, 0.55); }

writeFileSync(new URL('../src/assets/bay-panorama.svg', import.meta.url),
  `<svg class="bay" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" role="img" aria-label="Line drawing of the Bay Area, from the Golden Gate Bridge past San Francisco and the Bay Bridge to Berkeley">\n${out.join('\n')}\n</svg>\n`);
