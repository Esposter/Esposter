// How far a value lies outside a range, 0 within it
export const getOutsideDistance = (value: number, low: number, high: number): number =>
  value < low ? low - value : Math.max(value - high, 0);
