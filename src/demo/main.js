// Motion demo boot: fixed 18 s timeline, camera never moves, no captions, no narration.
// window.OP exposes the same API tools/capture.mjs drives for the shipped example.
import { W, H, setCtx, clamp, ctx } from '../core/lib.js';
import { setPalette } from '../core/palette.js';
import { beginDepthAudit, endDepthAudit } from '../core/kit.js';
import { buildDemoShots } from './shots.js';

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));
const { shots, duration } = buildDemoShots();
const OP = (window.OP = { ready: false });

function draw(t) {
  t = clamp(t, 0, duration - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  ctx.fillStyle = '#101820'; ctx.fillRect(0, 0, W, H);
  let i = shots.length - 1; while (i > 0 && shots[i].at > t) i--;
  const sh = shots[i];
  const end = i < shots.length - 1 ? shots[i + 1].at : duration;
  const lt = t - sh.at, d = Math.max(0.001, end - sh.at);
  setPalette(sh.palette);
  beginDepthAudit(sh.id, ['far', 'middle', 'near', 'foreground']);
  try { sh.draw(lt, d, t, null); } finally { endDepthAudit(); }
  // a short fade at each cut, so the demo reads as a film and not a test pattern
  const edge = Math.min(clamp(lt / 0.14), clamp((d - lt) / 0.14));
  if (edge < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - edge; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
}

OP.draw = draw;
OP.frame = (t, q = 0.93) => { draw(t); return cv.toDataURL('image/jpeg', q); };
OP.duration = () => duration;
OP.shots = () => shots.map((s, i) => ({ id: s.id, at: s.at, end: i < shots.length - 1 ? shots[i + 1].at : duration, palette: s.palette, note: s.note }));
OP.captions = () => [];   // the demo carries no on-screen text
OP.ready = true;
if (!location.search.includes('capture')) {
  const q = new URLSearchParams(location.search);
  if (q.has('t')) draw(+q.get('t'));
  else { const t0 = performance.now(); const loop = () => { draw(((performance.now() - t0) / 1000) % duration); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
}
