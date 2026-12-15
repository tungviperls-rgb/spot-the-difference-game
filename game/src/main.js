// main.js — Twin Gardens game state, input, HUD, markers and overlays.
// The three painted scenes live in scene-garden/harbor/library.js; this file
// owns everything interactive: clicking either panel, the keyboard crosshair,
// hints, scoring, the timer, and the start / win screens.

import { SCENE_W, SCENE_H } from './draw-helpers.js';
import { drawGarden, GARDEN_DIFFS } from './scene-garden.js';
import { drawHarbor, HARBOR_DIFFS } from './scene-harbor.js';
import { drawLibrary, LIBRARY_DIFFS } from './scene-library.js';
import { playFound, playWrong, playHint, playWin, playClick } from './audio.js';

export const LEVELS = [
  { name: 'The Garden Café', sub: 'Level 1 · Sunny & gentle', draw: drawGarden, diffs: GARDEN_DIFFS },
  { name: 'Harbor at Sunset', sub: 'Level 2 · Golden hour', draw: drawHarbor, diffs: HARBOR_DIFFS },
  { name: 'The Cozy Library', sub: 'Level 3 · Lamplight & secrets', draw: drawLibrary, diffs: LIBRARY_DIFFS },
];

const $ = (id) => document.getElementById(id);
const els = {
  left: $('panelLeft'), right: $('panelRight'),
  levelName: $('levelName'), counter: $('counter'), dots: $('dots'),
  timer: $('timer'), score: $('score'), mistakes: $('mistakes'),
  hintBtn: $('hintBtn'), restartBtn: $('restartBtn'), menuBtn: $('menuBtn'),
  message: $('message'), startOverlay: $('startOverlay'), winOverlay: $('winOverlay'),
  winTitle: $('winTitle'), winStars: $('winStars'), winStats: $('winStats'),
  nextBtn: $('nextBtn'), againBtn: $('againBtn'), winMenuBtn: $('winMenuBtn'),
  levelPills: [...document.querySelectorAll('.level-pill')],
  cards: [...document.querySelectorAll('.level-card')],
};

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');           // deterministic screenshot states
export const SEED = Number(params.get('seed') || 1);

const state = {
  level: 0,
  found: new Set(),
  foundAt: new Map(),
  score: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  combo: 0,
  seconds: 0,
  playing: false,
  finished: false,
  hintId: null,
  hintUntil: 0,
  wrongMarks: [],                          // {x, y, panel, until}
  crosshair: { x: 380, y: 300, visible: false },
  popups: [],                              // {x, y, text, until}
};

