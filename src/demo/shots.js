// Paper Atlas motion demo — 18 s, no on-screen text, camera completely still in every shot.
// The only thing that moves is what the motion layer draws: people, rain, hands, a door, a clock.
import { ctx, W, H, TAU, clamp, lerp, rnd } from '../core/lib.js';
import { color as C } from '../core/palette.js';
import { beginDepthAudit, endDepthAudit, depthLayer } from '../core/kit.js';
import * as M from '../core/motion.js';
import * as W3 from '../core/world.js';
import * as S from './scene.js';

const rr = (x, y, w, h, r, fill, stroke, sw) => {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = sw || 2; ctx.stroke(); }
};

// ------------------------------------------------------------------ D1: the street
function streetShot(lt, d, t) {
  S.sky(t);
  depthLayer(0.08, null, () => S.cityLine(t));
  depthLayer(0.3, null, () => S.roadDetail(t));
  depthLayer(0.34, null, () => {
    S.shop(t);
    S.lamp(t);
  });
  // far pavement lane: small, hazy, walking the other way
  depthLayer(0.46, null, () => {
    W3.walkers({ t, seed: 5, span: W + 260, x: -130, lanes: [
      { y: S.GROUND + H * 0.035, scale: 0.46, speed: 44, count: 13, dir: -1, tint: 0.3 },
      { y: S.GROUND + H * 0.075, scale: 0.6, speed: 58, count: 10, dir: 1, tint: 0.18 },
    ] });
  });
  depthLayer(0.62, null, () => {
    W3.walkers({ t, seed: 9, span: W + 360, x: -180, lanes: [
      { y: S.GROUND + H * 0.15, scale: 0.82, speed: 84, count: 8, dir: 1, tint: 0.07 },
    ] });
  });
  // two people crossing the road itself, so the street has traffic and the crowd a reason to be here
  depthLayer(0.7, null, () => {
    W3.personOnPath({ path: [[-120, H * 0.855], [W + 120, H * 0.85]], dist: 40 + t * 96, speed: 96, scale: 0.62, seed: 41, hat: 'cap', action: 'walk' });
    W3.personOnPath({ path: [[W + 140, H * 0.905], [-140, H * 0.9]], dist: 90 + t * 78, speed: 78, scale: 0.72, seed: 47, bag: true, action: 'walk' });
  });
  // near lane: biggest figures, walking right to left across the lens
  depthLayer(0.9, null, () => {
    W3.walkers({ t, seed: 17, span: W + 520, x: -260, lanes: [
      { y: H * 0.965, scale: 1.22, speed: 126, count: 6, dir: -1 },
    ] });
  });
  S.wetRoad(t);
  depthLayer(0.97, null, () => { S.rain(t); S.haze(t); });
}

