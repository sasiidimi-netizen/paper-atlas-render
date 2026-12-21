// Executes every shipped Paper Atlas example shot against a mock Canvas context.
// This catches runtime drawing errors and depth-order regressions; it is not a visual render.
import fs from 'node:fs';
import { setCtx } from '../src/core/lib.js';
import { T } from '../src/core/timing.js';
import { setPalette } from '../src/core/palette.js';
import { beginDepthAudit, endDepthAudit } from '../src/core/kit.js';
import { resolveFactTokens } from '../src/core/facts.js';
import { buildShots } from '../src/shots.js';

globalThis.Path2D ||= class {
  moveTo() {} lineTo() {} bezierCurveTo() {} quadraticCurveTo() {}
  closePath() {} ellipse() {} rect() {} arc() {} roundRect() {}
};
const noop = () => {};
const gradient = () => ({ addColorStop: noop });
const fakeContext = new Proxy({
  createLinearGradient: gradient,
  createRadialGradient: gradient,
  measureText: value => ({ width: String(value).length * 18 }),
  roundRect: noop,
  globalAlpha: 1,
  canvas: { width: 1080, height: 1920 },
}, {
  get(target, key) { return key in target ? target[key] : noop; },
  set(target, key, value) { target[key] = value; return true; },
});
setCtx(fakeContext);

const script = resolveFactTokens(JSON.parse(fs.readFileSync(new URL('../script.json', import.meta.url), 'utf8')));
const lines = JSON.parse(fs.readFileSync(new URL('../data/lines.json', import.meta.url), 'utf8'));
const words = JSON.parse(fs.readFileSync(new URL('../data/words.json', import.meta.url), 'utf8'));
T.dur = lines.duration; T.lines = lines.lines; T.words = words;
const { shots } = buildShots(script);
for (let i = 0; i < shots.length; i++) {
  const shot = shots[i];
  const start = shot.at;
  const end = shots[i + 1]?.at ?? T.dur;
  const duration = end - start;
  const sampleTimes = [...new Set([0, Math.min(0.65, duration / 2), Math.max(0, duration - 0.05)])];
  for (const localTime of sampleTimes) {
    const camera = {
      panX: shot.cameraPath.to[0] - shot.cameraPath.from[0],
      panY: shot.cameraPath.to[1] - shot.cameraPath.from[1],
      dolly: shot.cameraPath.zoomTo - shot.cameraPath.zoomFrom,
      progress: duration ? localTime / duration : 0,
      zoom: shot.cameraPath.zoomFrom,
      roll: shot.cameraPath.rollFrom,
    };
    setPalette(shot.palette);
    beginDepthAudit(shot.id, shot.depthOrder);
    try {
      shot.draw(localTime, duration, start + localTime, camera);
    } catch (error) {
      throw new Error(`${shot.id} failed at +${localTime.toFixed(2)}s: ${error.stack || error}`);
    } finally {
      endDepthAudit();
    }
  }
}
console.log(`SHOT SMOKE TEST PASSED — ${shots.length} shots × multiple time samples; palette + draw order exercised.`);
