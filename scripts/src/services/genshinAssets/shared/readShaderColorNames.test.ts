import type { exportShaderFiles as baseExportShaderFiles } from "#src/services/genshinAssets/shared/exportShaderFiles";

import { ShaderPropertyType } from "#src/models/genshinAssets/materials/ShaderPropertyType";
import { createInt32 } from "#src/services/genshinAssets/materials/createInt32.test";
import { createShaderProperty } from "#src/services/genshinAssets/materials/createShaderProperty.test";
import { createString } from "#src/services/genshinAssets/materials/createString.test";
import { readShaderColorNames } from "#src/services/genshinAssets/shared/readShaderColorNames";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, describe, expect, test, vi } from "vitest";

const { exportShaderFiles } = vi.hoisted(() => ({ exportShaderFiles: vi.fn<typeof baseExportShaderFiles>() }));

vi.mock(import("#src/services/genshinAssets/shared/exportShaderFiles"), () => ({ exportShaderFiles }));

describe(readShaderColorNames, () => {
  const pathId = "1";

  afterEach(() => {
    exportShaderFiles.mockReset();
  });

  test("a colour is decoded whether or not it is of high dynamic range, and read as saved under the gamma flag alone", async () => {
    expect.hasAssertions();

    const properties = [
      createShaderProperty("_Plain", ShaderPropertyType.Color, 0),
      createShaderProperty("_HighRange", ShaderPropertyType.Color, 16),
      createShaderProperty("_Gamma", ShaderPropertyType.Color, 32),
      createShaderProperty("_Vector", ShaderPropertyType.Vector, 0),
    ];
    exportShaderFiles.mockImplementationOnce(async (_shaderPathIds, directory) => {
      const path = join(directory, "a.dat");
      const table = [createString(""), createInt32(properties.length), ...properties, Buffer.from("DXBC")];
      await writeFile(path, Buffer.concat(table));
      return [{ pathId, paths: [path] }];
    });

    await expect(readShaderColorNames(new Set([pathId]))).resolves.toStrictEqual(
      new Map([
        [pathId, { colorNames: new Set(["_HighRange", "_Plain"]), vectorNames: new Set(["_Gamma", "_Vector"]) }],
      ]),
    );
  });
});
