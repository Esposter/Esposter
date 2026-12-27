import type { SurfacePoint } from "#src/models/genshinAssets/fit/SurfacePoint";
import type { Texture } from "#src/models/genshinAssets/fit/Texture";
import type { SceneMaterial } from "genshin-engine";

import { createTerrainPaintReader } from "#src/services/genshinAssets/fit/createTerrainPaintReader";
import { describe, expect, test } from "vitest";

const createTexel = (red: number, green: number, blue: number, alpha: number): Texture => ({
  data: Buffer.from([red, green, blue, alpha]),
  info: { channels: 4, height: 1, width: 1 },
});

describe(createTerrainPaintReader, () => {
  const material: SceneMaterial = { colors: {}, floats: {}, keywords: [], name: "a", textures: {} };
  const point: SurfacePoint = { up: 0, uv: [0, 0], vertexColour: [1, 1, 1, 1] };
  const layers = [createTexel(255, 0, 0, 0), createTexel(0, 255, 0, 0), createTexel(0, 0, 255, 0)];
  const glow = [0, 0, 0];

  test.each([
    { colour: [1, 0, 0], splat: createTexel(255, 0, 0, 255), title: "the one layer its splat map holds" },
    { colour: [0, 0.5, 0.5], splat: createTexel(0, 255, 255, 255), title: "two layers it holds alike" },
    { colour: [0, 1, 0], splat: createTexel(51, 255, 0, 255), title: "the higher layer over one far below it" },
  ])("draws a ledge in $title", ({ colour, splat }) => {
    expect.hasAssertions();

    const read = createTerrainPaintReader(material, { layers, splat });

    expect(read(point)).toStrictEqual({ colour, glow });
  });

  test("tints only the layers that ask for the tint map, by its gain", () => {
    expect.hasAssertions();

    const read = createTerrainPaintReader(
      { ...material, floats: { _TintEnhanceFactor: 2, _UseTint1: 1 } },
      { layers, splat: createTexel(255, 0, 0, 255), tint: createTexel(51, 0, 0, 255) },
    );
    const readUntinted = createTerrainPaintReader(
      { ...material, floats: { _TintEnhanceFactor: 2, _UseTint1: 1 } },
      { layers, splat: createTexel(0, 255, 0, 255), tint: createTexel(51, 0, 0, 255) },
    );

    expect(read(point)).toStrictEqual({ colour: [0.4, 0, 0], glow });
    expect(readUntinted(point)).toStrictEqual({ colour: [0, 1, 0], glow });
  });
});
