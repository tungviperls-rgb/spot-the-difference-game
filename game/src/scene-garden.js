// scene-garden.js — Level 1, "The Garden Café": a sunny café terrace with a
// striped awning, an apple tree, string lights and a very patient cat.
// drawGarden(ctx, changed) paints the scene; `changed` is the set of
// difference ids applied to the twin panel (empty for the original).

import {
  SCENE_W, SCENE_H, circle, ellipse, rect, fillRR, poly, line, curve,
  vGradient, text, cloud, flower, bush, tree, sittingCat, bird, butterfly,
  pottedPlant, shadow, seededRandom,
} from './draw-helpers.js';

export const GARDEN_DIFFS = [
  { id: 'umbrella', x: 472, y: 292, r: 62, label: 'The parasol changed colour' },
  { id: 'apples', x: 648, y: 176, r: 66, label: 'The apples ripened green' },
  { id: 'sign', x: 188, y: 222, r: 52, label: 'The café sign now says TEA' },
  { id: 'windowbox', x: 118, y: 348, r: 50, label: 'The window-box blooms turned yellow' },
  { id: 'bird', x: 566, y: 388, r: 40, label: 'The fence bird flew away' },
  { id: 'collar', x: 252, y: 522, r: 46, label: "Miso's collar changed colour" },
  { id: 'wateringcan', x: 368, y: 548, r: 44, label: 'The watering can vanished' },
];

function drawCafe(ctx, changed) {
  // cottage wall and roof
  fillRR(ctx, 52, 196, 272, 238, 10, '#fff3d6');
  rect(ctx, 52, 196, 272, 14, '#f3dfae');
  poly(ctx, [[34, 204], [188, 116], [342, 204]], '#c6533f');
  poly(ctx, [[34, 204], [188, 116], [342, 204], [322, 204], [188, 132], [54, 204]], '#a8432f');
  for (let i = 0; i < 7; i++) line(ctx, 78 + i * 36, 182 - Math.abs(i - 3) * -2, 66 + i * 38, 202, 'rgba(0,0,0,.14)', 4);
  fillRR(ctx, 272, 128, 34, 62, 5, '#b08968');            // chimney
  fillRR(ctx, 266, 120, 46, 14, 5, '#8a6642');
  ellipse(ctx, 292, 104, 13, 9, 'rgba(255,255,255,.85)'); // smoke puffs
  ellipse(ctx, 306, 84, 17, 12, 'rgba(255,255,255,.7)');
  ellipse(ctx, 326, 60, 22, 15, 'rgba(255,255,255,.55)');

  // hanging sign (difference: CAFÉ -> TEA)
  line(ctx, 188, 196, 188, 206, '#6d4c2f', 4);
  fillRR(ctx, 126, 204, 124, 40, 12, '#14532d');
  fillRR(ctx, 131, 209, 114, 30, 9, '#1d6b3c');
  text(ctx, changed.has('sign') ? '✿ TEA ✿' : '✿ CAFÉ ✿', 188, 225, 23, '#ffe9a8');

  // big window with curtains, panes and a flower box
  fillRR(ctx, 76, 262, 96, 104, 8, '#7a4a2b');
  fillRR(ctx, 83, 269, 82, 90, 5, '#bfe8f5');
  poly(ctx, [[83, 269], [122, 269], [96, 359], [83, 359]], 'rgba(255,255,255,.45)');
  line(ctx, 124, 269, 124, 359, '#7a4a2b', 5);
  line(ctx, 83, 314, 165, 314, '#7a4a2b', 5);
  poly(ctx, [[83, 269], [106, 269], [94, 330], [83, 330]], '#ff8fab');
  poly(ctx, [[165, 269], [142, 269], [154, 330], [165, 330]], '#ff8fab');
  circle(ctx, 124, 300, 13, '#ffd94d');                    // sun decal on glass
  fillRR(ctx, 72, 362, 104, 20, 6, '#a05a36');             // window box
  const bloom = changed.has('windowbox') ? '#ffd94d' : '#ff5d8f';
  for (let i = 0; i < 5; i++) {
    ellipse(ctx, 86 + i * 19, 358, 10, 8, '#37975f');
    flower(ctx, 86 + i * 19, 350 - (i % 2) * 5, 8, bloom, bloom === '#ffd94d' ? '#ff8c42' : '#ffd94d');
  }

  // door with round window, wreath and step
  fillRR(ctx, 216, 272, 74, 162, 30, '#0f766e');
  fillRR(ctx, 224, 280, 58, 146, 24, '#14919b');
  circle(ctx, 253, 316, 19, '#bfe8f5');
  circle(ctx, 253, 316, 19, null);
  ctx.beginPath(); ctx.arc(253, 316, 19, 0, Math.PI * 2);
  ctx.strokeStyle = '#0b4f4a'; ctx.lineWidth = 5; ctx.stroke();
  line(ctx, 234, 316, 272, 316, '#0b4f4a', 4);
  line(ctx, 253, 297, 253, 335, '#0b4f4a', 4);
  for (let i = 0; i < 8; i++) {                            // wreath
    const a = (i / 8) * Math.PI * 2;
    circle(ctx, 253 + Math.cos(a) * 13, 368 + Math.sin(a) * 13, 7, i % 2 ? '#2e7d4f' : '#43b06e');
  }
  flower(ctx, 253, 355, 6, '#ff5d8f');
  circle(ctx, 280, 366, 5, '#ffd94d');                     // knob
  fillRR(ctx, 208, 432, 90, 12, 5, '#cbb59a');

  // striped awning over the terrace side
  for (let i = 0; i < 6; i++) {
    const x = 196 + i * 24;
    poly(ctx, [[x, 252], [x + 24, 252], [x + 30, 282], [x + 4, 282]], i % 2 ? '#fff7e6' : '#e4572e');
    ellipse(ctx, x + 17, 282, 13, 6, i % 2 ? '#fff7e6' : '#e4572e');
  }
  line(ctx, 196, 252, 340, 252, '#8a4b2a', 5);
}

