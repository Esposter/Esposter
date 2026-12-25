import type { FogUniforms } from "#src/models/post/FogUniforms";
import type { UnderwaterFogState } from "#src/models/water/UnderwaterFogState";
import type { WaterUniforms } from "#src/models/water/WaterUniforms";

// Under the water the haze is the water's own: an even fog in its colour, thick from the eye outward. Diving saves
// The fog above and surfacing gives it back, so whatever set it above, the sky or a caller, keeps its values.
// The colour is written every frame under water, since the sky writes the fog's colour every frame, and so are the
// Density, the falloff and the start: one found changed from what the water last wrote was written by what sets the fog
// Above, a weather or a region's sky changing, so it is that fog's new value, saved for surfacing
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
  if (isUnderwater) {
    if (underwaterFogState.isUnderwater) {
      if (density.value !== underwaterFogState.underwaterDensity) underwaterFogState.aboveDensity = density.value;
      if (heightFalloff.value) underwaterFogState.aboveHeightFalloff = heightFalloff.value;
      if (startDistance.value) underwaterFogState.aboveStartDistance = startDistance.value;
    } else {
      underwaterFogState.aboveDensity = density.value;
      underwaterFogState.aboveHeightFalloff = heightFalloff.value;
      underwaterFogState.aboveMaxOpacity = maxOpacity.value;
      underwaterFogState.aboveStartDistance = startDistance.value;
      maxOpacity.value = 1;
    }
    heightFalloff.value = 0;
    startDistance.value = 0;
    density.value = underwaterFogState.underwaterDensity = underwaterFogDensity.value;
    color.value.copy(underwaterFogColor.value);
  } else if (underwaterFogState.isUnderwater) {
    density.value = underwaterFogState.aboveDensity;
    heightFalloff.value = underwaterFogState.aboveHeightFalloff;
    maxOpacity.value = underwaterFogState.aboveMaxOpacity;
    startDistance.value = underwaterFogState.aboveStartDistance;
  }

  underwaterFogState.isUnderwater = isUnderwater;
};
