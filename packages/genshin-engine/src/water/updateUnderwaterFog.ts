import type { FogUniforms } from "#src/models/post/FogUniforms";
import type { UnderwaterFogState } from "#src/models/water/UnderwaterFogState";
import type { WaterUniforms } from "#src/models/water/WaterUniforms";

// Run after the sky supplies colour, height falloff and start distance each frame. Water overrides those values only
// For a submerged frame. Density and maximum opacity persist between writes, so restore them on surfacing.
export const updateUnderwaterFog = (
  eyeHeight: number,
  {
    level,
    underwaterFogColor,
    underwaterFogDensity,
  }: Pick<WaterUniforms, "level" | "underwaterFogColor" | "underwaterFogDensity">,
  { color, density, heightFalloff, maxOpacity, startDistance }: FogUniforms,
  underwaterFogState: UnderwaterFogState,
): void => {
  const isUnderwater = eyeHeight < level.value;
  if (!isUnderwater && !underwaterFogState.isUnderwater) return;
  // A weather change can land on the surfacing frame itself.
  if (!underwaterFogState.isUnderwater || density.value !== underwaterFogState.underwaterDensity)
    underwaterFogState.aboveDensity = density.value;
  if (isUnderwater) {
    if (!underwaterFogState.isUnderwater) {
      underwaterFogState.aboveMaxOpacity = maxOpacity.value;
      maxOpacity.value = 1;
    }
    heightFalloff.value = 0;
    startDistance.value = 0;
    density.value = underwaterFogState.underwaterDensity = underwaterFogDensity.value;
    color.value.copy(underwaterFogColor.value);
  } else {
    density.value = underwaterFogState.aboveDensity;
    maxOpacity.value = underwaterFogState.aboveMaxOpacity;
  }

  underwaterFogState.isUnderwater = isUnderwater;
};
