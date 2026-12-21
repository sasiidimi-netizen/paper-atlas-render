// Responsive frame helpers. Use these for every new shot layout instead of fixed pixel coordinates.
import { FRAME, W, H } from './lib.js';
export { FRAME, W, H };
export const center = Object.freeze({ x: W / 2, y: H / 2 });
export const x = (fraction) => fraction * W;
export const y = (fraction) => fraction * H;
export const unit = (fraction) => fraction * Math.min(W, H);
export const rect = (x0, y0, w, h) => ({ x: x0 * W, y: y0 * H, w: w * W, h: h * H });
export const designScale = Math.min(W / 1080, H / 1920);
export const designOffset = Object.freeze({ x: (W - 1080 * designScale) / 2, y: (H - 1920 * designScale) / 2 });
