// The device's pixel ratio, clamped to the range the host gave when it gave one
export const getPixelRatio = (
  devicePixelRatio: number,
  range: readonly [min: number, max: number] | undefined,
): number => {
  if (!range) return devicePixelRatio;

  const [min, max] = range;
  return Math.min(Math.max(devicePixelRatio, min), max);
};