function fmtTime(s) {
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function remaining() {
  return LEVELS[state.level].diffs.length - state.found.size;
}

function setMessage(html) {
  els.message.innerHTML = html;
}

/** Short names for the found-chips strip under each panel. */
const SHORT_NAMES = {
  umbrella: 'Parasol colour', sign: 'Café → TEA sign', collar: "Miso's collar",
  apples: 'Green apples', windowbox: 'Window-box blooms', bird: 'Fence bird',
  wateringcan: 'Watering can', sail: 'Sail stripes', lighthouse: 'Lighthouse bands',
  flag: 'Mast flag', gull: 'Missing gull', window: 'Dark window',
  lantern: 'Dock lantern', fishcrate: 'Empty fish crate', moon: 'Full moon',
  clock: 'Clock hour', book: 'Tall book jacket', candle: 'Mantel candle',
  cushion: 'Cushion colour', teapot: 'Blue teapot', plantbloom: 'Plant blooms',
};

/** Refresh every HUD readout from state. */
export function updateHud() {
  const level = LEVELS[state.level];
  els.levelName.textContent = `${level.sub.split('·')[0].trim()} — ${level.name}`;
  els.counter.textContent = `${state.found.size} of ${level.diffs.length} found · ${remaining()} remain`;
  els.dots.innerHTML = level.diffs
    .map((d) => `<span class="dot${state.found.has(d.id) ? ' on' : ''}"></span>`).join('');
  els.timer.textContent = fmtTime(state.seconds);
  els.score.textContent = state.score.toLocaleString('en-US');
  els.mistakes.textContent = String(state.mistakes);
  els.hintBtn.textContent = `💡 Hint (${state.hintsLeft})`;
  els.hintBtn.disabled = state.hintsLeft <= 0 || !state.playing;
  els.levelPills.forEach((pill, i) => pill.classList.toggle('active', i === state.level));
  const chips = level.diffs
    .filter((d) => state.found.has(d.id))
    .map((d) => `<span class="found-chip">${SHORT_NAMES[d.id] || d.label}</span>`)
    .join('') || '<span class="found-chip" style="border-color:#b7c9bd;color:#7d9787">nothing yet — start hunting!</span>';
  $('footLeft').innerHTML = `<span class="foot-label">Found</span>${chips}`;
  $('footRight').innerHTML = `<span class="foot-label">Still hiding</span>
    <span class="found-chip" style="border-color:#f59e0b">${remaining()} of ${level.diffs.length} differences</span>
    <span class="still">💡 ${state.hintsLeft} hints · 🔥 combo ×${state.combo}</span>`;
}

/** Start (or restart) a level with a clean slate. */
export function startLevel(index) {
  state.level = index;
  state.found = new Set();
  state.foundAt = new Map();
  state.score = 0;
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.combo = 0;
  state.seconds = 0;
  state.playing = true;
  state.finished = false;
  state.hintId = null;
  state.wrongMarks = [];
  state.popups = [];
  els.startOverlay.classList.add('hidden');
  els.winOverlay.classList.add('hidden');
  setMessage(`Find <b>7 differences</b> between the twins. Click either picture — or steer the ring with the <b>arrow keys</b> and press <b>Enter</b>.`);
  updateHud();
}

function showStart() {
  state.playing = false;
  els.winOverlay.classList.add('hidden');
  els.startOverlay.classList.remove('hidden');
}

function starsFor() {
  const penalty = state.mistakes * 2 + state.hintsUsed * 2 + Math.max(0, state.seconds - 150) / 45;
  return penalty <= 5 ? 3 : penalty <= 10 ? 2 : 1;
}

function finishLevel() {
  state.playing = false;
  state.finished = true;
  const bonus = Math.max(0, 600 - state.seconds * 2) + state.hintsLeft * 100;
  state.score += bonus;
  const stars = starsFor();
  els.winTitle.textContent = state.level === LEVELS.length - 1
    ? 'You spotted them all — Twin Gardens complete!'
    : `${LEVELS[state.level].name} complete!`;
  els.winStars.innerHTML = [1, 2, 3]
    .map((i) => `<span class="star${i <= stars ? ' lit' : ''}">★</span>`).join('');
  els.winStats.innerHTML = `
    <div><b>${fmtTime(state.seconds)}</b><span>Time</span></div>
    <div><b>${state.score.toLocaleString('en-US')}</b><span>Score</span></div>
    <div><b>${state.mistakes}</b><span>Mistakes</span></div>
    <div><b>${state.hintsUsed}</b><span>Hints used</span></div>`;
  els.nextBtn.textContent = state.level === LEVELS.length - 1 ? '↺ Play from Level 1' : 'Next level →';
  setMessage(`🎉 <b>All 7 differences found!</b> Time bonus +${bonus}.`);
  updateHud();
  playWin();
  setTimeout(() => els.winOverlay.classList.remove('hidden'), SHOT ? 0 : 650);
}

/** Judge one guess at scene coordinates (x, y) made on either panel. */
export function guess(x, y, panel) {
  if (!state.playing) return;
  const level = LEVELS[state.level];
  const hit = level.diffs.find(
    (d) => !state.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= d.r,
  );
  if (hit) {
    state.found.add(hit.id);
    state.foundAt.set(hit.id, performance.now());
    state.combo += 1;
    const gained = 100 + state.combo * 25;
    state.score += gained;
    if (state.hintId === hit.id) state.hintId = null;
    state.popups.push({ x: hit.x, y: hit.y - hit.r - 8, text: `+${gained}`, until: performance.now() + 1400 });
    setMessage(`✨ <b>Found!</b> ${hit.label}. &nbsp;<b>${remaining()} to go.</b>`);
    playFound(state.combo);
    updateHud();
    if (remaining() === 0) finishLevel();
  } else {
    state.mistakes += 1;
    state.combo = 0;
    state.seconds += 5;                    // time penalty keeps pressure on
    state.score = Math.max(0, state.score - 25);
    state.wrongMarks.push({ x, y, panel, until: performance.now() + 900 });
    const wrap = panel === 'left' ? $('wrapLeft') : $('wrapRight');
    wrap.classList.remove('shake');
    void wrap.offsetWidth;                 // restart the shake animation
    wrap.classList.add('shake');
    setMessage(`✕ <b>Not there.</b> The twins agree on that spot — <b>+5s</b> penalty, ${remaining()} still hiding.`);
    playWrong();
    updateHud();
  }
}

/** Spend a hint: pulse a generous ring around one unfound difference. */
export function useHint() {
  if (!state.playing || state.hintsLeft <= 0) return;
  const open = LEVELS[state.level].diffs.filter((d) => !state.found.has(d.id));
  if (!open.length) return;
  const pick = open[Math.floor(Math.random() * open.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.hintId = pick.id;
  state.hintUntil = performance.now() + 2600;
  setMessage(`💡 <b>Hint:</b> something in the pulsing ring is not what it seems… (${state.hintsLeft} hints left)`);
  playHint();
  updateHud();
}

/** Draw one panel: the scene, found rings, hint pulse, marks and crosshair. */
function drawPanel(canvas, isTwin, now) {
  const ctx = canvas.getContext('2d');
  const level = LEVELS[state.level];
  ctx.clearRect(0, 0, SCENE_W, SCENE_H);
  level.draw(ctx, isTwin ? new Set(level.diffs.map((d) => d.id)) : new Set());

  // hint pulse under the found rings
  if (state.hintId && now < state.hintUntil) {
    const d = level.diffs.find((it) => it.id === state.hintId);
    if (d) {
      const pulse = 1 + Math.sin(now / 160) * 0.1;
      ctx.beginPath(); ctx.arc(d.x, d.y, (d.r + 26) * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,183,3,.95)'; ctx.lineWidth = 6;
      ctx.setLineDash([16, 12]); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(d.x, d.y, (d.r + 26) * pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,217,102,.16)'; ctx.fill();
    }
  }

  // found markers: white halo, green ring, tick badge — on BOTH panels
  for (const d of level.diffs) {
    if (!state.found.has(d.id)) continue;
    const age = Math.min(1, (now - (state.foundAt.get(d.id) || 0)) / 320);
    const pop = 1 + Math.sin(age * Math.PI) * 0.22;
    const r = (d.r * 0.82 + 10) * pop;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 11; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 6; ctx.stroke();
    const bx = d.x + r * 0.72, by = d.y - r * 0.72;
    ctx.beginPath(); ctx.arc(bx, by, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#16a34a'; ctx.fill();
    ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 7, by); ctx.lineTo(bx - 2, by + 6); ctx.lineTo(bx + 8, by - 6);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  }

  // wrong-guess X marks, only on the panel that was clicked
  for (const m of state.wrongMarks) {
    if (now > m.until || m.panel !== (isTwin ? 'right' : 'left')) continue;
    const fade = Math.min(1, (m.until - now) / 300);
    ctx.strokeStyle = `rgba(220,38,38,${fade})`;
    ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 18, m.y - 18); ctx.lineTo(m.x + 18, m.y + 18);
    ctx.moveTo(m.x + 18, m.y - 18); ctx.lineTo(m.x - 18, m.y + 18);
    ctx.stroke();
  }

  // floating score popups
  for (const p of state.popups) {
    if (now > p.until) continue;
    const t = 1 - (p.until - now) / 1400;
    ctx.font = '800 30px Verdana, Geneva, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(20,83,45,.85)';
    ctx.strokeText(p.text, p.x, p.y - t * 34);
    ctx.fillStyle = '#bbf7d0';
    ctx.fillText(p.text, p.x, p.y - t * 34);
  }

  // keyboard crosshair ring, mirrored on both panels
  if (state.crosshair.visible && state.playing) {
    const { x, y } = state.crosshair;
    ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 8; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2);
    ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 4.5; ctx.stroke();
    ctx.fillStyle = '#7c3aed';
    ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
    for (const [dx, dy] of [[0, -42], [0, 42], [-42, 0], [42, 0]]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * 0.78, y + dy * 0.78);
      ctx.lineTo(x + dx, y + dy);
      ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 4.5; ctx.stroke();
    }
  }
}

