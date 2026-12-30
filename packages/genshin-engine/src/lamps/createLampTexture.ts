import type { Lamp } from "#src/models/lamps/Lamp";

import { LAMP_CHANNEL_COUNT, LAMP_ROW_STEP, LAMP_TEXEL_COUNT, LAMPS_PER_ROW } from "#src/lamps/constants";
import { getLampShadowSide } from "#src/lamps/getLampShadowSide";
import { LampTexel } from "#src/models/lamps/LampTexel";
import { takeOne } from "#src/services/shared/takeOne";
import { DataTexture, FloatType, RGBAFormat } from "three";

// The steepest a cone may fade, for one whose edges are one
const LEAST_CONE_FADE = 1e-4;
// Lamps as the texture a material lights by, `LAMPS_PER_ROW` to a row, each a run of texels as `LampTexel` lists them.
// A lamp with no cone fades by none and starts whole, so it lights every way. Each fades by the row of the falloffs'
// Texture given. One with a shadow names its row of the shadows' texture by how many lamps before it have one, with
// The share of its light the shadow lets by past the point, and one with none names a row below the first. No lamp
// Shines until its hour is written (`writeLampLights`)
export const createLampTexture = (lamps: readonly Lamp[], falloffRows: readonly number[]): DataTexture => {
  const width = LAMPS_PER_ROW * LAMP_TEXEL_COUNT;
  const height = Math.max(Math.ceil(lamps.length / LAMPS_PER_ROW), 1);
  const data = new Float32Array(width * height * LAMP_CHANNEL_COUNT);
  let shadowCount = 0;
  for (const [index, { cone, edges = [], position, reach, shine, softness, wrap }] of lamps.entries()) {
    const writeTexel = (texel: number, values: readonly number[]) => {
      data.set(values, (index * LAMP_TEXEL_COUNT + texel) * LAMP_CHANNEL_COUNT);
    };
    const fade = cone ? 1 / Math.max(cone.innerCosine - cone.outerCosine, LEAST_CONE_FADE) : 0;
    writeTexel(LampTexel.Place, [...position, 1 / reach ** 2]);
    writeTexel(LampTexel.Light, [0, 0, 0, fade]);
    writeTexel(LampTexel.Direction, cone ? [...cone.direction, -cone.outerCosine * fade] : [0, 0, 0, 1]);
    writeTexel(LampTexel.Shape, [
      1 - softness,
      takeOne(falloffRows, index) * LAMP_ROW_STEP + edges.length,
      shine,
      wrap,
    ]);
    if (cone?.shadow)
      writeTexel(LampTexel.Shadow, [...getLampShadowSide(cone).toArray(), shadowCount++ + 1 - cone.shadow.strength]);
    else writeTexel(LampTexel.Shadow, [0, 0, 0, -1]);
    for (const [edge, { offset, x, y, z }] of edges.entries()) writeTexel(LampTexel.Edges + edge, [x, y, z, offset]);
  }
  const texture = new DataTexture(data, width, height, RGBAFormat, FloatType);
  texture.needsUpdate = true;
  return texture;
};
