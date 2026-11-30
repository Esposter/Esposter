import type { ShadingRegionColours } from "genshin-engine";

// A value for each region, read by the name the game gives it: the region one's by the bare name and the later regions'
// By its number after it
export const readRegionValues = <T>(
  name: string,
  readValue: (valueName: string) => T,
): Record<keyof ShadingRegionColours, T> => ({
  five: readValue(`${name}5`),
  four: readValue(`${name}4`),
  one: readValue(name),
  three: readValue(`${name}3`),
  two: readValue(`${name}2`),
});
