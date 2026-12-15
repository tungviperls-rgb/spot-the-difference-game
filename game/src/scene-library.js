// scene-library.js — Level 3, "The Cozy Library": a lamplit reading room
// with a tall bookcase, a crackling fireplace and a cat asleep on the rug.
// drawLibrary(ctx, changed) paints it; `changed` holds the twin's difference ids.

import {
  SCENE_W, SCENE_H, circle, ellipse, rect, fillRR, poly, line, curve,
  vGradient, text, flower, shadow, seededRandom,
} from './draw-helpers.js';

export const LIBRARY_DIFFS = [
  { id: 'moon', x: 148, y: 158, r: 50, label: 'The crescent moon became full' },
  { id: 'clock', x: 652, y: 146, r: 46, label: 'The mantel clock jumped an hour' },
  { id: 'book', x: 404, y: 306, r: 46, label: 'One tall book changed its jacket' },
  { id: 'candle', x: 604, y: 300, r: 40, label: 'A mantel candle went out' },
  { id: 'cushion', x: 196, y: 478, r: 48, label: 'The armchair cushion changed colour' },
  { id: 'teapot', x: 338, y: 496, r: 44, label: 'The teapot turned blue' },
  { id: 'plantbloom', x: 552, y: 500, r: 46, label: 'The plant lost its blooms' },
];

const BOOK_COLORS = ['#e63946', '#f4842c', '#ffd94d', '#2a9d8f', '#4361ee', '#9d4edd', '#ff8fab', '#4dabf7', '#95d5b2', '#c6533f'];

function bookRow(ctx, x, y, w, seed, specialAt = -1, specialColor = null) {
  const rnd = seededRandom(seed);
  let bx = x;
  let i = 0;
  while (bx < x + w - 16) {
    const bw = 15 + rnd() * 13;
    const bh = 52 + rnd() * 22;
    const lean = rnd() > 0.88 ? 0.16 : 0;
    ctx.save();
    ctx.translate(bx + bw / 2, y);
    ctx.rotate(lean);
    const color = i === specialAt ? specialColor : BOOK_COLORS[Math.floor(rnd() * BOOK_COLORS.length)];
    fillRR(ctx, -bw / 2, -bh, bw, bh, 3, color);
    rect(ctx, -bw / 2 + 3, -bh + 8, bw - 6, 4, 'rgba(255,255,255,.55)');
    rect(ctx, -bw / 2 + 3, -16, bw - 6, 4, 'rgba(0,0,0,.22)');
    if (rnd() > 0.6) circle(ctx, 0, -bh / 2, 4, 'rgba(255,233,168,.9)');
    ctx.restore();
    bx += bw + 2.5 + (lean ? 12 : 0);
    i++;
  }
}

