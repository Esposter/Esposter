import { ShaderPropertyType } from "#src/models/genshinAssets/materials/ShaderPropertyType";
import { createInt32 } from "#src/services/genshinAssets/materials/createInt32.test";
import { createShaderProperty } from "#src/services/genshinAssets/materials/createShaderProperty.test";
import { createString } from "#src/services/genshinAssets/materials/createString.test";
import { parseShaderProperties } from "#src/services/genshinAssets/materials/parseShaderProperties";
import { describe, expect, test } from "vitest";

describe(parseShaderProperties, () => {
  test("reads each property's name, type and flags past its description, attributes and defaults", () => {
    expect.hasAssertions();

    const data = Buffer.concat([
      createString(""),
      createInt32(2),
      createShaderProperty("_Tint", ShaderPropertyType.Color, 32, ["a"]),
      createShaderProperty("_Knots", ShaderPropertyType.Vector, 0),
      Buffer.from("DXBC"),
    ]);

    expect(parseShaderProperties(data)).toStrictEqual([
      { flags: 32, name: "_Tint", type: ShaderPropertyType.Color },
      { flags: 0, name: "_Knots", type: ShaderPropertyType.Vector },
    ]);
  });
});
