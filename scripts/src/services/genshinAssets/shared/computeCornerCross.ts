// The cross product of the two edges leaving a flat triangle's first corner: twice the triangle's area, below zero
// Where its corners run clockwise
export const computeCornerCross = (
  [ax, ay]: readonly [number, number],
  [bx, by]: readonly [number, number],
  [cx, cy]: readonly [number, number],
): number => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
