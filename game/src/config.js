// World coordinates use a 1200 × 800 canvas: right is +x, down is +y.
export const FIELD = { left: 128, right: 1072, top: 252, bottom: 666, cy: 459, goalTop: 402, goalBottom: 516 };
export const COLORS = { amber: '#ffc05a', teal: '#39dbca', ink: '#101f2d', white: '#edf4ea', muted: '#91a8b6' };
export const MATCH_SECONDS = 120;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const direction = (x, y) => { const n = Math.hypot(x, y) || 1; return { x: x / n, y: y / n }; };
export const attack = team => team === 0 ? 1 : -1;