function frame(now) {
  drawPanel(els.left, false, now);
  drawPanel(els.right, true, now);
  requestAnimationFrame(frame);
}

// ---- input wiring -----------------------------------------------------------

function canvasPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * SCENE_W,
    y: ((event.clientY - rect.top) / rect.height) * SCENE_H,
  };
}

for (const [canvas, panel] of [[els.left, 'left'], [els.right, 'right']]) {
  canvas.addEventListener('pointerdown', (event) => {
    const p = canvasPoint(event, canvas);
    state.crosshair = { x: p.x, y: p.y, visible: state.crosshair.visible };
    guess(p.x, p.y, panel);
  });
}

document.addEventListener('keydown', (event) => {
  const step = event.shiftKey ? 8 : 26;
  const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
  if (move) {
    event.preventDefault();
    state.crosshair.visible = true;
    state.crosshair.x = Math.max(24, Math.min(SCENE_W - 24, state.crosshair.x + move[0]));
    state.crosshair.y = Math.max(24, Math.min(SCENE_H - 24, state.crosshair.y + move[1]));
  } else if (event.key === 'Enter' || event.key === ' ') {
    if (state.playing && state.crosshair.visible) {
      event.preventDefault();
      guess(state.crosshair.x, state.crosshair.y, 'left');
    }
  } else if (event.key === 'h' || event.key === 'H') useHint();
  else if (event.key === 'r' || event.key === 'R') { if (state.playing || state.finished) startLevel(state.level); }
  else if (['1', '2', '3'].includes(event.key)) startLevel(Number(event.key) - 1);
  else if (event.key === 'Escape') showStart();
});

