import type { SurfacePoint } from "#src/models/genshinAssets/fit/SurfacePoint";
import type { SceneMaterial } from "genshin-engine";

import { CoverMaskProperty } from "#src/models/genshinAssets/fit/CoverMaskProperty";
import { MathUtils } from "three";

// How far a material's mask lets its cover lie at a point of its surface, as the game's shaders read it: laid by
// Projection, on the faces that look up past its offset, as far as the vertices are painted for it, or only where they
// Are not painted. Undefined for a material that masks its cover by nothing
export const createCoverMaskReader = ({
  floats,
}: Pick<SceneMaterial, "floats">): ((point: SurfacePoint) => number) | undefined => {
  const getFloat = (name: CoverMaskProperty, fallback: number): number => floats[name] ?? fallback;
  if (!getFloat(CoverMaskProperty.Mask, 0)) return undefined;
  const presence = getFloat(CoverMaskProperty.Presence, 1);
  const isProjection = Boolean(getFloat(CoverMaskProperty.Projection, 0));
  const isReversed = getFloat(CoverMaskProperty.Reversal, 0) === 1;
  const channel = getFloat(CoverMaskProperty.Channel, 0);
  const offset = getFloat(CoverMaskProperty.Offset, 0);
  const softness = getFloat(CoverMaskProperty.Softness, 1);
  const intensity = getFloat(CoverMaskProperty.Intensity, 1);
  return ({ up, vertexColour }) => {
    const painted = vertexColour[channel] ?? 1;
    const laid = isProjection
      ? MathUtils.smoothstep(up + offset + painted, 0, softness) * intensity * painted
      : 1 - painted;
    return MathUtils.clamp(presence * (isReversed ? 1 - laid : laid), 0, 1);
  };
};
