import { ShaderPropertyType } from "#src/models/genshinAssets/materials/ShaderPropertyType";
import { checkIsMaterialShader } from "#src/services/genshinAssets/materials/checkIsMaterialShader";
import { createInt32 } from "#src/services/genshinAssets/materials/createInt32.test";
import { createString } from "#src/services/genshinAssets/materials/createString.test";
import { describe, expect, test } from "vitest";

describe(checkIsMaterialShader, () => {
  const name = "_Name";
  // A shader's export declaring the one float, in the layout the parser reads
  const data = Buffer.concat([
    createString(""),
    createInt32(1),
    createString(name),
    createString(""),
    createInt32(0),
    createInt32(ShaderPropertyType.Float),
    createInt32(0),
    Buffer.alloc(16),
    createString(""),
    createInt32(1),
  ]);

  test("tells a material's own shader by its declaring every value the material saves", () => {
    expect.hasAssertions();

    expect(checkIsMaterialShader(data, { colors: {}, floats: { [name]: 0 }, textures: {} })).toBe(true);
    expect(checkIsMaterialShader(data, { colors: {}, floats: { _Other: 0, [name]: 0 }, textures: {} })).toBe(false);
  });
});