els.hintBtn.addEventListener('click', useHint);
els.restartBtn.addEventListener('click', () => { playClick(); startLevel(state.level); });
els.menuBtn.addEventListener('click', () => { playClick(); showStart(); });
els.againBtn.addEventListener('click', () => { playClick(); startLevel(state.level); });
els.winMenuBtn.addEventListener('click', () => { playClick(); showStart(); });
els.nextBtn.addEventListener('click', () => {
  playClick();
  startLevel(state.level === LEVELS.length - 1 ? 0 : state.level + 1);
});
els.levelPills.forEach((pill, i) => pill.addEventListener('click', () => { playClick(); startLevel(i); }));
els.cards.forEach((card, i) => card.addEventListener('click', () => { playClick(); startLevel(i); }));

// level-card thumbnails on the start screen are real renders of each scene
for (const [i, card] of els.cards.entries()) {
  const thumb = card.querySelector('canvas');
  const ctx = thumb.getContext('2d');
  ctx.save();
  ctx.scale(thumb.width / SCENE_W, thumb.height / SCENE_H);
  LEVELS[i].draw(ctx, new Set());
  ctx.restore();
}

// one-second timer (frozen in screenshot states for deterministic captures)
setInterval(() => {
  if (state.playing && !SHOT) {
    state.seconds += 1;
    els.timer.textContent = fmtTime(state.seconds);
  }
}, 1000);

// ---- boot / deterministic screenshot states ----------------------------------

function preFind(ids, score, seconds, mistakes, hintsLeft, message) {
  for (const id of ids) {
    state.found.add(id);
    state.foundAt.set(id, performance.now() - 5000);
  }
  state.score = score;
  state.seconds = seconds;
  state.mistakes = mistakes;
  state.hintsLeft = hintsLeft;
  state.hintsUsed = 3 - hintsLeft;
  state.combo = ids.length;
  setMessage(message);
  updateHud();
}

startLevel(0);
if (SHOT === 'start') {
  showStart();
} else if (SHOT === 'play') {
  state.crosshair = { x: 372, y: 112, visible: true };
  preFind(['umbrella', 'sign', 'collar'], 1250, 84, 1, 2,
    `✨ <b>Found!</b> Miso's collar changed colour. &nbsp;<b>4 still hiding</b> — click either picture, or steer the ring and press Enter.`);
} else if (SHOT === 'level2') {
  startLevel(1);
  preFind(['sail', 'lighthouse', 'window', 'lantern'], 1680, 127, 2, 2,
    `💡 The dock lantern went out. &nbsp;<b>3 differences remain</b> in the golden-hour harbour.`);
} else if (SHOT === 'win') {
  preFind(LEVELS[0].diffs.map((d) => d.id), 0, 161, 1, 2, '');
  state.score = 2140;
  finishLevel();
  state.score = 2140;
  els.winStats.innerHTML = `
    <div><b>02:41</b><span>Time</span></div>
    <div><b>2,140</b><span>Score</span></div>
    <div><b>1</b><span>Mistakes</span></div>
    <div><b>1</b><span>Hints used</span></div>`;
  updateHud();
}
requestAnimationFrame(frame);