function bookcase(ctx, changed) {
  fillRR(ctx, 282, 108, 252, 392, 10, '#6d4c2f');
  fillRR(ctx, 294, 120, 228, 368, 6, '#4a3220');
  const shelves = [206, 296, 386, 476];
  for (const [i, sy] of shelves.entries()) {
    rect(ctx, 294, sy, 228, 12, '#7a5636');
    if (i === 1) {
      // middle shelf: the tall special book (difference) among its neighbours
      bookRow(ctx, 300, sy, 74, 61);
      const special = changed.has('book') ? '#2a9d8f' : '#e63946';
      fillRR(ctx, 388, sy - 84, 32, 84, 4, special);
      rect(ctx, 393, sy - 74, 22, 5, '#ffe9a8');
      rect(ctx, 393, sy - 24, 22, 5, '#ffe9a8');
      flower(ctx, 404, sy - 48, 8, '#ffe9a8', special);
      bookRow(ctx, 426, sy, 92, 62);
    } else if (i === 2) {
      bookRow(ctx, 300, sy, 128, 63);
      // a little globe and a stacked pile on this shelf
      circle(ctx, 478, sy - 34, 27, '#4dabf7');
      ellipse(ctx, 466, sy - 44, 13, 8, '#95d5b2', -0.5);
      ellipse(ctx, 490, sy - 24, 11, 7, '#95d5b2', 0.4);
      ellipse(ctx, 478, sy - 58, 9, 5, '#ffffff');
      ctx.beginPath(); ctx.arc(478, sy - 34, 27, 0, Math.PI * 2);
      ctx.strokeStyle = '#b08968'; ctx.lineWidth = 3; ctx.stroke();
      line(ctx, 478, sy - 7, 478, sy, '#b08968', 5);
      fillRR(ctx, 512, sy - 16, 10, 16, 3, '#ffd94d');
    } else if (i === 3) {
      bookRow(ctx, 300, sy, 150, 64);
      // horizontal stack with a tiny plant on top
      fillRR(ctx, 460, sy - 18, 56, 16, 4, '#4361ee');
      fillRR(ctx, 466, sy - 34, 48, 16, 4, '#e63946');
      fillRR(ctx, 472, sy - 48, 38, 14, 4, '#ffd94d');
    } else {
      bookRow(ctx, 300, sy, 150, 60);
      // framed mini painting leaning on the top shelf
      fillRR(ctx, 462, sy - 72, 52, 68, 4, '#b08968');
      fillRR(ctx, 467, sy - 67, 42, 58, 3, '#caf0f8');
      circle(ctx, 488, sy - 48, 10, '#ffd94d');
      poly(ctx, [[467, sy - 9], [484, sy - 34], [496, sy - 20], [509, sy - 9]], '#57b96a');
    }
  }
  // rolling ladder leaning on the case
  line(ctx, 548, 500, 512, 150, '#8a6642', 9);
  line(ctx, 580, 500, 544, 150, '#8a6642', 9);
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    line(ctx, 548 - 36 * t, 478 - 306 * t, 580 - 36 * t, 478 - 306 * t, '#a97c50', 7);
  }
  circle(ctx, 548, 506, 10, '#37474f');
  circle(ctx, 580, 506, 10, '#37474f');
}

