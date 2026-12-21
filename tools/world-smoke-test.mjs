// Fast no-dependency smoke test for Paper Atlas world helpers.
// This executes drawing code with a mock Canvas context; it is not a visual render.
import { setCtx } from '../src/core/lib.js';
import * as W from '../src/core/world.js';
import { setPalette, paletteNames } from '../src/core/palette.js';
import { beginDepthAudit, depthLayer, endDepthAudit } from '../src/core/kit.js';

globalThis.Path2D ||= class { moveTo(){} lineTo(){} bezierCurveTo(){} quadraticCurveTo(){} closePath(){} ellipse(){} rect(){} arc(){} roundRect(){} };
const noop = () => {};
const gradient = () => ({ addColorStop: noop });
const fake = new Proxy({
  createLinearGradient: gradient, createRadialGradient: gradient,
  measureText: (value) => ({ width: String(value).length * 18 }), roundRect: noop, globalAlpha: 1,
}, { get(target, key) { return key in target ? target[key] : noop; }, set(target, key, value) { target[key] = value; return true; } });
setCtx(fake);
for (const name of paletteNames()) {
  setPalette(name);
  W.sky({ time: 1.25, seed: 7 }); W.cloud(140, 240, 0.9, 1.2); W.hills({ time: 1.25 }); W.ground(); W.road();
  W.tree(120, 1280, 0.9, 7); W.cityBlock({ seed: 7 });
  W.person({ x: 180, y: 1500, scale: 1.8, action: 'walk', walk: 1.1, seed: 3 });
  W.person({ x: 380, y: 1500, scale: 1.8, action: 'shrug', seed: 4, beard: true, hat: 'bowler' });
  W.person({ x: 600, y: 1500, scale: 1.6, action: 'phone', seed: 8, hairStyle: 'long' });
  W.crowd({ x: 70, y: 1510, count: 6, seed: 7 });
  W.storefront({ x: 540, y: 1450, w: 650, h: 600, sign: 'TEST SHOP', awning: true });
  W.telecomTower({ x: 850, y: 1450, h: 700, signal: true }); W.van({ x: 540, y: 1700, brand: 'TEST' });
  W.smartphone({ x: 540, y: 900, mode: 'data' }); W.signalWaves(540, 900, 0.75);
  W.environment({ urban: true, seed: 4, roadY: 1450, time: 1.25 });
}
beginDepthAudit('smoke-depth-order');
depthLayer(0.1, null, noop); depthLayer(0.4, null, noop); depthLayer(0.7, null, noop); depthLayer(0.9, null, noop); endDepthAudit();
beginDepthAudit('smoke-depth-reversal');
depthLayer(0.8, null, noop);
let reversed = false; try { depthLayer(0.2, null, noop); } catch (e) { reversed = /occlusion order reversed/.test(e.message); }
try { endDepthAudit(); } catch {}
if (!reversed) throw new Error('Depth-order regression was not detected');
console.log(`WORLD SMOKE TEST PASSED — ${paletteNames().length} palettes, environments, character actions and depth-order guards.`);
