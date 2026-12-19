// Reina, the ASCII cat in the hero.
//
// The picture is the plain text inside <pre id="characters"> in index.html.
// Each character's glyph sets its brightness (see RAMP). When canvas is
// available we redraw that text on a <canvas> so it can glow near the
// pointer, shimmer, and brighten when petted. Otherwise the <pre> stays visible.
import { one, reducedMotion } from './dom.js';

// Characters from darkest to brightest. Position in this string = brightness level.
const RAMP = ' .:-=+~!ilox*X%#@';

// One colour per brightness level (index 0 is the empty space).
const SHADES = ['transparent', '#4e3b79', '#664d9e', '#7658b2', '#8769cc', '#9276dd',
  '#9a7de8', '#a887f7', '#b492ff', '#bd9bff', '#caa5ff', '#d2b4ff', '#dabdff', '#e4cbff', '#efd6ff', '#f9e9ff', '#fffaff'];

const MAX_ROWS = 52;
const CELL_W = 15;              // canvas px per character, horizontally
const CELL_H = 24;              // canvas px per row
const GLOW_RADIUS = 140;        // how far the pointer glow reaches, in canvas px
const SHIMMER_INTERVAL = 64;    // ms between shimmer steps
const SPEECH_DURATION = 1900;   // ms the speech bubble stays up

// What Reina says when petted, in order.
const REACTIONS = ['purr.exe', '> meow_', '=^..^=', 'Hello, human.'];

export function initReina() {
  const art = one('.art');
  const canvas = one('canvas.portrait');
  const pet = one('.pet');
  const thought = one('.thought');
  const characters = one('#characters');
  const ctx = canvas.getContext('2d');

  // Turn the text into a list of drawable cells per row.
  const rows = characters.textContent.replace(/^\n(?=\n)/, '').split('\n').slice(0, MAX_ROWS);
  const sprites = rows.map((line, y) => Array.from(line, (symbol, x) => ({
    x: x * CELL_W + CELL_W / 2,
    y: y * CELL_H + CELL_H / 2,
    symbol,
    level: RAMP.indexOf(symbol),
  })).filter(cell => cell.level > 0));

  let near = null;       // pointer position in canvas px, or null
  let lastNear = null;
  let frame = 0;
  let idleTimer;
  let speechTimer;
  let visible = true;
  let sweep = -5;        // row the shimmer is passing over
  let bright = false;    // true while Reina is "talking"

  // ---------- Drawing ----------
  function renderRow(row) {
    if (!ctx || row < 0 || row >= sprites.length) return;
    ctx.clearRect(0, row * CELL_H, canvas.width, CELL_H);
    for (const cell of sprites[row]) {
      const distance = near ? Math.hypot(cell.x - near.x, cell.y - near.y) : Infinity;
      const light = Math.max(0, Math.ceil((GLOW_RADIUS - distance) / CELL_H));
      const flash = Math.max(0, 3 - Math.abs(row - sweep));
      ctx.fillStyle = SHADES[Math.min(16, cell.level + light + flash + (bright ? 2 : 0))];
      ctx.fillText(cell.symbol, cell.x, cell.y);
    }
  }

  function renderCat() {
    sprites.forEach((_, row) => renderRow(row));
  }

  // Brighten the characters near the pointer. Only redraws affected rows.
  function pointerLight(event) {
    if (!ctx || reducedMotion.matches) return;
    const box = canvas.getBoundingClientRect();
    near = event.type === 'pointerleave' ? null : {
      x: (event.clientX - box.left) * canvas.width / box.width,
      y: (event.clientY - box.top) * canvas.height / box.height,
    };
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      sprites.forEach((_, row) => {
        const y = row * CELL_H + CELL_H / 2;
        const reach = GLOW_RADIUS + 5;
        if ((near && Math.abs(near.y - y) < reach) || (lastNear && Math.abs(lastNear.y - y) < reach)) renderRow(row);
      });
      lastNear = near;
    });
  }

  // A soft band of light that sweeps down the cat while she is on screen.
  function animateText() {
    clearInterval(idleTimer);
    near = null;
    lastNear = null;
    sweep = -5;
    renderCat();
    if (!ctx || !visible || document.hidden || reducedMotion.matches) return;
    idleTimer = setInterval(() => {
      sweep = (sweep + 6) % 131 - 5;
      for (let r = sweep - 3; r <= sweep + 2; r++) renderRow(r);
    }, SHIMMER_INTERVAL);
  }

  if (ctx) {
    ctx.font = 'bold 24px "Courier New", monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    renderCat();
    canvas.hidden = false;
    characters.hidden = true;

    pet.addEventListener('pointermove', pointerLight);
    pet.addEventListener('pointerleave', pointerLight);

    // Pause the shimmer when the cat is scrolled away or the tab is hidden.
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        animateText();
      }).observe(art);
    }
    document.addEventListener('visibilitychange', animateText);
    reducedMotion.addEventListener('change', animateText);
    animateText();
  }

  // ---------- Petting ----------
  function say(message) {
    clearTimeout(speechTimer);
    thought.hidden = false;
    thought.textContent = message;
    bright = !reducedMotion.matches;
    renderCat();
    speechTimer = setTimeout(() => {
      thought.hidden = true;
      thought.textContent = '';
      bright = false;
      renderCat();
    }, SPEECH_DURATION);
  }

  let reaction = 0;
  pet.hidden = false;
  pet.addEventListener('click', () => say(REACTIONS[reaction++ % REACTIONS.length]));
}