function fireplace(ctx, changed) {
  fillRR(ctx, 600, 268, 140, 232, 8, '#9c6644');
  for (let r = 0; r < 7; r++) for (let c = 0; c < 3; c++) {
    fillRR(ctx, 606 + c * 45 + (r % 2) * 12, 276 + r * 32, 40, 26, 4, r % 2 ? '#a9714b' : '#8f5a38');
  }
  fillRR(ctx, 584, 246, 172, 24, 8, '#6d4c2f');              // mantel shelf
  // arched firebox with logs and layered flames
  ctx.beginPath();
  ctx.moveTo(626, 500); ctx.lineTo(626, 392);
  ctx.arc(670, 392, 44, Math.PI, 0);
  ctx.lineTo(714, 500); ctx.closePath();
  ctx.fillStyle = '#2b1a12'; ctx.fill();
  ellipse(ctx, 670, 486, 40, 13, '#e4572e');
  const flames = [[646, 452, 20, '#f4842c'], [670, 438, 26, '#ff9f2e'], [694, 454, 19, '#f4842c'], [658, 458, 15, '#ffd94d'], [682, 460, 14, '#ffd94d']];
  for (const [fx, fy, fr, fc] of flames) {
    poly(ctx, [[fx - fr * 0.7, fy + fr], [fx, fy - fr * 1.5], [fx + fr * 0.7, fy + fr]], fc);
    ellipse(ctx, fx, fy + fr * 0.55, fr * 0.72, fr * 0.55, fc);
  }
  line(ctx, 634, 492, 690, 478, '#5d3a24', 13);
  line(ctx, 706, 492, 652, 476, '#6d4c2f', 13);
  circle(ctx, 638, 491, 7, '#d9b380');
  circle(ctx, 702, 491, 7, '#d9b380');
  fillRR(ctx, 592, 498, 156, 14, 6, '#7a5636');              // hearth
  // mantel dressing: candles (one is a difference), tiny clock, vase
  for (const [cx, id] of [[604, 'candle'], [726, null]]) {
    fillRR(ctx, cx - 7, 208, 14, 38, 4, '#fff7e6');
    rect(ctx, cx - 7, 222, 14, 5, '#ff8fab');
    if (!(id && changed.has(id))) {
      circle(ctx, cx, 196, 13, 'rgba(255,217,102,.4)');
      poly(ctx, [[cx - 6, 206], [cx, 186], [cx + 6, 206]], '#ffb703');
      ellipse(ctx, cx, 202, 4, 6, '#ffe066');
    } else {
      curve(ctx, cx, 206, cx + 6, 194, cx + 2, 184, 'rgba(200,200,200,.8)', 2.6);
    }
    ellipse(ctx, cx, 248, 13, 4, '#b08968');
  }
  poly(ctx, [[652, 246], [660, 216], [680, 216], [688, 246]], '#2a9d8f'); // vase
  flower(ctx, 656, 204, 8, '#ff8fab');
  flower(ctx, 672, 196, 9, '#ffd94d');
  flower(ctx, 686, 206, 8, '#c77dff');
  line(ctx, 670, 216, 658, 208, '#37975f', 3);
  line(ctx, 670, 216, 672, 204, '#37975f', 3);
  line(ctx, 670, 216, 684, 210, '#37975f', 3);
  // garland swag across the mantel front
  curve(ctx, 592, 272, 670, 306, 748, 272, '#2e7d4f', 8);
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const x = (1 - t) * (1 - t) * 592 + 2 * (1 - t) * t * 670 + t * t * 748;
    const y = (1 - t) * (1 - t) * 272 + 2 * (1 - t) * t * 306 + t * t * 272;
    circle(ctx, x, y, 6, i % 2 ? '#e63946' : '#ffd94d');
  }
  // stockings
  for (const [sx, sc] of [[630, '#e63946'], [700, '#2a9d8f']]) {
    fillRR(ctx, sx, 292, 20, 34, 6, sc);
    ellipse(ctx, sx + 16, 326, 13, 9, sc);
    rect(ctx, sx, 292, 20, 8, '#fff7e6');
  }
}

