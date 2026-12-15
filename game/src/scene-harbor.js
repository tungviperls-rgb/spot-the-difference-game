// scene-harbor.js — Level 2, "Harbor at Sunset": sailboats on a glittering
// sea, a striped lighthouse, harbour houses and a fisherman's dock.
// drawHarbor(ctx, changed) paints it; `changed` holds the twin's difference ids.

import {
  SCENE_W, SCENE_H, circle, ellipse, rect, fillRR, poly, line, curve,
  vGradient, text, cloud, flower, bush, bird, shadow, seededRandom,
} from './draw-helpers.js';

export const HARBOR_DIFFS = [
  { id: 'sail', x: 322, y: 322, r: 62, label: 'The big sail changed its stripes' },
  { id: 'lighthouse', x: 650, y: 252, r: 58, label: 'The lighthouse bands turned violet' },
  { id: 'flag', x: 322, y: 176, r: 38, label: 'The mast flag is gone' },
  { id: 'gull', x: 152, y: 118, r: 42, label: 'One gull left the sky' },
  { id: 'window', x: 102, y: 336, r: 44, label: 'A harbour window went dark' },
  { id: 'lantern', x: 140, y: 492, r: 44, label: 'The dock lantern went out' },
  { id: 'fishcrate', x: 528, y: 544, r: 50, label: 'The fish crate is empty' },
];

function gull(ctx, x, y, s, flap = 0) {
  ellipse(ctx, x, y, 15 * s, 8 * s, '#ffffff', -0.15);
  circle(ctx, x + 13 * s, y - 6 * s, 7 * s, '#ffffff');
  poly(ctx, [[x + 19 * s, y - 7 * s], [x + 29 * s, y - 4 * s], [x + 19 * s, y - 2 * s]], '#ff9f2e');
  curve(ctx, x - 2 * s, y - 4 * s, x - 22 * s, y - (18 + flap) * s, x - 38 * s, y - 12 * s, '#e9eef2', 6 * s);
  curve(ctx, x + 2 * s, y - 5 * s, x + 16 * s, y - (22 + flap) * s, x + 30 * s, y - 18 * s, '#f4f8fb', 6 * s);
  circle(ctx, x + 15 * s, y - 8 * s, 1.8 * s, '#263238');
}

function sailboat(ctx, x, y, s, hull, sailA, sailB, flag) {
  // wake
  ellipse(ctx, x, y + 34 * s, 74 * s, 9 * s, 'rgba(255,255,255,.35)');
  ellipse(ctx, x - 40 * s, y + 40 * s, 40 * s, 6 * s, 'rgba(255,255,255,.25)');
  // sails
  poly(ctx, [[x + 6 * s, y - 138 * s], [x + 6 * s, y - 14 * s], [x + 74 * s, y - 14 * s]], sailA);
  for (let i = 0; i < 3; i++) {
    const yy = y - (104 - i * 32) * s;
    poly(ctx, [[x + 6 * s, yy], [x + (30 + i * 17) * s, yy], [x + (38 + i * 17) * s, yy + 15 * s], [x + 6 * s, yy + 15 * s]], sailB);
  }
  poly(ctx, [[x - 6 * s, y - 124 * s], [x - 6 * s, y - 14 * s], [x - 58 * s, y - 14 * s]], '#fff7e6');
  poly(ctx, [[x - 6 * s, y - 84 * s], [x - 38 * s, y - 14 * s], [x - 6 * s, y - 14 * s]], 'rgba(0,0,0,.06)');
  line(ctx, x, y - 148 * s, x, y + 8 * s, '#6d4c2f', 6 * s);   // mast
  line(ctx, x, y - 140 * s, x + 76 * s, y - 12 * s, 'rgba(60,40,25,.55)', 2.2 * s);
  line(ctx, x, y - 128 * s, x - 60 * s, y - 12 * s, 'rgba(60,40,25,.55)', 2.2 * s);
  if (flag) {
    poly(ctx, [[x, y - 148 * s], [x + 34 * s, y - 139 * s], [x, y - 130 * s]], '#e63946');
    circle(ctx, x + 11 * s, y - 139 * s, 4 * s, '#ffffff');
  }
  // hull
  poly(ctx, [[x - 72 * s, y], [x + 78 * s, y], [x + 56 * s, y + 30 * s], [x - 48 * s, y + 30 * s]], hull);
  rect(ctx, x - 72 * s, y - 6 * s, 150 * s, 9 * s, '#fff7e6');
  for (let i = 0; i < 4; i++) circle(ctx, x - 38 * s + i * 26 * s, y + 14 * s, 6 * s, '#ffe9a8');
  fillRR(ctx, x - 16 * s, y - 22 * s, 34 * s, 18 * s, 4 * s, '#8a6642'); // cabin
  fillRR(ctx, x - 10 * s, y - 18 * s, 10 * s, 10 * s, 2 * s, '#bfe8f5');
  fillRR(ctx, x + 4 * s, y - 18 * s, 10 * s, 10 * s, 2 * s, '#bfe8f5');
}

