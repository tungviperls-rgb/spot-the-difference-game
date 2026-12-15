// draw-helpers.js — small flat-illustration primitives shared by every scene.
// All scenes are painted in a 760 x 630 design space and scaled to the canvas.

export const SCENE_W = 760;
export const SCENE_H = 630;

/** Deterministic pseudo-random stream so every render of a scene is identical. */
export function seededRandom(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
}

/** Rounded rectangle path; fill and/or stroke it afterwards. */
export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, fill) {
  rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
}

export function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 3, cap = 'round') {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = cap; ctx.stroke();
}

export function curve(ctx, x1, y1, cx, cy, x2, y2, stroke, width = 3) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}

export function vGradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function text(ctx, str, x, y, size, fill, align = 'center', weight = 800, family = 'Verdana, Geneva, sans-serif') {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = fill; ctx.fillText(str, x, y);
}

/** A puffy storybook cloud centred on (x, y). */
export function cloud(ctx, x, y, scale, fill = '#ffffff') {
  ellipse(ctx, x, y, 46 * scale, 20 * scale, fill);
  circle(ctx, x - 30 * scale, y + 4 * scale, 19 * scale, fill);
  circle(ctx, x + 2 * scale, y - 13 * scale, 25 * scale, fill);
  circle(ctx, x + 33 * scale, y + 3 * scale, 18 * scale, fill);
  fillRR(ctx, x - 46 * scale, y, 92 * scale, 17 * scale, 8 * scale, fill);
}

/** A simple five-petal flower with a sunny centre. */
export function flower(ctx, x, y, r, petal, centre = '#ffd94d') {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circle(ctx, x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, r * 0.62, petal);
  }
  circle(ctx, x, y, r * 0.55, centre);
}

/** A leafy bush: overlapping circles in three greens, optional berries. */
export function bush(ctx, x, y, r, berry = null, seed = 7) {
  const rnd = seededRandom(seed);
  const greens = ['#2e7d4f', '#37975f', '#43b06e', '#2a6e45'];
  for (let i = 0; i < 9; i++) {
    const a = rnd() * Math.PI * 2, d = rnd() * r * 0.55;
    circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6, r * (0.42 + rnd() * 0.3), greens[i % greens.length]);
  }
  if (berry) for (let i = 0; i < 7; i++) {
    circle(ctx, x + (rnd() - 0.5) * r * 1.5, y + (rnd() - 0.5) * r * 0.8, 4.5, berry);
  }
}

/** A round-canopy tree with a tapered trunk and speckled leaves. */
export function tree(ctx, x, y, scale, seed = 3, fruit = null) {
  poly(ctx, [[x - 9 * scale, y], [x + 9 * scale, y], [x + 4 * scale, y - 78 * scale], [x - 4 * scale, y - 78 * scale]], '#7a4a2b');
  line(ctx, x, y - 62 * scale, x - 34 * scale, y - 96 * scale, '#7a4a2b', 8 * scale);
  line(ctx, x, y - 70 * scale, x + 36 * scale, y - 104 * scale, '#7a4a2b', 8 * scale);
  const rnd = seededRandom(seed);
  const greens = ['#2f8f57', '#3aa866', '#47bd76', '#27784a'];
  for (let i = 0; i < 16; i++) {
    const a = rnd() * Math.PI * 2, d = rnd() * 52 * scale;
    circle(ctx, x + Math.cos(a) * d, y - 128 * scale + Math.sin(a) * d * 0.72, (26 + rnd() * 22) * scale, greens[i % greens.length]);
  }
  if (fruit) {
    const spots = [[-38, -150], [6, -172], [42, -138], [-14, -116], [30, -102], [-52, -112]];
    for (const [dx, dy] of spots) {
      circle(ctx, x + dx * scale, y + dy * scale, 7 * scale, fruit);
      circle(ctx, x + dx * scale - 2 * scale, y + dy * scale - 2 * scale, 2.2 * scale, 'rgba(255,255,255,.75)');
    }
  }
}

/** A sitting cat in profile, facing right. Colours are parameters so a
 *  difference can recolour the coat or collar. */
