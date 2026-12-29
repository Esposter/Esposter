import type { EffectTextures } from "#src/models/genshinAssets/fit/EffectTextures";
import type { SurfacePaint } from "#src/models/genshinAssets/fit/SurfacePaint";
import type { SurfacePoint } from "#src/models/genshinAssets/fit/SurfacePoint";
import type { Vector } from "#src/models/shared/Vector";
import type { SceneMaterial } from "genshin-engine";

import { EffectShaderProperty } from "#src/models/genshinAssets/fit/EffectShaderProperty";
import { computeMeanTexel } from "#src/services/genshinAssets/fit/computeMeanTexel";
import { NONE, WHITE } from "#src/services/genshinAssets/fit/constants";
import { getChannelShare } from "#src/services/genshinAssets/fit/getChannelShare";
import { mapTextureGrid } from "#src/services/genshinAssets/fit/mapTextureGrid";
import { sampleSurfaceTexture } from "#src/services/genshinAssets/fit/sampleSurfaceTexture";
import { computeMeanVector } from "#src/services/shared/computeMeanVector";
import { BYTE } from "#src/services/shared/constants";
import { mapVector } from "#src/services/shared/mapVector";
import { mixVectors } from "#src/services/shared/mixVectors";
import { MathUtils } from "three";

const NO_TEXEL: ReturnType<typeof computeMeanTexel> = { colour: NONE, coverage: 0 };
// What the effect shader's material draws at a point of its surface, as the program the game compiles for it computes
// It, seen from past the few metres its colours change over as the player nears. Its body lies over the first texture,
// The other two add their light, and its ends take colours of their own, each as far as the vertices' colour says. The
// Material is lit for a share of what it shows and gives off the rest, its rim's light with it. The textures drift by
// The place in the world, so a point takes their means. A loft is never seen through, so what shows is dimmed by how
// Little the game's covers what stands behind it, and the rim's lit share is left out, since a paint has no rim
export const createEffectPaintReader = (
  { colors, floats }: Pick<SceneMaterial, "colors" | "floats">,
  { first, second, third }: EffectTextures,
): ((point: SurfacePoint) => SurfacePaint) => {
  // A value that changes as the player nears is saved with the line it changes by, whose third number turns it on, and
  // With the value it holds from afar
  const getValues = (property: EffectShaderProperty): readonly number[] | undefined =>
    colors[colors[`${property}_LerpParam`]?.[2] ? `${property}_Value2` : property];
  const getColour = (property: EffectShaderProperty, fallback = NONE): Vector => {
    const [red, green, blue] = getValues(property) ?? fallback;
    return [red ?? 0, green ?? 0, blue ?? 0];
  };
  const getFloat = (property: EffectShaderProperty, fallback = 0): number =>
    colors[`${property}_LerpParam`]?.[2] ? (getValues(property)?.[0] ?? fallback) : (floats[property] ?? fallback);
  const [firstTexel, secondTexel] = [
    first ? computeMeanTexel(first) : NO_TEXEL,
    second ? computeMeanTexel(second) : NO_TEXEL,
  ];
  const thirdMean = third ? computeMeanVector(mapTextureGrid((uv) => sampleSurfaceTexture(third, uv).colour)) : NONE;
  const [body, bodyEnds] = [getColour(EffectShaderProperty.Body), getColour(EffectShaderProperty.Ends)];
  const [firstColour, secondColour, thirdColour] = [
    getColour(EffectShaderProperty.FirstColor),
    getColour(EffectShaderProperty.SecondColor),
    getColour(EffectShaderProperty.ThirdColor, WHITE),
  ];
  const [rim, rimBody, rimEnds] = [
    getColour(EffectShaderProperty.Rim),
    getColour(EffectShaderProperty.RimBody),
    getColour(EffectShaderProperty.RimEnds),
  ];
  const firstLight = mapVector((channel) => firstTexel.colour[channel] * firstColour[channel]);
  const thirdTint = mixVectors(
    getColour(EffectShaderProperty.ThirdDarkTint),
    getColour(EffectShaderProperty.ThirdLightTint),
    thirdMean[0] / BYTE,
  );
  const firstCover = firstTexel.coverage * getFloat(EffectShaderProperty.FirstBrightness, 1);
  const secondCover = secondTexel.coverage * getFloat(EffectShaderProperty.SecondBrightness, 1);
  const thirdCover = (thirdMean[1] / BYTE) * getFloat(EffectShaderProperty.ThirdBrightness, 1);
  const litShare = getFloat(EffectShaderProperty.LitShare);
  const rimPower = getFloat(EffectShaderProperty.RimPower, 1);
  const rimStrength = getFloat(EffectShaderProperty.RimStrength, 1);
  return ({ vertexColour }) => {
    const bodyPainted = vertexColour[getFloat(EffectShaderProperty.BodyChannel)] ?? 0;
    const bodyShare = MathUtils.clamp(bodyPainted * getFloat(EffectShaderProperty.BodyStrength, 1), 0, 1);
    const endsShare = vertexColour[getFloat(EffectShaderProperty.EndsChannel)] ?? 0;
    const secondShare = getChannelShare(vertexColour, getFloat(EffectShaderProperty.SecondChannel));
    const thirdShare = getChannelShare(vertexColour, getFloat(EffectShaderProperty.ThirdChannel)) * thirdCover;
    const base = mixVectors(firstLight, mixVectors(body, bodyEnds, endsShare), bodyShare);
    const secondTint = mixVectors(secondColour, bodyEnds, endsShare);
    const cover = MathUtils.clamp(
      Math.max(MathUtils.lerp(firstCover, 1, bodyShare), secondCover * secondShare, thirdShare),
      0,
      1,
    );
    const shown = mapVector(
      (channel) =>
        (base[channel] +
          secondTexel.colour[channel] * secondTint[channel] * secondShare +
          thirdTint[channel] * thirdColour[channel] * MathUtils.clamp(thirdShare, 0, 1)) *
        cover,
    );
    const rimLight = mixVectors(mixVectors(rim, rimBody, bodyPainted), rimEnds, endsShare);
    const color = mapVector((channel) => shown[channel] * (1 - litShare));
    const rimColor = mapVector((channel) => color[channel] + rimLight[channel] * rimStrength * cover * (1 - litShare));
    return {
      colour: mapVector((channel) => shown[channel] * litShare),
      glow: NONE,
      shine: { color, rimColor, rimPower },
    };
  };
};
