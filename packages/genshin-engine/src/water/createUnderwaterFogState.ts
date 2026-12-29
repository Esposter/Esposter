import type { UnderwaterFogState } from "#src/models/water/UnderwaterFogState";

export const createUnderwaterFogState = (): UnderwaterFogState => ({
  aboveDensity: 0,
  aboveMaxOpacity: 1,
  isUnderwater: false,
  underwaterDensity: 0,
});