function windowSeat(ctx, changed) {
  // tall arched window, night sky, moon (difference: crescent -> full)
  ctx.beginPath();
  ctx.moveTo(64, 420); ctx.lineTo(64, 150);
  ctx.arc(148, 150, 84, Math.PI, 0);
  ctx.lineTo(232, 420); ctx.closePath();
  ctx.fillStyle = '#1d3557'; ctx.fill();
  ctx.save(); ctx.clip();
  const srnd = seededRandom(23);
  for (let i = 0; i < 60; i++) {
    circle(ctx, 64 + srnd() * 168, 66 + srnd() * 340, 1.4 + srnd() * 1.8, `rgba(255,255,255,${0.4 + srnd() * 0.6})`);
  }
  circle(ctx, 148, 158, 34, 'rgba(255,240,180,.28)');
  circle(ctx, 148, 158, 26, '#ffedb0');
  if (!changed.has('moon')) circle(ctx, 162, 148, 23, '#1d3557');   // crescent shadow
  else { circle(ctx, 140, 150, 5, 'rgba(210,180,110,.7)'); circle(ctx, 156, 168, 4, 'rgba(210,180,110,.7)'); }
  ellipse(ctx, 110, 402, 90, 34, '#274b73');                 // snowy hills outside
  ellipse(ctx, 196, 414, 80, 30, '#2f5987');
  for (const [tx, ts] of [[92, 1], [206, 0.8], [120, 0.62]]) {     // pines
    poly(ctx, [[tx, 352 * ts + 40], [tx - 18 * ts, 404], [tx + 18 * ts, 404]], '#1b4332');
    poly(ctx, [[tx, 330 * ts + 40], [tx - 14 * ts, 378], [tx + 14 * ts, 378]], '#2d6a4f');
    rect(ctx, tx - 3, 402, 6, 12, '#5d3a24');
  }
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(64, 420); ctx.lineTo(64, 150);
  ctx.arc(148, 150, 84, Math.PI, 0);
  ctx.lineTo(232, 420); ctx.closePath();
  ctx.strokeStyle = '#6d4c2f'; ctx.lineWidth = 12; ctx.stroke();
  line(ctx, 148, 68, 148, 420, '#6d4c2f', 8);
  line(ctx, 64, 244, 232, 244, '#6d4c2f', 8);
  line(ctx, 64, 336, 232, 336, '#6d4c2f', 8);
  // curtains with tie-backs
  for (const flip of [0, 1]) {
    const x = flip ? 232 : 64, dir = flip ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(x, 74);
    ctx.quadraticCurveTo(x + dir * 44, 200, x + dir * 18, 300);
    ctx.quadraticCurveTo(x + dir * 40, 380, x + dir * 30, 428);
    ctx.lineTo(x, 428); ctx.closePath();
    ctx.fillStyle = '#9d2c4a'; ctx.fill();
    for (let i = 1; i < 4; i++) {
      curve(ctx, x + dir * i * 9, 84, x + dir * (12 + i * 6), 240, x + dir * (6 + i * 7), 420, 'rgba(0,0,0,.22)', 4);
    }
    ellipse(ctx, x + dir * 22, 304, 12, 7, '#ffd94d', dir * 0.5);
  }
  line(ctx, 44, 66, 252, 66, '#b08968', 8);
  circle(ctx, 42, 66, 9, '#ffd94d');
  circle(ctx, 254, 66, 9, '#ffd94d');
  // window seat with cushions and an open book
  fillRR(ctx, 52, 424, 192, 26, 10, '#7a5636');
  fillRR(ctx, 60, 404, 176, 26, 12, '#2a9d8f');
  fillRR(ctx, 72, 376, 44, 38, 12, '#ffd94d');
  fillRR(ctx, 180, 376, 44, 38, 12, '#ff8fab');
  poly(ctx, [[128, 404], [152, 396], [152, 418], [128, 424]], '#fff7e6');
  poly(ctx, [[176, 404], [152, 396], [152, 418], [176, 424]], '#fdf0d5');
  line(ctx, 152, 396, 152, 418, '#d8cfc0', 3);
}

