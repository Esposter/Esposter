import { createFogUniforms } from "#src/post/createFogUniforms";
import { createUnderwaterFogState } from "#src/water/createUnderwaterFogState";
import { createWaterUniforms } from "#src/water/createWaterUniforms";
import { updateUnderwaterFog } from "#src/water/updateUnderwaterFog";
import { describe, expect, test } from "vitest";

describe(updateUnderwaterFog, () => {
  test("thickens the fog under the water and gives the fog above back on surfacing", () => {
    expect.hasAssertions();

    const waterUniforms = createWaterUniforms();
    waterUniforms.underwaterFogDensity.value = 1;
    const fogUniforms = createFogUniforms();
    fogUniforms.heightFalloff.value = 1;
    fogUniforms.maxOpacity.value = 0.5;
    const underwaterFogState = createUnderwaterFogState();
    updateUnderwaterFog(-1, waterUniforms, fogUniforms, underwaterFogState);
    const underwater = {
      density: fogUniforms.density.value,
      heightFalloff: fogUniforms.heightFalloff.value,
      maxOpacity: fogUniforms.maxOpacity.value,
    };
    // The sky supplies the current profile before the water pass on the surfacing frame.
    fogUniforms.heightFalloff.value = 0.25;
    updateUnderwaterFog(1, waterUniforms, fogUniforms, underwaterFogState);

    expect({
      above: {
        density: fogUniforms.density.value,
        heightFalloff: fogUniforms.heightFalloff.value,
        maxOpacity: fogUniforms.maxOpacity.value,
      },
      underwater,
    }).toStrictEqual({
      above: { density: 0, heightFalloff: 0.25, maxOpacity: 0.5 },
      underwater: { density: 1, heightFalloff: 0, maxOpacity: 1 },
    });
  });

  test("keeps the water's haze under it, and gives back the haze written above meanwhile on surfacing", () => {
    expect.hasAssertions();

    const waterUniforms = createWaterUniforms();
    waterUniforms.underwaterFogDensity.value = 1;
    const fogUniforms = createFogUniforms();
    const underwaterFogState = createUnderwaterFogState();
    updateUnderwaterFog(-1, waterUniforms, fogUniforms, underwaterFogState);
    fogUniforms.density.value = 0.5;
    fogUniforms.heightFalloff.value = 0.5;
    fogUniforms.startDistance.value = 0.5;
    updateUnderwaterFog(-1, waterUniforms, fogUniforms, underwaterFogState);
    const underwater = {
      density: fogUniforms.density.value,
      heightFalloff: fogUniforms.heightFalloff.value,
      startDistance: fogUniforms.startDistance.value,
    };
    fogUniforms.heightFalloff.value = 0;
    fogUniforms.startDistance.value = 0;
    updateUnderwaterFog(1, waterUniforms, fogUniforms, underwaterFogState);

    expect({
      above: {
        density: fogUniforms.density.value,
        heightFalloff: fogUniforms.heightFalloff.value,
        startDistance: fogUniforms.startDistance.value,
      },
      underwater,
    }).toStrictEqual({
      above: { density: 0.5, heightFalloff: 0, startDistance: 0 },
      underwater: { density: 1, heightFalloff: 0, startDistance: 0 },
    });
  });

  test("keeps a change in weather density on the surfacing frame", () => {
    expect.hasAssertions();

    const fog = createFogUniforms();
    const water = createWaterUniforms();
    water.underwaterFogDensity.value = 1;
    const state = createUnderwaterFogState();
    updateUnderwaterFog(-1, water, fog, state);
    fog.density.value = 0.5;
    updateUnderwaterFog(1, water, fog, state);

    expect(fog.density.value).toBe(0.5);
  });
});