// ------------------------------------------------------------------ D2: the hand-over
// Inside the shop: cream wall, a shelf of goods, the window with rain on it, the counter. The two
// hands pass the SIM over that counter, so the moment happens somewhere instead of on a colour.
function handoverShot(lt, d, t) {
  depthLayer(0.12, null, () => S.shopInterior(t));
  depthLayer(0.6, null, () => S.counter(H * 0.72));
  depthLayer(0.86, null, () => {
    // a receipt pad and a pencil cup on the counter: the shop is in use, and nothing about them moves
    ctx.save();
    ctx.fillStyle = C('paperLight'); ctx.strokeStyle = C('inkDeep'); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(W * 0.14, H * 0.755, H * 0.12, H * 0.045, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C('metal'); ctx.beginPath(); ctx.roundRect(W * 0.845, H * 0.73, H * 0.055, H * 0.07, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C('yellow'); ctx.beginPath(); ctx.moveTo(W * 0.862, H * 0.73); ctx.lineTo(W * 0.868, H * 0.665); ctx.lineTo(W * 0.874, H * 0.73); ctx.fill();
    ctx.restore();
    M.exchange({
      t: lt, at: 0.2, dur: d - 0.45, size: H * 0.3, take: 0.46,
      meet: [W * 0.5, H * 0.655],
      item: 'sim', itemSize: H * 0.1, itemAngle: -0.08,
      a: { from: [W * 0.02, H * 0.75], rest: [-W * 0.05, H * 0.8], sleeve: C('blue') },
      b: { from: [W * 0.98, H * 0.58], rest: [W * 1.05, H * 0.52], sleeve: C('red') },
    });
  });
}

// ------------------------------------------------------------------ D3: the clock
function clockShot(lt, d, t) {
  S.sky(t);
  depthLayer(0.08, null, () => {
    S.cityLine(t);
    S.roadDetail(t);
    S.shop(t);
  });
  // the wall clock, mounted over the shop, hands turning fast
  depthLayer(0.55, null, () => {
    const cx = W * 0.3, cy = H * 0.34, r = H * 0.18;
    ctx.save();
    // it stands on a post that lands on the pavement: nothing hangs off the sky
    ctx.strokeStyle = C('metalDark'); ctx.lineWidth = 15;
    ctx.beginPath(); ctx.moveTo(cx, cy + r * 0.85); ctx.lineTo(cx, S.GROUND + H * 0.012); ctx.stroke();
    ctx.fillStyle = C('metalDark');
    ctx.beginPath(); ctx.roundRect(cx - 30, S.GROUND - H * 0.004, 60, H * 0.018, 5); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, r * 1.12, 0, TAU); ctx.fill();
    M.clock({ x: cx, y: cy, r, t, rate: 24, hour0: 9, minute0: 40, secondColor: C('red') });
    ctx.restore();
  });
  depthLayer(0.7, null, () => {
    W3.walkers({ t, seed: 21, span: W + 320, x: -160, lanes: [
      { y: S.GROUND + H * 0.02, scale: 0.6, speed: 60, count: 8, dir: -1, tint: 0.2 },
      { y: S.GROUND + H * 0.1, scale: 0.86, speed: 92, count: 6, dir: 1, tint: 0.05 },
    ] });
  });
  S.wetRoad(t);
  depthLayer(0.97, null, () => { S.rain(t); S.haze(t); });
}

// ------------------------------------------------------------------ D4: the doorway
function doorwayShot(lt, d, t) {
  S.sky(t);
  depthLayer(0.08, null, () => { S.cityLine(t); S.roadDetail(t); });
  depthLayer(0.34, null, () => { S.shop(t); S.lamp(t); });
  const dw = S.doorway(t, { open: M.openClosed({ t: lt, at: 0.45, openDur: 0.85, holdDur: 1.7, closeDur: 0.9 }) });
  // the customer the line is about: street → both steps → through the door
  depthLayer(0.72, null, () => {
    const st = M.stairPath({ x: dw.doorX - dw.doorW * 0.7, y: S.GROUND + 2, steps: 2, rise: dw.stepRise, run: dw.stepRun });
    const path = [[dw.doorX - 210, S.GROUND + 2], ...st, [dw.doorX, dw.doorBase]];
    const total = M.pathLength(path);
    const speed = 138;
    const dist = speed * Math.max(0, lt - 0.25);
    const look = { seed: 33, hat: 'cap', bag: true, shirt: C('blue'), pants: C('trouserTones') && undefined };
    if (dist < total) {
      W3.personOnPath({ path, dist, speed, scale: 1.06, ...look });
    } else {
      // inside: clipped to the opening and stepping away from the lens
      const into = clamp((dist - total) / 70, 0, 1);
      ctx.save();
      ctx.beginPath(); ctx.rect(dw.doorX - dw.doorW * 0.5, dw.doorBase - dw.doorH, dw.doorW, dw.doorH); ctx.clip();
      W3.personOnPath({ path: [[dw.doorX, dw.doorBase], [dw.doorX, dw.doorBase - 30]], dist: into * 30, scale: 1.06 * (1 - 0.34 * into), ...look });
      ctx.restore();
    }
  });
  S.wetRoad(t);
  depthLayer(0.97, null, () => { S.rain(t, { count: 180 }); S.haze(t); });
}

// ------------------------------------------------------------------ D5: a fact, not an action
// Deliberately still: the card alone on the counter, no crowd, no weather, no camera move. The line
// this shot serves is a fact ("the card was on the counter"), so the frame is allowed to be still.
function stillShot(lt, d, t) {
  depthLayer(0.12, null, () => S.shopInterior(t));
  depthLayer(0.6, null, () => S.counter(H * 0.6));
  depthLayer(0.86, null, () => {
    ctx.save();
    const cy2 = H * 0.7;
    const pool = ctx.createRadialGradient(W * 0.46, cy2, H * 0.02, W * 0.46, cy2, H * 0.4);
    pool.addColorStop(0, 'rgba(255,246,214,0.55)'); pool.addColorStop(0.6, 'rgba(255,236,190,0.2)'); pool.addColorStop(1, 'rgba(255,236,190,0)');
    ctx.fillStyle = pool; ctx.fillRect(0, cy2 - H * 0.35, W, H * 0.5);
    ctx.fillStyle = 'rgba(60,40,24,0.26)';
    ctx.beginPath(); ctx.ellipse(W * 0.46 + 12, cy2 + 26, H * 0.1, H * 0.018, 0, 0, TAU); ctx.fill();
    M.propSIM(W * 0.46, cy2, -0.1, H * 0.17);
    const vg = ctx.createRadialGradient(W * 0.5, cy2 - H * 0.15, H * 0.3, W * 0.5, cy2 - H * 0.15, H * 1.0);
    vg.addColorStop(0, 'rgba(120,92,60,0)'); vg.addColorStop(1, 'rgba(120,92,60,0.34)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  });
}

export function buildDemoShots() {
  const shots = [
    { id: 'D1', at: 0, palette: 'daylight', note: 'a rainy street where people walk past a lit shop', draw: streetShot },
    { id: 'D2', at: 6.2, palette: 'daylight', note: 'a card is handed from one hand to another', draw: handoverShot },
    { id: 'D3', at: 10.2, palette: 'daylight', note: 'the clock turns while people keep arriving', draw: clockShot },
    { id: 'D4', at: 13.6, palette: 'daylight', note: 'he climbs the steps and goes in through the door', draw: doorwayShot },
    { id: 'D5', at: 16.8, palette: 'daylight', note: 'still: the card alone on the counter (a fact, not an action)', draw: stillShot },
  ];
  return { shots, duration: 19.4 };
}
