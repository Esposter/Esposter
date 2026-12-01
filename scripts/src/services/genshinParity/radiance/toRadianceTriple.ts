import { toRadianceByte } from "#src/services/genshinParity/radiance/toRadianceByte";

// The scene radiance of a pixel's three channel bytes
export const toRadianceTriple = ([red, green, blue]: [number, number, number]): [number, number, number] => [
  toRadianceByte(red),
  toRadianceByte(green),
  toRadianceByte(blue),
];
