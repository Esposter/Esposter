import type { CrystalTextures } from "#src/models/genshinAssets/fit/CrystalTextures";
import type { SurfacePoint } from "#src/models/genshinAssets/fit/SurfacePoint";
import type { Vector } from "#src/models/shared/Vector";
import type { LoftShine, SceneMaterial } from "genshin-engine";

import { CrystalShaderProperty } from "#src/models/genshinAssets/fit/CrystalShaderProperty";
import { computeMeanChannel } from "#src/services/genshinAssets/fit/computeMeanChannel";
import { sampleSurfaceTexture } from "#src/services/genshinAssets/fit/sampleSurfaceTexture";
import { BYTE } from "#src/services/shared/constants";
import { mapVector } from "#src/services/shared/mapVector";
import { takeOne } from "@esposter/shared";
import { MathUtils } from "three";

// The light a crystal gives off at a point of its surface, as the game's crystal program computes it over the colour
// Painted there: its two layers of ice, as much of each as its mask's green and blue say, passing into its rim's glow
// Toward its edges, with its emission over both where its surface's mask says. A layer drifts over the crystal, so it
// Is taken at its texture's mean
export const createCrystalShineReader = (
  { colors, floats }: Pick<SceneMaterial, "colors" | "floats">,
  { firstLayer, layerMask, mask, secondLayer }: CrystalTextures,
): ((point: Pick<SurfacePoint, "uv" | "vertexColour">, colour: Readonly<Vector>) => LoftShine) => {
  const readLayer = (texture: CrystalTextures["firstLayer"], suffix = ""): Vector => {
    const channel = (floats[`${CrystalShaderProperty.LayerChannel}${suffix}`] ?? 1) - 1;
    const tintScale = floats[`${CrystalShaderProperty.LayerTintScale}${suffix}`] ?? 1;
    const lightShare = MathUtils.clamp(computeMeanChannel(texture, channel) * tintScale, 0, 1);
    const [layerColor, darkTint, lightTint] = [
      CrystalShaderProperty.LayerColor,
      CrystalShaderProperty.LayerDarkTint,
      CrystalShaderProperty.LayerLightTint,
    ].map((name) => colors[`${name}${suffix}`] ?? [1, 1, 1, 1]);
    return mapVector(
      (index) =>
        takeOne(layerColor ?? [], index) *
        MathUtils.lerp(takeOne(darkTint ?? [], index), takeOne(lightTint ?? [], index), lightShare),
    );
  };
  const firstColour = readLayer(firstLayer);
  const secondColour = readLayer(secondLayer, CrystalShaderProperty.SecondLayer);
  const emissionColor = colors[CrystalShaderProperty.EmissionColor] ?? [0, 0, 0, 0];
  const emissionStrength = floats[CrystalShaderProperty.EmissionStrength] ?? 0;
  const rimColor = colors[CrystalShaderProperty.RimColor] ?? [0, 0, 0, 0];
  const rimStrength = floats[CrystalShaderProperty.RimStrength] ?? 0;
  const rimPower = floats[CrystalShaderProperty.RimPower] ?? 1;
  return ({ uv, vertexColour }, colour) => {
    const [, firstShare, secondShare] = sampleSurfaceTexture(layerMask, uv).colour;
    const emission = sampleSurfaceTexture(mask, uv).coverage * emissionStrength;
    const toShown = (channel: number, light: number): number =>
      (light + takeOne(emissionColor, channel) * emission) * takeOne(colour, channel) * takeOne(vertexColour, 3);
    return {
      color: mapVector((channel) =>
        toShown(
          channel,
          (takeOne(firstColour, channel) * firstShare + takeOne(secondColour, channel) * secondShare) / BYTE,
        ),
      ),
      rimColor: mapVector((channel) => toShown(channel, takeOne(rimColor, channel) * rimStrength)),
      rimPower,
    };
  };
};
