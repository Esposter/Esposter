import type { Texture } from "#src/models/genshinAssets/fit/Texture";
import type { SceneMaterial } from "genshin-engine";

import { createMaterialColourReader } from "#src/services/genshinAssets/fit/createMaterialColourReader";
import { describe, expect, test } from "vitest";

describe(createMaterialColourReader, () => {
  const texture = { data: Buffer.from([255, 255, 255]), info: { channels: 3, height: 1, width: 1 } } as Texture;
  const slot = { name: "a", offset: [0, 0], scale: [1, 1] } as const;
  const material = {
    colors: { _Color: [0, 1, 0, 1], _DiffuseColor: [1, 0, 0, 1] },
    floats: {},
    keywords: [],
    textures: {},
  } as unknown as SceneMaterial;

  test("draws a building shader's texture under its diffuse tint and not its main colour", () => {
    expect.hasAssertions();

    const read = createMaterialColourReader(
      { ...material, textures: { _DiffuseTex: slot } } as unknown as SceneMaterial,
      texture,
    );

    expect(read([0, 0])).toStrictEqual([1, 0, 0]);
  });

  test("draws any other shader's texture, and a material with none, in its main colour", () => {
    expect.hasAssertions();

    const read = createMaterialColourReader(
      { ...material, textures: { _MainTex: slot } } as unknown as SceneMaterial,
      texture,
    );

    expect(read([0, 0])).toStrictEqual([0, 1, 0]);
    expect(createMaterialColourReader(material, undefined)([0, 0])).toStrictEqual([0, 1, 0]);
  });
});