export function sittingCat(ctx, x, y, scale, coat, collar) {
  const s = scale;
  curve(ctx, x - 26 * s, y - 4 * s, x - 52 * s, y - 6 * s, x - 48 * s, y - 34 * s, coat, 9 * s); // tail
  ellipse(ctx, x, y - 26 * s, 27 * s, 30 * s, coat);                       // body
  ellipse(ctx, x + 12 * s, y - 16 * s, 15 * s, 20 * s, coat);              // chest
  circle(ctx, x + 14 * s, y - 62 * s, 19 * s, coat);                       // head
  poly(ctx, [[x + 1 * s, y - 74 * s], [x + 3 * s, y - 92 * s], [x + 14 * s, y - 78 * s]], coat); // ear L
  poly(ctx, [[x + 18 * s, y - 78 * s], [x + 28 * s, y - 92 * s], [x + 30 * s, y - 72 * s]], coat); // ear R
  poly(ctx, [[x + 5 * s, y - 76 * s], [x + 6 * s, y - 86 * s], [x + 12 * s, y - 77 * s]], '#ffb3c2');
  poly(ctx, [[x + 22 * s, y - 77 * s], [x + 27 * s, y - 86 * s], [x + 28 * s, y - 74 * s]], '#ffb3c2');
  ellipse(ctx, x + 8 * s, y - 2 * s, 17 * s, 6 * s, coat);                 // haunch
  fillRR(ctx, x + 16 * s, y - 34 * s, 9 * s, 32 * s, 4 * s, coat);         // front leg
  ellipse(ctx, x + 22 * s, y - 2 * s, 10 * s, 5 * s, coat);                // paw
  if (collar) {
    ctx.beginPath(); ctx.arc(x + 13 * s, y - 48 * s, 15 * s, 0.25, Math.PI - 0.4);
    ctx.strokeStyle = collar; ctx.lineWidth = 6 * s; ctx.stroke();
    circle(ctx, x + 24 * s, y - 38 * s, 4.5 * s, '#ffd94d');               // bell
  }
  circle(ctx, x + 21 * s, y - 64 * s, 2.6 * s, '#263238');                 // eye
  poly(ctx, [[x + 30 * s, y - 57 * s], [x + 34 * s, y - 55 * s], [x + 30 * s, y - 53 * s]], '#ff8fab'); // nose
  line(ctx, x + 28 * s, y - 52 * s, x + 40 * s, y - 50 * s, 'rgba(38,50,56,.55)', 1.6 * s);
  line(ctx, x + 28 * s, y - 56 * s, x + 40 * s, y - 58 * s, 'rgba(38,50,56,.55)', 1.6 * s);
  // tabby stripes on the back
  for (let i = 0; i < 3; i++) curve(ctx, x - 22 * s, y - (44 - i * 11) * s, x - 8 * s, y - (50 - i * 11) * s, x + 2 * s, y - (44 - i * 11) * s, 'rgba(0,0,0,.18)', 4 * s);
}

/** A little bird: body, wing, beak, tail. */
export function bird(ctx, x, y, scale, body, wing) {
  const s = scale;
  poly(ctx, [[x - 14 * s, y], [x - 30 * s, y - 8 * s], [x - 28 * s, y + 4 * s]], wing);
  ellipse(ctx, x, y, 17 * s, 12 * s, body, -0.25);
  circle(ctx, x + 14 * s, y - 9 * s, 9 * s, body);
  poly(ctx, [[x + 21 * s, y - 10 * s], [x + 31 * s, y - 7 * s], [x + 21 * s, y - 5 * s]], '#ff9f2e');
  ellipse(ctx, x - 2 * s, y - 1 * s, 11 * s, 6.5 * s, wing, -0.35);
  circle(ctx, x + 16 * s, y - 11 * s, 2 * s, '#263238');
  line(ctx, x + 2 * s, y + 11 * s, x + 2 * s, y + 17 * s, '#8a5a33', 2.2 * s);
  line(ctx, x + 8 * s, y + 11 * s, x + 8 * s, y + 17 * s, '#8a5a33', 2.2 * s);
}

/** A butterfly with two-tone wings. */
export function butterfly(ctx, x, y, scale, wingA, wingB) {
  const s = scale;
  ellipse(ctx, x - 11 * s, y - 7 * s, 12 * s, 8 * s, wingA, -0.6);
  ellipse(ctx, x + 11 * s, y - 7 * s, 12 * s, 8 * s, wingA, 0.6);
  ellipse(ctx, x - 9 * s, y + 7 * s, 9 * s, 6.5 * s, wingB, 0.6);
  ellipse(ctx, x + 9 * s, y + 7 * s, 9 * s, 6.5 * s, wingB, -0.6);
  circle(ctx, x - 12 * s, y - 8 * s, 3 * s, 'rgba(255,255,255,.8)');
  circle(ctx, x + 12 * s, y - 8 * s, 3 * s, 'rgba(255,255,255,.8)');
  ellipse(ctx, x, y, 3.2 * s, 11 * s, '#37474f');
  circle(ctx, x, y - 12 * s, 4 * s, '#37474f');
  curve(ctx, x, y - 14 * s, x - 8 * s, y - 24 * s, x - 13 * s, y - 25 * s, '#37474f', 1.8 * s);
  curve(ctx, x, y - 14 * s, x + 8 * s, y - 24 * s, x + 13 * s, y - 25 * s, '#37474f', 1.8 * s);
}

/** A terracotta pot with a leafy plant and optional blooms. */
export function pottedPlant(ctx, x, y, scale, bloom) {
  const s = scale;
  for (let i = -2; i <= 2; i++) {
    ellipse(ctx, x + i * 11 * s, y - 52 * s - (2 - Math.abs(i)) * 7 * s, 9 * s, 20 * s, i % 2 ? '#37975f' : '#2e7d4f', i * 0.38);
  }
  if (bloom) { flower(ctx, x - 16 * s, y - 62 * s, 8 * s, bloom); flower(ctx, x + 15 * s, y - 70 * s, 9 * s, bloom); flower(ctx, x, y - 80 * s, 8 * s, bloom); }
  poly(ctx, [[x - 24 * s, y - 34 * s], [x + 24 * s, y - 34 * s], [x + 17 * s, y], [x - 17 * s, y]], '#c65f3d');
  fillRR(ctx, x - 27 * s, y - 42 * s, 54 * s, 11 * s, 4 * s, '#d97a52');
  ellipse(ctx, x, y - 36 * s, 22 * s, 4 * s, '#5d3a24');
}

/** Soft contact shadow under an object. */
export function shadow(ctx, x, y, rx) {
  ellipse(ctx, x, y, rx, rx * 0.18, 'rgba(30,40,30,.18)');
}