export function drawLibrary(ctx, changed = new Set()) {
  // plum wall with picture rail and wainscot, warm floorboards
  rect(ctx, 0, 0, SCENE_W, 500, vGradient(ctx, 0, 500, [[0, '#5a3d66'], [1, '#7a4a63']]));
  const wrnd = seededRandom(31);
  for (let i = 0; i < 46; i++) {                            // faint damask dots
    circle(ctx, wrnd() * SCENE_W, wrnd() * 470, 3, 'rgba(255,255,255,.07)');
  }
  rect(ctx, 0, 470, SCENE_W, 34, '#4a3220');
  rect(ctx, 0, 466, SCENE_W, 7, '#b08968');
  rect(ctx, 0, 504, SCENE_W, SCENE_H - 504, vGradient(ctx, 504, SCENE_H, [[0, '#a9714b'], [1, '#7a4a2b']]));
  for (let i = 0; i < 9; i++) line(ctx, i * 96 - 30, 504, i * 96 - 66, SCENE_H, 'rgba(70,45,25,.4)', 3);
  line(ctx, 0, 548, SCENE_W, 548, 'rgba(70,45,25,.3)', 3);
  line(ctx, 0, 592, SCENE_W, 592, 'rgba(70,45,25,.3)', 3);

  windowSeat(ctx, changed);
  bookcase(ctx, changed);
  fireplace(ctx, changed);

  // round wall clock above the mantel (difference: the hour hand moves)
  circle(ctx, 652, 146, 44, '#6d4c2f');
  circle(ctx, 652, 146, 37, '#fff7e6');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 652 + Math.sin(a) * 30, 146 - Math.cos(a) * 30, i % 3 === 0 ? 3.4 : 2, '#8a6642');
  }
  const hourAngle = ((changed.has('clock') ? 8 : 7) / 12) * Math.PI * 2;
  line(ctx, 652, 146, 652 + Math.sin(hourAngle) * 19, 146 - Math.cos(hourAngle) * 19, '#37474f', 6);
  line(ctx, 652, 146, 652 + 10, 146 - 26, '#37474f', 4);
  circle(ctx, 652, 146, 4.5, '#e63946');
  text(ctx, 'READ', 652, 168, 11, '#b08968');

  // framed portrait between window and bookcase
  fillRR(ctx, 248, 128, 30, 84, 6, '#b08968');
  fillRR(ctx, 253, 134, 20, 72, 4, '#caf0f8');
  circle(ctx, 263, 158, 8, '#ffd94d');
  poly(ctx, [[253, 206], [263, 176], [273, 206]], '#57b96a');

  // patterned rug
  ellipse(ctx, 380, 576, 252, 52, '#9d2c4a');
  ellipse(ctx, 380, 576, 228, 44, '#b23a5b');
  ellipse(ctx, 380, 576, 188, 34, '#8a2440');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    flower(ctx, 380 + Math.cos(a) * 208, 576 + Math.sin(a) * 38, 7, '#ffd94d', '#ff8fab');
  }
  ellipse(ctx, 380, 576, 92, 20, 'rgba(255,217,102,.25)');

  // wingback armchair (difference: cushion colour) with a folded throw
  shadow(ctx, 196, 566, 96);
  fillRR(ctx, 118, 398, 156, 128, 34, '#0f766e');
  fillRR(ctx, 134, 412, 124, 100, 28, '#14919b');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    circle(ctx, 156 + c * 28, 438 + r * 28, 4, 'rgba(0,0,0,.25)');  // tufting
  }
  fillRR(ctx, 104, 462, 46, 84, 20, '#0b5e57');              // arms
  fillRR(ctx, 242, 462, 46, 84, 20, '#0b5e57');
  fillRR(ctx, 140, 500, 112, 40, 16, '#17a2a8');             // seat
  fillRR(ctx, 168, 452, 58, 52, 14, changed.has('cushion') ? '#c77dff' : '#ffd94d');
  flower(ctx, 197, 478, 11, 'rgba(255,255,255,.85)', '#e4572e');
  poly(ctx, [[244, 470], [286, 486], [278, 552], [244, 536]], '#ff8fab'); // throw
  for (let i = 0; i < 4; i++) line(ctx, 252 + i * 8, 540, 250 + i * 8, 556, '#ff5d8f', 3);
  line(ctx, 132, 544, 126, 574, '#5d3a24', 9);
  line(ctx, 262, 544, 268, 574, '#5d3a24', 9);

  // side table with teapot (difference), cup and spectacles
  shadow(ctx, 338, 570, 58);
  ellipse(ctx, 338, 516, 56, 13, '#7a5636');
  ellipse(ctx, 338, 512, 56, 13, '#8a6642');
  line(ctx, 306, 522, 298, 570, '#5d3a24', 7);
  line(ctx, 370, 522, 378, 570, '#5d3a24', 7);
  const pot = changed.has('teapot') ? '#4361ee' : '#e63946';
  ellipse(ctx, 330, 490, 26, 20, pot);
  ellipse(ctx, 330, 474, 13, 6, pot);
  circle(ctx, 330, 468, 5, '#ffd94d');
  poly(ctx, [[308, 486], [288, 474], [306, 500]], pot);
  curve(ctx, 354, 480, 372, 488, 356, 504, pot, 6);
  flower(ctx, 330, 492, 8, '#ffffff', '#ffd94d');
  curve(ctx, 322, 462, 316, 450, 324, 440, 'rgba(255,255,255,.75)', 3.4); // steam
  curve(ctx, 338, 462, 344, 450, 336, 440, 'rgba(255,255,255,.6)', 3.4);
  fillRR(ctx, 364, 498, 22, 14, 5, '#ffffff');
  ellipse(ctx, 375, 498, 11, 4, '#8a5a33');
  ellipse(ctx, 375, 514, 17, 4, '#dbeafe');
  circle(ctx, 306, 508, 8, null);
  ctx.beginPath(); ctx.arc(306, 508, 8, 0, Math.PI * 2);
  ctx.strokeStyle = '#37474f'; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.beginPath(); ctx.arc(324, 508, 8, 0, Math.PI * 2); ctx.stroke();

  // floor lamp with a warm shade behind the chair
  circle(ctx, 92, 330, 74, 'rgba(255,217,102,.20)');
  line(ctx, 92, 352, 92, 540, '#37474f', 7);
  ellipse(ctx, 92, 546, 30, 8, '#37474f');
  poly(ctx, [[58, 352], [126, 352], [112, 292], [72, 292]], '#ffb703');
  poly(ctx, [[58, 352], [126, 352], [120, 330], [64, 330]], '#f4842c');
  ellipse(ctx, 92, 352, 34, 7, '#ffe066');

  // plant by the fireplace (difference: blooms appear / vanish)
  shadow(ctx, 552, 574, 46);
  for (let i = -3; i <= 3; i++) {
    ellipse(ctx, 552 + i * 13, 472 - (3 - Math.abs(i)) * 9, 11, 30, i % 2 ? '#37975f' : '#2e7d4f', i * 0.34);
  }
  if (!changed.has('plantbloom')) {
    flower(ctx, 524, 452, 11, '#ff5d8f');
    flower(ctx, 556, 432, 12, '#ff8fab');
    flower(ctx, 582, 456, 11, '#ff5d8f');
  }
  poly(ctx, [[518, 516], [586, 516], [574, 572], [530, 572]], '#4361ee');
  fillRR(ctx, 512, 504, 80, 16, 6, '#5a7bff');
  flower(ctx, 552, 544, 10, '#ffffff', '#ffd94d');

  // sleeping cat curled on the rug, tail over nose, dream bubbles
  shadow(ctx, 452, 590, 74);
  ellipse(ctx, 452, 566, 62, 30, '#8d99ae');
  ellipse(ctx, 452, 558, 52, 26, '#a8b4c4');
  for (let i = 0; i < 4; i++) curve(ctx, 414 + i * 24, 540, 424 + i * 24, 552, 414 + i * 24, 566, 'rgba(0,0,0,.16)', 5);
  circle(ctx, 500, 556, 24, '#a8b4c4');
  poly(ctx, [[484, 540], [486, 522], [498, 536]], '#8d99ae');
  poly(ctx, [[502, 536], [512, 520], [516, 540]], '#8d99ae');
  curve(ctx, 490, 556, 496, 560, 502, 556, '#37474f', 3);    // closed eye
  poly(ctx, [[518, 562], [524, 565], [518, 568]], '#ff8fab');
  curve(ctx, 398, 578, 452, 596, 512, 580, '#8d99ae', 13);  // tail wrap
  curve(ctx, 470, 588, 492, 592, 512, 580, 'rgba(0,0,0,.18)', 5);
  circle(ctx, 534, 522, 7, 'rgba(255,255,255,.75)');
  circle(ctx, 548, 504, 10, 'rgba(255,255,255,.6)');
  circle(ctx, 566, 480, 14, 'rgba(255,255,255,.45)');
  text(ctx, 'z', 566, 481, 16, '#5a3d66');
  // open book and mug beside the cat
  poly(ctx, [[330, 588], [356, 580], [356, 600], [330, 606]], '#fff7e6');
  poly(ctx, [[382, 588], [356, 580], [356, 600], [382, 606]], '#fdf0d5');
  fillRR(ctx, 392, 584, 20, 16, 5, '#ff8fab');
  curve(ctx, 412, 588, 422, 592, 412, 598, '#ff5d8f', 3.4);
}
