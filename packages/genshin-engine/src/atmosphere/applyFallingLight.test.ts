import { applyFallingLight } from "#src/atmosphere/applyFallingLight";
import { createSkyState } from "#src/atmosphere/createSkyState";
import { createLightUniforms } from "#src/nodes/createLightUniforms";
import { OUTLINE_COLOR } from "#src/post/constants";
import { createPostUniforms } from "#src/post/createPostUniforms";
import { Color } from "three";
import { describe, expect, test } from "vitest";

describe(applyFallingLight, () => {
  test.each([
    ["keeps the outline and the rim as they are under a light of one", Math.PI, OUTLINE_COLOR, 0xffffff],
    ["draws neither where no light falls", 0, 0, 0],
  ])("%s", (_name, lightIntensity, outlineColor, rimColor) => {
    expect.hasAssertions();

    const lightUniforms = createLightUniforms();
    const postUniforms = createPostUniforms();
    const white = new Color(0xffffff);
    applyFallingLight(
      { ...createSkyState(), horizonColor: white, lightColor: white, lightIntensity },
      { lightUniforms, postUniforms },
    );

    expect({
      outlineColor: postUniforms.outlineColor.value.getHex(),
      rimColor: lightUniforms.rimColor.value.getHex(),
    }).toStrictEqual({ outlineColor, rimColor });
  });
});
