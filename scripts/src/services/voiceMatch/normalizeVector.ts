// The vector scaled to unit length, or left at zero when it has no length, so a zero vector never reads as NaN
export const normalizeVector = (vector: Float32Array): Float32Array => {
  const norm = Math.hypot(...vector) || 1;
  return vector.map((value) => value / norm);
};