function lighthouse(ctx, changed) {
  const band = changed.has('lighthouse') ? '#7b2cbf' : '#e63946';
  // rocks
  poly(ctx, [[576, 452], [724, 452], [760, 512], [540, 512]], '#5d6d7e');
  poly(ctx, [[600, 452], [660, 420], [724, 452], [700, 486], [620, 486]], '#71869a');
  ellipse(ctx, 650, 500, 108, 16, 'rgba(255,255,255,.5)');
  // tapered tower with bands (difference: red bands -> violet)
  const tower = [[618, 448], [682, 448], [672, 196], [628, 196]];
  poly(ctx, tower, '#ffffff');
  ctx.save();
  poly(ctx, tower, null); ctx.clip();
  rect(ctx, 610, 392, 84, 40, band);
  rect(ctx, 610, 312, 84, 40, band);
  rect(ctx, 610, 232, 84, 36, band);
  rect(ctx, 650, 190, 40, 262, 'rgba(0,0,0,.08)');
  ctx.restore();
  fillRR(ctx, 640, 366, 20, 30, 8, '#ffd94d');              // tower window
  fillRR(ctx, 638, 404, 24, 44, 10, '#37474f');             // door
  circle(ctx, 656, 428, 3, '#ffd94d');
  // gallery, lamp room, roof and light beam
  poly(ctx, [[640, 190], [470, 138], [470, 196]], 'rgba(255,233,168,.34)');
  fillRR(ctx, 614, 182, 72, 14, 5, '#37474f');
  for (let i = 0; i < 7; i++) line(ctx, 620 + i * 10, 182, 620 + i * 10, 166, '#37474f', 3);
  fillRR(ctx, 630, 140, 40, 42, 6, '#263238');
  fillRR(ctx, 636, 146, 28, 30, 4, '#ffe066');
  circle(ctx, 650, 161, 10, '#fff3b0');
  poly(ctx, [[622, 142], [650, 108], [678, 142]], '#c6533f');
  circle(ctx, 650, 104, 6, '#ffd94d');
}

function harbourHouses(ctx, changed) {
  const houses = [
    { x: 36, w: 92, h: 118, wall: '#ffd6a5', roof: '#c6533f' },
    { x: 132, w: 78, h: 92, wall: '#caf0f8', roof: '#4361ee' },
    { x: 212, w: 66, h: 76, wall: '#ffe5ec', roof: '#9d4edd' },
  ];
  for (const [hi, h] of houses.entries()) {
    const top = 452 - h.h;
    fillRR(ctx, h.x, top, h.w, h.h, 6, h.wall);
    poly(ctx, [[h.x - 8, top + 4], [h.x + h.w / 2, top - 40], [h.x + h.w + 8, top + 4]], h.roof);
    fillRR(ctx, h.x + h.w - 26, top - 34, 16, 30, 3, '#b08968');
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
      const wx = h.x + 14 + c * (h.w - 44), wy = top + 18 + r * 42;
      const dark = changed.has('window') && hi === 0 && r === 0 && c === 1;
      fillRR(ctx, wx, wy, 22, 28, 4, dark ? '#546e7a' : '#ffe066');
      line(ctx, wx + 11, wy, wx + 11, wy + 28, '#8a6642', 3);
      line(ctx, wx, wy + 14, wx + 22, wy + 14, '#8a6642', 3);
      fillRR(ctx, wx - 3, wy + 28, 28, 7, 3, '#a05a36');
      flower(ctx, wx + 5, wy + 26, 5, '#ff5d8f');
      flower(ctx, wx + 17, wy + 26, 5, '#c77dff');
    }
    fillRR(ctx, h.x + h.w / 2 - 13, 452 - 44, 26, 44, 11, '#0f766e');
    circle(ctx, h.x + h.w / 2 + 7, 452 - 22, 3, '#ffd94d');
  }
  // bunting between the houses
  curve(ctx, 60, 318, 150, 352, 244, 330, 'rgba(60,40,25,.6)', 2.6);
  const flags = ['#e63946', '#ffd94d', '#2a9d8f', '#4361ee', '#ff8fab'];
  for (let i = 1; i < 9; i++) {
    const t = i / 9;
    const x = (1 - t) * (1 - t) * 60 + 2 * (1 - t) * t * 150 + t * t * 244;
    const y = (1 - t) * (1 - t) * 318 + 2 * (1 - t) * t * 352 + t * t * 330;
    poly(ctx, [[x - 9, y], [x + 9, y], [x, y + 18]], flags[i % flags.length]);
  }
}