function drawTerrace(ctx, changed) {
  // parasol (difference: teal -> coral) over a round table
  shadow(ctx, 478, 486, 96);
  line(ctx, 472, 300, 472, 478, '#6d4c2f', 7);
  const canopy = changed.has('umbrella') ? '#ff6b5e' : '#0e9594';
  const canopyDark = changed.has('umbrella') ? '#e04a3e' : '#0b7372';
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i / 6) * Math.PI, a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(472, 292);
    ctx.arc(472, 292, 118, a0, a1);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? '#fff7e6' : canopy;
    ctx.fill();
  }
  ctx.beginPath(); ctx.arc(472, 292, 118, Math.PI, Math.PI * 2);
  ctx.strokeStyle = canopyDark; ctx.lineWidth = 4; ctx.stroke();
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    circle(ctx, 472 + Math.cos(a) * 118, 292 + Math.sin(a) * 118, 6, i % 2 ? canopy : '#fff7e6');
  }
  circle(ctx, 472, 288, 9, '#ffd94d');
  line(ctx, 472, 288, 472, 266, '#6d4c2f', 5);
  circle(ctx, 472, 262, 6, '#e4572e');

  // table with teapot, cups and a cake stand
  ellipse(ctx, 472, 446, 74, 17, '#ffffff');
  ellipse(ctx, 472, 442, 74, 17, '#fdfdfd');
  ctx.beginPath(); ctx.ellipse(472, 442, 74, 17, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#d8cfc0'; ctx.lineWidth = 3; ctx.stroke();
  fillRR(ctx, 464, 452, 16, 30, 4, '#8a6642');
  ellipse(ctx, 472, 484, 30, 7, '#8a6642');
  ellipse(ctx, 442, 424, 19, 14, '#ff8fab');               // teapot
  circle(ctx, 442, 411, 6, '#e4572e');
  poly(ctx, [[424, 420], [408, 412], [424, 432]], '#ff8fab');
  curve(ctx, 459, 416, 474, 420, 460, 434, '#e4572e', 4);
  fillRR(ctx, 486, 428, 20, 12, 4, '#4dabf7');             // cup
  ellipse(ctx, 496, 442, 15, 4, '#dbeafe');
  fillRR(ctx, 414, 432, 18, 11, 4, '#ffd94d');
  line(ctx, 508, 442, 508, 414, '#b08968', 4);             // cake stand
  ellipse(ctx, 508, 414, 24, 6, '#ffffff');
  poly(ctx, [[492, 414], [524, 414], [518, 396], [498, 396]], '#fff1f2');
  rect(ctx, 496, 404, 24, 5, '#ff8fab');
  circle(ctx, 508, 393, 6, '#e63946');

  // two chairs
  for (const [cx, flip] of [[384, 1], [562, -1]]) {
    fillRR(ctx, cx - 26, 438, 52, 12, 6, '#2a9d8f');
    fillRR(ctx, cx - 26 * flip - (flip < 0 ? 0 : 0), 392, 12, 52, 6, '#2a9d8f');
    fillRR(ctx, cx + (flip > 0 ? -26 : 14), 392, 12, 52, 6, '#238276');
    line(ctx, cx - 20, 450, cx - 24, 488, '#6d4c2f', 6);
    line(ctx, cx + 20, 450, cx + 24, 488, '#6d4c2f', 6);
    ellipse(ctx, cx, 436, 22, 8, '#ffd94d');
  }
}

