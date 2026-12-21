// Boot: fonts → script + timing → captions → shots. Then draw(t) renders film time t (pure function of t).
// window.OP is the API tools/capture.mjs drives: ready, bootError, duration(), draw(t), frame(t, q), cues(), shots().
import { W, H, setCtx, ctx, clamp, eo, eio, lerp } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { buildShots } from './shots.js';
import { setPalette } from './core/palette.js';
import { beginDepthAudit, endDepthAudit } from './core/kit.js';
import { resolveFactTokens } from './core/facts.js';

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });
let captionsEnabled = false;

function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  ctx.fillStyle = '#171C26'; ctx.fillRect(0, 0, W, H);
  const S = OP._shots; let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const sh = S[i], end = i < S.length - 1 ? S[i + 1].at : T.dur, d = Math.max(0.001, end - sh.at), lt = t - sh.at;
  const progress = eio(clamp(lt / d));
  let from, to, zoomFrom, zoomTo, rollFrom, rollTo;
  if (sh.cameraPath) {
    const cp = sh.cameraPath;
    from = cp.from || sh.cam || [540, 900]; to = cp.to || from;
    zoomFrom = cp.zoomFrom ?? 1; zoomTo = cp.zoomTo ?? (1 + (sh.zoom ?? 0.06));
    rollFrom = cp.rollFrom ?? 0; rollTo = cp.rollTo ?? 0;
  } else {
    from = to = sh.cam || [540, 900]; zoomFrom = 1.02; zoomTo = 1 + (sh.zoom ?? 0.06); rollFrom = rollTo = 0;
  }
  const cx = lerp(from[0], to[0], progress), cy = lerp(from[1], to[1], progress);
  const zoom = lerp(zoomFrom, zoomTo, progress), roll = lerp(rollFrom, rollTo, progress);
  const punch = 1 + 0.035 * (1 - eo(clamp(lt / 0.22)));
  const camera = { panX: to[0] - from[0], panY: to[1] - from[1], dolly: zoomTo - zoomFrom, progress, zoom, roll };
  ctx.save();
  // Camera is now a true viewport transform: look-at, dolly and restrained roll.
  ctx.translate(W / 2, H / 2); ctx.rotate(roll); ctx.scale(zoom * punch, zoom * punch); ctx.translate(-cx, -cy);
  setPalette(sh.palette || 'daylight');
  beginDepthAudit(sh.id, sh.depthOrder);
  try { sh.draw(lt, d, t, camera); } finally { endDepthAudit(); }
  ctx.restore();
  ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  const fade = Math.min(clamp(t / 0.25), clamp((T.dur - t) / 0.35));
  if (fade < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (captionsEnabled) drawCaption(t);
}

(async () => {
  try {
    await document.fonts.load('900 100px Inter'); await document.fonts.load('700 100px Caladea');
    const sourceScript = await (await fetch('script.json', { cache: 'no-store' })).json();
    const script = resolveFactTokens(sourceScript);
    await loadTiming();
    buildCaptions(script);
    captionsEnabled = script.captions?.enabled === true;
    const { shots, cues } = buildShots(script);
    shots.sort((a, b) => a.at - b.at);
    OP._shots = shots; OP.script = script; OP.sourceScript = sourceScript; OP.captionsEnabled = captionsEnabled;
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3), palette: s.palette, cameraMove: s.cameraMove, visualChanges: s.visualChanges, note: s.note || '' }));
    OP.captions = () => captionList().map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' ') }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.ready = true;
    // preview mode (not capture): play in real time, ?t=12.3 to hold a frame
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) draw(+q.get('t'));
      else {
        const audio = new Audio('data/mix.wav'); let t0 = null;
        const btn = document.getElementById('play'); btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => { const t = t0 == null ? 0 : (now - t0) / 1000; draw(t0 == null ? 0 : t); if (t0 != null && t > T.dur) { t0 = null; btn.hidden = false; } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