export function drawHarbor(ctx, changed = new Set()) {
  // sunset sky
  rect(ctx, 0, 0, SCENE_W, 452, vGradient(ctx, 0, 452, [[0, '#5b4b8a'], [0.35, '#c65d7b'], [0.68, '#ff9e6b'], [1, '#ffd9a0']]));
  const srnd = seededRandom(7);
  for (let i = 0; i < 40; i++) {
    const x = srnd() * SCENE_W, y = srnd() * 150;
    circle(ctx, x, y, 1.6 + srnd() * 1.6, `rgba(255,255,255,${0.35 + srnd() * 0.5})`);
  }
  circle(ctx, 392, 392, 74, 'rgba(255,183,3,.35)');
  circle(ctx, 392, 392, 56, '#ffb703');
  circle(ctx, 392, 392, 46, '#ffd94d');
  cloud(ctx, 150, 190, 0.95, 'rgba(255,205,190,.92)');
  cloud(ctx, 560, 120, 0.8, 'rgba(255,190,190,.85)');
  cloud(ctx, 330, 84, 0.66, 'rgba(240,200,220,.8)');
  cloud(ctx, 700, 216, 0.55, 'rgba(255,205,190,.8)');
  // distant headland
  ellipse(ctx, 60, 456, 240, 54, '#6a5a8c');
  ellipse(ctx, 740, 460, 200, 48, '#5d4e7d');

  // sea with sun glitter
  rect(ctx, 0, 438, SCENE_W, SCENE_H - 438, vGradient(ctx, 438, SCENE_H, [[0, '#f4a261'], [0.25, '#2a9d8f'], [1, '#14666e']]));
  const wrnd = seededRandom(19);
  for (let i = 0; i < 90; i++) {
    const y = 448 + wrnd() * 168;
    const nearSun = Math.abs(wrnd() - 0.5) * (y - 430) * 1.5;
    const x = i % 3 === 0 ? 392 + (wrnd() - 0.5) * 130 : wrnd() * SCENE_W;
    const len = 12 + wrnd() * 30;
    line(ctx, x - len / 2, y, x + len / 2, y, i % 3 === 0 ? 'rgba(255,217,102,.75)' : 'rgba(255,255,255,.34)', 3);
    void nearSun;
  }

  harbourHouses(ctx, changed);
  lighthouse(ctx, changed);

  // boats: a small one far off, the hero boat centre (sail + flag differences)
  sailboat(ctx, 520, 428, 0.52, '#4361ee', '#ffffff', '#4361ee', true);
  sailboat(ctx, 322, 452, 1.12, '#c6533f', '#ffffff', changed.has('sail') ? '#0e9594' : '#e63946', !changed.has('flag'));
  // rowing boat with a fisherman cat silhouette near the dock
  ellipse(ctx, 196, 520, 62, 10, 'rgba(255,255,255,.3)');
  poly(ctx, [[140, 498], [254, 498], [232, 526], [162, 526]], '#8a6642');
  rect(ctx, 140, 492, 114, 9, '#a97c50');
  circle(ctx, 206, 462, 13, '#f4a261');                     // fisherman
  poly(ctx, [[188, 456], [224, 456], [214, 442], [198, 442]], '#ffd94d'); // sou'wester
  fillRR(ctx, 192, 474, 28, 24, 8, '#2a9d8f');
  line(ctx, 216, 480, 262, 446, '#6d4c2f', 3.4);            // rod
  curve(ctx, 262, 446, 272, 478, 266, 500, 'rgba(255,255,255,.8)', 1.8);
  circle(ctx, 266, 504, 4, '#e63946');

  // gulls (difference: the big one leaves)
  if (!changed.has('gull')) gull(ctx, 152, 118, 1.15, 4);
  gull(ctx, 262, 78, 0.8, -3);
  gull(ctx, 646, 66, 0.7, 2);
  bird(ctx, 92, 452, 0.85, '#ffffff', '#cfd8dc');

  // wooden dock across the foreground
  poly(ctx, [[0, 560], [470, 540], [560, 630], [0, 630]], '#9c6b43');
  for (let i = 0; i < 8; i++) {
    const y = 556 + i * 11;
    line(ctx, 0, y, 478 + i * 11, y - 20 + i * 2, 'rgba(70,45,25,.45)', 3);
  }
  for (let i = 0; i < 6; i++) line(ctx, 30 + i * 82, 552, 6 + i * 92, 630, 'rgba(70,45,25,.35)', 3);
  for (const px of [36, 196, 356, 486]) fillRR(ctx, px, 528, 16, 58, 5, '#7a5230');

  // dock lantern (difference: lit -> dark)
  line(ctx, 116, 560, 116, 478, '#37474f', 7);
  curve(ctx, 116, 480, 140, 466, 152, 482, '#37474f', 6);
  const lit = !changed.has('lantern');
  if (lit) circle(ctx, 152, 500, 30, 'rgba(255,217,102,.4)');
  fillRR(ctx, 138, 484, 28, 34, 7, '#263238');
  fillRR(ctx, 143, 489, 18, 24, 4, lit ? '#ffe066' : '#546e7a');
  if (lit) circle(ctx, 152, 501, 6, '#fff3b0');
  poly(ctx, [[134, 486], [152, 470], [170, 486]], '#c6533f');

  // crates, barrels, coiled rope and the fish crate (difference: fish gone)
  shadow(ctx, 420, 592, 120);
  for (const [cx, cy] of [[356, 556], [356, 512], [410, 556]]) {
    fillRR(ctx, cx, cy, 52, 44, 5, '#c98f54');
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3.4;
    ctx.strokeRect(cx + 3, cy + 3, 46, 38);
    line(ctx, cx + 3, cy + 3, cx + 49, cy + 41, 'rgba(138,90,51,.6)', 3);
    line(ctx, cx + 49, cy + 3, cx + 3, cy + 41, 'rgba(138,90,51,.6)', 3);
  }
  for (const bx of [300, 636]) {
    ellipse(ctx, bx, 560, 27, 34, '#a05a36');
    ellipse(ctx, bx, 528, 27, 9, '#c98f54');
    ctx.beginPath(); ctx.ellipse(bx, 548, 27, 8, 0, 0, Math.PI); ctx.strokeStyle = '#5d3a24'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(bx, 574, 26, 8, 0, 0, Math.PI); ctx.stroke();
  }
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.ellipse(262, 596 - i * 7, 34 - i * 6, 11 - i * 2, 0, 0, Math.PI * 2);
    ctx.strokeStyle = i % 2 ? '#d9b380' : '#c9a166'; ctx.lineWidth = 6; ctx.stroke();
  }
  fillRR(ctx, 486, 528, 86, 52, 6, '#7fb3c8');               // fish crate
  ctx.strokeStyle = '#4a7d94'; ctx.lineWidth = 3.4; ctx.strokeRect(489, 531, 80, 46);
  line(ctx, 489, 548, 569, 548, 'rgba(74,125,148,.7)', 3);
  if (!changed.has('fishcrate')) {
    for (const [fx, fy, flip] of [[512, 524, 1], [544, 518, -1], [528, 536, 1]]) {
      ellipse(ctx, fx, fy, 17, 7.5, '#cfd8dc', flip * 0.25);
      poly(ctx, [[fx - 16 * flip, fy], [fx - 26 * flip, fy - 8], [fx - 26 * flip, fy + 8]], '#90a4ae');
      circle(ctx, fx + 11 * flip, fy - 2, 2.4, '#263238');
      curve(ctx, fx - 4, fy - 6, fx + 2, fy, fx - 4, fy + 6, '#90a4ae', 2.4);
    }
    ellipse(ctx, 528, 530, 34, 8, 'rgba(255,255,255,.75)'); // crushed ice
  }
  // buoy bobbing right of the dock
  ellipse(ctx, 690, 576, 44, 9, 'rgba(255,255,255,.4)');
  poly(ctx, [[668, 572], [712, 572], [700, 528], [680, 528]], '#e63946');
  rect(ctx, 674, 548, 32, 12, '#ffffff');
  circle(ctx, 690, 522, 8, '#ffd94d');
  text(ctx, 'PIER 9', 84, 606, 19, 'rgba(255,247,230,.9)', 'center', 800);
  bush(ctx, 726, 612, 26, '#ff8fab', 55);
}
