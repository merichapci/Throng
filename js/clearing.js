// The screen axes are x-y and x+y. Extrude the old diamond along
// (1,1) without scaling its tiles or moving any existing save coordinates.
export const WIDTH = 22;
export const SIZE = WIDTH + 13;
export function insideClearing(x,y,inset=0) {
  return x>=inset && y>=inset && x<=SIZE-inset && y<=SIZE-inset
    && Math.abs(x-y)<=WIDTH-inset;
}
export function constrainSide(o,a="x",b="y") {
  const delta=o[a]-o[b], excess=Math.abs(delta)-(WIDTH-0.6);
  if(excess>0) {
    const shift=Math.sign(delta)*excess/2;
    o[a]-=shift;
    o[b]+=shift;
  }
}
// v192 bridge: one crossing Tommy discovers and builds himself at a
// fixed narrow point, so every system (movement, targeting, restore,
// background heartbeat) agrees on where crossing is safe. He still
// never wades: off-bridge river targets stay unreachable.
export const BRIDGE_Y = 18;
export const riverCenterAt = (y) => y - 8.6 + (Math.floor(y / 2.2) % 2 === 0 ? 0.85 : -0.85);
export const BRIDGE_CENTER_X = riverCenterAt(BRIDGE_Y);
export const BRIDGE_EAST = { x: BRIDGE_CENTER_X + 2.2, y: BRIDGE_Y };
export const BRIDGE_WEST = { x: BRIDGE_CENTER_X - 2.2, y: BRIDGE_Y };
export function onBridge(x, y) {
  return Math.abs(y - BRIDGE_Y) <= 0.65
    && x >= BRIDGE_WEST.x - 0.25 && x <= BRIDGE_EAST.x + 0.25;
}
export function bankSide(x, y) {
  if (x > riverCenterAt(y) + 1.3) return "east";
  if (x < riverCenterAt(y) - 1.3) return "west";
  return "river";
}
export function ensureBridge(w) {
  if (!w || typeof w !== "object") return null;
  if (!w.bridge || typeof w.bridge !== "object" || Array.isArray(w.bridge)) w.bridge = {};
  const b = w.bridge;
  b.progress = Math.max(0, Math.min(100, Number.isFinite(Number(b.progress)) ? Number(b.progress) : 0));
  b.built = b.built === true || b.progress >= 100;
  if (b.built) b.progress = 100;
  b.discovered = b.discovered === true || b.built || b.progress > 0;
  b.crossings = Math.max(0, Math.min(1e9, Math.trunc(Number(b.crossings) || 0)));
  b.builtAt = Math.max(0, Number.isFinite(Number(b.builtAt)) ? Number(b.builtAt) : 0);
  b.workUntil = Math.max(0, Math.min(1e9, Number.isFinite(Number(b.workUntil)) ? Number(b.workUntil) : 0));
  b.nextWorkAt = Math.max(0, Math.min(1e9, Number.isFinite(Number(b.nextWorkAt)) ? Number(b.nextWorkAt) : 0));
  return b;
}
export const bridgeBuilt = (w) => !!(w && w.bridge && (w.bridge.built === true || Number(w.bridge.progress) >= 100));
