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