export function drawGarden(ctx, changed = new Set()) {
  // sky, sun, clouds, hills
  rect(ctx, 0, 0, SCENE_W, SCENE_H, vGradient(ctx, 0, 430, [[0, '#7fd4f7'], [0.6, '#c9f0fb'], [1, '#eafbf3']]));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 682 + Math.cos(a) * 52, 78 + Math.sin(a) * 52, 682 + Math.cos(a) * 68, 78 + Math.sin(a) * 68, '#ffb703', 6);
  }
  circle(ctx, 682, 78, 42, '#ffd94d');
  circle(ctx, 682, 78, 34, '#ffe066');
  circle(ctx, 670, 70, 4, '#b97a1e'); circle(ctx, 694, 70, 4, '#b97a1e');
  ctx.beginPath(); ctx.arc(682, 80, 13, 0.25, Math.PI - 0.25);
  ctx.strokeStyle = '#b97a1e'; ctx.lineWidth = 3.5; ctx.stroke();
  cloud(ctx, 128, 66, 1.05);
  cloud(ctx, 420, 48, 0.8, 'rgba(255,255,255,.92)');
  cloud(ctx, 560, 116, 0.62, 'rgba(255,255,255,.85)');
  ellipse(ctx, 120, 428, 300, 92, '#8fd694');
  ellipse(ctx, 640, 436, 320, 100, '#7cc98a');
  ellipse(ctx, 380, 452, 420, 90, '#6fbf7d');

  // lawn
  rect(ctx, 0, 428, SCENE_W, SCENE_H - 428, vGradient(ctx, 428, SCENE_H, [[0, '#57b96a'], [1, '#2f8f4e']]));
  const rnd = seededRandom(11);
  for (let i = 0; i < 130; i++) {
    const x = rnd() * SCENE_W, y = 440 + rnd() * 180;
    line(ctx, x, y, x - 3, y - 9 - rnd() * 7, rnd() > 0.5 ? '#3da35d' : '#79d18c', 2.4);
  }
  // stepping-stone path from the door
  const stones = [[253, 462, 44], [272, 500, 52], [258, 544, 62], [282, 594, 74]];
  for (const [x, y, w] of stones) {
    ellipse(ctx, x, y, w / 2, w / 5.2, '#e8dcc3');
    ellipse(ctx, x - w / 6, y - 3, w / 7, w / 16, '#f5ecd7');
  }

  // picket fence along the back right, with a bird (difference: it leaves)
  for (let i = 0; i < 9; i++) {
    const x = 392 + i * 40;
    poly(ctx, [[x, 414], [x + 11, 400], [x + 22, 414], [x + 22, 452], [x, 452]], '#fff7e6');
  }
  rect(ctx, 386, 420, 356, 8, '#f3e5c3');
  rect(ctx, 386, 440, 356, 8, '#f3e5c3');
  if (!changed.has('bird')) bird(ctx, 566, 388, 1.05, '#4dabf7', '#1971c2');
  bird(ctx, 448, 392, 0.8, '#ffa94d', '#e8590c');

  drawCafe(ctx, changed);

  // apple tree (difference: red apples -> green) and string lights to the café
  tree(ctx, 648, 470, 1.28, 5, changed.has('apples') ? '#8ce03a' : '#e63946');
  bush(ctx, 612, 472, 34, '#ff5d8f', 21);
  bush(ctx, 700, 486, 30, null, 22);
  curve(ctx, 330, 250, 486, 330, 636, 268, 'rgba(70,50,30,.65)', 3);
  const bulbColors = ['#ffd94d', '#ff8fab', '#4dabf7', '#95d5b2', '#ffa94d'];
  for (let i = 1; i < 10; i++) {
    const t = i / 10;
    const x = (1 - t) * (1 - t) * 330 + 2 * (1 - t) * t * 486 + t * t * 636;
    const y = (1 - t) * (1 - t) * 250 + 2 * (1 - t) * t * 330 + t * t * 268;
    line(ctx, x, y, x, y + 9, 'rgba(70,50,30,.65)', 2.4);
    circle(ctx, x, y + 16, 7, bulbColors[i % bulbColors.length]);
    circle(ctx, x - 2, y + 13, 2.2, 'rgba(255,255,255,.85)');
  }

  drawTerrace(ctx, changed);

  // flower beds and pots in the foreground
  bush(ctx, 66, 500, 44, '#ffd94d', 31);
  bush(ctx, 140, 540, 38, '#ff8fab', 32);
  bush(ctx, 706, 566, 46, '#c77dff', 33);
  bush(ctx, 596, 596, 40, '#ffd94d', 34);
  const bedFlowers = ['#ff5d8f', '#ffd94d', '#c77dff', '#ff8c42', '#ffffff'];
  const frnd = seededRandom(41);
  for (let i = 0; i < 46; i++) {
    const x = 24 + frnd() * 712, y = 520 + frnd() * 96;
    if (x > 210 && x < 340 && y > 540) continue;           // keep the path clear
    flower(ctx, x, y, 6 + frnd() * 4, bedFlowers[i % bedFlowers.length]);
  }
  pottedPlant(ctx, 96, 452, 1.0, '#ff5d8f');
  pottedPlant(ctx, 330, 458, 0.85, '#c77dff');
  pottedPlant(ctx, 700, 452, 0.9, '#ffd94d');

  // watering can (difference: it vanishes)
  if (!changed.has('wateringcan')) {
    shadow(ctx, 368, 576, 40);
    fillRR(ctx, 344, 534, 50, 38, 9, '#2a9d8f');
    ellipse(ctx, 369, 534, 25, 7, '#238276');
    poly(ctx, [[346, 544], [316, 522], [310, 534], [344, 560]], '#2a9d8f');
    ellipse(ctx, 311, 528, 9, 6, '#ffd94d', -0.7);
    curve(ctx, 392, 540, 416, 548, 394, 568, '#238276', 7);
    flower(ctx, 369, 552, 8, '#ffffff', '#ffd94d');
  }

  // Miso the cat on the path (difference: collar colour)
  shadow(ctx, 252, 584, 52);
  sittingCat(ctx, 248, 582, 1.18, '#f59e4c', changed.has('collar') ? '#4361ee' : '#e63946');

  // butterflies and a distant pair of birds
  butterfly(ctx, 392, 196, 1.0, '#c77dff', '#ff8fab');
  butterfly(ctx, 96, 300, 0.8, '#4dabf7', '#ffd94d');
  curve(ctx, 470, 92, 478, 84, 486, 92, '#38618c', 3);
  curve(ctx, 486, 92, 494, 84, 502, 92, '#38618c', 3);
  curve(ctx, 520, 70, 527, 63, 534, 70, '#38618c', 2.6);
  curve(ctx, 534, 70, 541, 63, 548, 70, '#38618c', 2.6);
}
