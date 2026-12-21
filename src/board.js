// Motion-layer board: every primitive in the animation layer, side by side, for visual QA.
// Not a film. It renders at whatever frame the page sets (16:9 or 9:16), so scale-from-frame
// can be checked in both aspects.
//   PAGE=board.html ASPECT_RATIO=16:9 node tools/capture.mjs frames review/motion "0,0.25,0.5"
import { W, H, ctx, setCtx } from './core/lib.js';
import { setPalette, color as C } from './core/palette.js';
import * as M from './core/motion.js';
import * as W3 from './core/world.js';

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));

const OP = (window.OP = { ready: false });
const DUR = 2.0;
// ?panel=N renders one primitive alone at full frame, for the per-primitive QA stills.
const ONLY = new URLSearchParams(location.search).get('panel');

function panel(x, y, w, h, fill = 'rgba(20,34,48,0.55)') {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
}

function draw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  setPalette('daylight');
  ctx.fillStyle = '#182430'; ctx.fillRect(0, 0, W, H);

  const cols = ONLY != null ? 1 : (H > W ? 1 : 2), rows = ONLY != null ? 1 : (H > W ? 8 : 4);
  const pw = W / cols, ph = H / rows;
  const cell = (i) => ONLY != null ? { x: 0, y: 0, w: W, h: H } : ({ x: (i % cols) * pw, y: Math.floor(i / cols) * ph, w: pw, h: ph });

  // 1 · walk cycle: six phases of the same figure, half a stride apart
  if (ONLY == null || ONLY === '1') {
    const c = cell(0); panel(c.x, c.y, c.w, c.h);
    ctx.save(); ctx.translate(c.x, c.y);
    // light ground band: trouser tones are dark and vanish against the board's dark panel
    ctx.fillStyle = C('groundLight'); ctx.fillRect(0, ph * 0.62, pw, ph * 0.38);
    for (let i = 0; i < 6; i++) {
      W3.person({ x: pw * (0.08 + i * 0.168), y: ph * (ONLY != null ? 0.84 : 0.9), scale: ONLY != null ? 1.55 : 0.86, action: 'walk', walk: i * (Math.PI / 3) + t * 2.2,
        facing: 1, seed: i + 2, hat: i === 2 ? 'cap' : i === 4 ? 'beanie' : undefined, bag: i === 1 });
    }
    ctx.restore();
  }
  // 2 · crowd lanes with depth scaling
  if (ONLY == null || ONLY === '2') {
    const c = cell(1); panel(c.x, c.y, c.w, c.h);
    ctx.save(); ctx.translate(c.x, c.y);
    ctx.fillStyle = C('skyBottom'); ctx.fillRect(0, 0, pw, ph * 0.42);
    ctx.fillStyle = C('wallCool'); ctx.fillRect(0, ph * 0.42, pw, ph * 0.14);
    ctx.fillStyle = C('road'); ctx.fillRect(0, ph * 0.56, pw, ph * 0.44);
    W3.walkers({ t, seed: 4, span: pw + 300, x: -150, lanes: [
      { y: ph * 0.62, scale: 0.55, speed: 52, count: 8, dir: 1 },
      { y: ph * 0.72, scale: 0.75, speed: 74, count: 6, dir: -1 },
      { y: ph * 0.92, scale: 1.0, speed: 104, count: 5, dir: 1 },
    ] });
    ctx.restore();
  }
  // 3 · rain and fog over a street strip
  if (ONLY == null || ONLY === '3') {
    const c = cell(2); panel(c.x, c.y, c.w, c.h);
    ctx.save(); ctx.translate(c.x, c.y);
    ctx.fillStyle = C('skyDeep'); ctx.fillRect(0, 0, pw, ph * 0.45);
    ctx.fillStyle = C('road'); ctx.fillRect(0, ph * 0.45, pw, ph * 0.55);
    M.rain({ t, count: 110, area: { x: 0, y: 0, w: pw, h: ph }, speed: 1300, len: 26, slant: 0.14 });
    M.fog({ t, y: ph * 0.3, height: ph * 0.24, alpha: 0.26, bands: 3 });
    ctx.restore();
  }
  // 4 · two-hand exchange
  if (ONLY == null || ONLY === '4') {
    const c = cell(3); panel(c.x, c.y, c.w, c.h);
    ctx.save(); ctx.translate(c.x, c.y);
    ctx.fillStyle = C('woodLight'); ctx.fillRect(0, 0, pw, ph);
    ctx.fillStyle = C('wood'); ctx.fillRect(0, ph * 0.74, pw, ph * 0.26);
    M.exchange({ t, at: 0, dur: DUR, size: ph * 0.2, meet: [pw * 0.5, ph * 0.48], item: 'sim', itemSize: ph * 0.16,
      a: { from: [pw * 0.05, ph * 0.56], rest: [pw * 0.01, ph * 0.64] },
      b: { from: [pw * 0.95, ph * 0.42], rest: [pw * 0.99, ph * 0.34] } });
    ctx.restore();
  }
  // 5 · door open states
  if (ONLY == null || ONLY === '5') {
    const c = cell(4); panel(c.x, c.y, c.w, c.h);
    ctx.save(); ctx.translate(c.x, c.y);
    ctx.fillStyle = C('wallLight'); ctx.fillRect(0, 0, pw, ph);
    ctx.fillStyle = C('roadLight'); ctx.fillRect(0, ph * 0.88, pw, ph * 0.12);
    [0, 0.35, 0.7, 1].forEach((open, i) => {
      M.door({ x: pw * (0.14 + i * 0.24), y: ph * 0.88, w: pw * 0.1, h: ph * 0.68, open, glass: true });
    });
    ctx.restore();
  }
  // 6 · clock at three rates
  if (ONLY == null || ONLY === '6') {
    const c = cell(5); panel(c.x, c.y, c.w, c.h);
    ctx.save(); ctx.translate(c.x, c.y);
    ctx.fillStyle = C('wallCool'); ctx.fillRect(0, 0, pw, ph);
    [1, 7, 60].forEach((rate, i) => {
      M.clock({ x: pw * (0.2 + i * 0.3), y: ph * 0.52, r: Math.min(ph * 0.32, pw * 0.13), t, rate, hour0: 10, minute0: 9 });
    });
    ctx.restore();
  }
  // 7 · stairs and a figure climbing them
  if (ONLY == null || ONLY === '7') {
    const c = cell(6); panel(c.x, c.y, c.w, c.h);
    ctx.save(); ctx.translate(c.x, c.y);
    ctx.fillStyle = C('wallStone'); ctx.fillRect(0, 0, pw, ph);
    const st = { x: pw * 0.1, y: ph * 0.92, steps: 6, rise: ph * 0.09, run: pw * 0.1, dir: 1 };
    M.stairs(st);
    const path = M.stairPath(st);
    const total = M.pathLength(path);
    const d = (0.15 + 0.75 * (t / DUR)) * total;
    W3.personOnPath({ path, dist: d, speed: 90, scale: ONLY != null ? 1.45 : 0.8, seed: 8 });
    ctx.restore();
  }
  // 8 · held prop, and a figure walking the other way
  if (ONLY == null || ONLY === '8') {
    const c = cell(7); panel(c.x, c.y, c.w, c.h);
    ctx.save(); ctx.translate(c.x, c.y);
    ctx.fillStyle = C('groundLight'); ctx.fillRect(0, 0, pw, ph);
    ctx.fillStyle = C('ground'); ctx.fillRect(0, ph * 0.8, pw, ph * 0.2);
    W3.personOnPath({ path: [[pw * 0.1, ph * 0.8], [pw * 0.9, ph * 0.8]], dist: t * 120 + 40, speed: 120, scale: ONLY != null ? 1.5 : 0.92, seed: 12, hat: 'cap', action: 'walk' });
    W3.person({ x: pw * 0.74, y: ph * 0.8, scale: ONLY != null ? 1.5 : 0.9, action: 'phone', walk: t * 4, facing: -1, seed: 5, bag: true });
    ctx.restore();
  }
}

OP.draw = draw;
OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
OP.duration = () => DUR;
OP.ready = true;
if (!location.search.includes('capture')) { const t0 = performance.now(); const loop = () => { draw(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
