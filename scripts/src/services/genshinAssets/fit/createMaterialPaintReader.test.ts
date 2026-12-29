import type { SurfacePoint } from "#src/models/genshinAssets/fit/SurfacePoint";
import type { Texture } from "#src/models/genshinAssets/fit/Texture";
import type { SceneMaterial } from "genshin-engine";

import { createMaterialPaintReader } from "#src/services/genshinAssets/fit/createMaterialPaintReader";
import { describe, expect, test } from "vitest";

const createTexture = (width: number, height: number, texels: number[]): Texture => ({
  data: Buffer.from(texels),
  info: { channels: texels.length / width / height, height, width },
});
const createMaterial = (material: object): SceneMaterial => ({
  colors: {},
  floats: {},
  keywords: [],
  name: "a",
  textures: {},
  ...material,
});

describe(createMaterialPaintReader, () => {
  const slot = { name: "a", offset: [0, 0], scale: [1, 1] } as const;
  const white = createTexture(1, 1, [255, 255, 255]);
  const snow = { colors: { _DiffuseColor: [1, 1, 1, 1] }, keywords: ["ENABLE_SECOND_TEX_ON"] };
  const point: SurfacePoint = { up: 0, uv: [0, 0], vertexColour: [1, 1, 1, 1] };
  const colors = { _Color: [0, 1, 0, 1], _DiffuseColor: [1, 0, 0, 1] };
  const window = {
    colors: { _InteriorLightColor0: [1, 1, 1, 1] },
    floats: { _InteriorLightIntensity0: 2.5, _InteriorLightRange0: 1 },
    keywords: ["ENABLE_INTERIORLIGHT_ON"],
  };

  test("draws a building shader's texture under its diffuse tint and its main colour", () => {
    expect.hasAssertions();

    const material = {
      colors: { _Color: [0.5, 1, 1, 1], _DiffuseColor: [1, 0.5, 0, 1] },
      textures: { _DiffuseTex: slot },
    };

    expect(createMaterialPaintReader(createMaterial(material), { base: white })(point).colour).toStrictEqual([
      0.5, 0.5, 0,
    ]);
  });

  test("draws a building shader's main texture under its main colour once", () => {
    expect.hasAssertions();

    const material = createMaterial({
      colors: { _Color: [0.5, 1, 1, 1], _DiffuseColor: [1, 1, 1, 1] },
      textures: { _MainTex: slot },
    });

    expect(createMaterialPaintReader(material, { base: white })(point).colour).toStrictEqual([0.5, 1, 1]);
  });

  test("draws a grass's texture as painted, whatever main colour its shader never reads", () => {
    expect.hasAssertions();

    const material = createMaterial({ colors: { _Color: [0, 0, 0, 1] }, textures: { _DiffuseTex: slot } });

    expect(createMaterialPaintReader(material, { base: white })(point).colour).toStrictEqual([1, 1, 1]);
  });

  test("tiles a texture as its material says", () => {
    expect.hasAssertions();

    const read = createMaterialPaintReader(
      createMaterial({ colors: { _DiffuseTexST: [2, 1, 0.5, 0] }, textures: { _DiffuseTex: slot } }),
      { base: createTexture(2, 1, [255, 0, 0, 0, 0, 255]) },
    );

    expect(read(point).colour).toStrictEqual([0, 0, 1]);
    expect(read({ ...point, uv: [0.25, 0] }).colour).toStrictEqual([1, 0, 0]);
  });

  test("draws any other shader's texture, and a material with none, in its main colour", () => {
    expect.hasAssertions();

    const material = { colors: { _Color: [0.5, 1, 0, 1] } };
    const readTextured = createMaterialPaintReader(createMaterial({ ...material, textures: { _MainTex: slot } }), {
      base: white,
    });

    expect(readTextured(point).colour).toStrictEqual([0.5, 1, 0]);
    expect(createMaterialPaintReader(createMaterial(material), {})(point).colour).toStrictEqual([0.5, 1, 0]);
  });

  // A sheet of four texels, its rows from the top: red and green over blue and white
  test.each([
    { colour: [1, 0, 0], uv: [-3.5, 2.5] },
    { colour: [0, 0.5, 0], uv: [0.5, 2.5] },
    { colour: [0, 0, 1], uv: [-3.5, -0.5] },
    { colour: [1, 1, 1], uv: [0.5, -0.5] },
  ] as const)("reads a sheet's quadrant by the signs of $uv, tiled within it under its own tint", ({ colour, uv }) => {
    expect.hasAssertions();

    const read = createMaterialPaintReader(
      createMaterial({
        colors: { _SbpDiffuseColor10: [1, 0.5, 1, 1] },
        keywords: ["ENABLE_UVXYPATTERN_ON"],
        textures: { _SbpDiffuseTex: slot },
      }),
      { base: createTexture(2, 2, [255, 0, 0, 0, 255, 0, 0, 0, 255, 255, 255, 255]) },
    );

    expect(read({ ...point, uv }).colour).toStrictEqual(colour);
  });

  test.each([
    { colour: [1, 0, 0], mode: 0 },
    { colour: [1, 1, 1], mode: 1 },
  ] as const)("a sheet's opaque texel is tinted at alpha mode $mode as its mask says", ({ colour, mode }) => {
    expect.hasAssertions();

    const read = createMaterialPaintReader(
      createMaterial({
        colors: { _SbpDiffuseColor01: [1, 0, 0, 1], _SbpUseAlphaSplit: [0, 1, 1, 1] },
        floats: { _SbpUseAlphaMode: mode },
        keywords: ["ENABLE_UVXYPATTERN_ON"],
        textures: { _SbpDiffuseTex: slot },
      }),
      { base: createTexture(1, 1, [255, 255, 255, 255]) },
    );

    expect(read({ ...point, uv: [-0.5, -0.5] }).colour).toStrictEqual(colour);
  });

  test("a window's pane keeps the share of its colour it does not let through", () => {
    expect.hasAssertions();

    const read = createMaterialPaintReader(createMaterial({ colors, floats: { _Transparency: 0.75 } }), {});

    expect(read(point).colour).toStrictEqual([0, 0.25, 0]);
  });

  test("a tile of a part's paint takes the tint the game's far models give it, and the snow over it none", () => {
    expect.hasAssertions();

    const read = createMaterialPaintReader(
      createMaterial({
        ...snow,
        floats: { _BlendValueFrom: 2, _HeightOffset: 1, _HeightSpread: 9, _InvertBlend: 1, _VertexBlendColorSwitch: 3 },
        textures: { _DiffuseTex: slot, _SbpDiffuseTex: slot },
      }),
      { base: white, covers: [{ texture: white }] },
      { "a/": [0.5, 0.25, 0] },
    );

    expect(read(point)).toStrictEqual({ colour: [0.5, 0.25, 0], glow: [0, 0, 0], tile: "a/" });
    expect(read({ ...point, vertexColour: [1, 1, 1, 0] })).toStrictEqual({
      colour: [1, 1, 1],
      glow: [0, 0, 0],
      tile: undefined,
    });
  });

  test("snow lies on Snezhnograd's roofs", () => {
    expect.hasAssertions();

    const black = createTexture(1, 1, [0, 0, 0]);
    const textures = { _DiffuseTex: slot, _SbpDiffuseTex: slot };
    const readPainted = createMaterialPaintReader(
      createMaterial({
        ...snow,
        floats: { _BlendValueFrom: 2, _HeightOffset: 1, _HeightSpread: 9, _InvertBlend: 1, _VertexBlendColorSwitch: 3 },
        textures,
      }),
      { base: black, covers: [{ texture: white }] },
    );
    const readLaid = createMaterialPaintReader(
      createMaterial({
        ...snow,
        floats: {
          _BlendValueFrom: 1,
          _CoverProjOffset: -1,
          _CoverSoft: 0.5,
          _EnableGrassCoverMask: 1,
          _IsProjection: 1,
        },
        textures,
      }),
      { base: black, covers: [{ texture: white }] },
    );

    // Painted by the vertices' alpha, which holds the share of the wall left showing
    expect(readPainted(point).colour).toStrictEqual([0, 0, 0]);
    expect(readPainted({ ...point, vertexColour: [1, 1, 1, 0] }).colour).toStrictEqual([1, 1, 1]);
    // Laid on what looks up
    expect(readLaid(point).colour).toStrictEqual([0, 0, 0]);
    expect(readLaid({ ...point, up: 1 }).colour).toStrictEqual([1, 1, 1]);
  });

  test("lays a cover by its own height, multiplied by what it lies on, at its material's share", () => {
    expect.hasAssertions();

    const readCovered = createMaterialPaintReader(
      createMaterial({
        ...snow,
        floats: { _BlendValueFrom: 0, _DiffuseBlendIntensity: 0.5, _DiffuseBlendMethod: 1 },
        textures: { _DetailMask: slot, _DiffuseTex: slot, _SbpDiffuseTex: slot },
      }),
      { base: white, covers: [{ mask: createTexture(1, 1, [0, 0, 255]), texture: createTexture(1, 1, [255, 0, 0]) }] },
    );

    expect(readCovered(point).colour).toStrictEqual([1, 0.5, 0.5]);
  });

  test("lays the snow of a prop's third layer by the third layer's own names", () => {
    expect.hasAssertions();

    const read = createMaterialPaintReader(
      createMaterial({
        colors: { _DiffuseColor: [1, 1, 1, 1], _DiffuseColor_CopyID_2: [1, 0.5, 1, 1] },
        floats: { _BlendValueFrom_CopyID_1: 1, _InvertBlend: 1, _VertexBlendColorSwitch_CopyID_1: 2 },
        keywords: ["ENABLE_SECOND_TEX_ON_COPYID_1"],
        textures: { _DiffuseTex: slot, _DiffuseTex_CopyID_2: slot },
      }),
      { base: createTexture(1, 1, [0, 0, 0]), covers: [{ texture: white }] },
    );

    expect(read(point).colour).toStrictEqual([1, 0.5, 1]);
    expect(read({ ...point, vertexColour: [1, 1, 0, 1] }).colour).toStrictEqual([0, 0, 0]);
  });

  test("a lamp's light is tinted by its own paint and shows only as its vertices are painted for it", () => {
    expect.hasAssertions();

    const read = createMaterialPaintReader(
      createMaterial({
        colors: { _DiffuseColor: [1, 0.5, 0, 1], _EmissionColor: [1, 1, 1, 1] },
        floats: { _EmissionStrength: 4, _EmissionVColorChannel: 4, _MulAlbedo: 0.5 },
        keywords: ["ENABLE_SCENE_EMISSION"],
        textures: { _DiffuseTex: slot },
      }),
      { base: white },
    );

    expect(read(point).glow).toStrictEqual([4, 3, 2]);
    expect(read({ ...point, vertexColour: [1, 1, 1, 0.5] }).glow).toStrictEqual([2, 1.5, 1]);
  });

  test("snow over a lamp takes none of its light, and what lies over a window hides its room", () => {
    expect.hasAssertions();

    const covered = {
      colors: {
        _DiffuseColor: [1, 1, 1, 1],
        _DiffuseColor_CopyID_1: [1, 1, 1, 1],
        _EmissionColor: [1, 1, 1, 1],
        _InteriorLightColor0: [1, 1, 1, 1],
      },
      floats: { _BlendValueFrom: 1, _DiffuseBlendIntensity: 0.75, ...window.floats },
      textures: { _DiffuseTex: slot },
    };
    const textures = { base: white, covers: [{ texture: white }], roomTint: createTexture(1, 1, [0, 0, 0]) };
    const [readLamp, readWindow] = ["ENABLE_SCENE_EMISSION", "ENABLE_INTERIORLIGHT_ON"].map((keyword) =>
      createMaterialPaintReader(createMaterial({ ...covered, keywords: ["ENABLE_SECOND_TEX_ON", keyword] }), textures),
    );

    expect(readLamp?.(point).glow).toStrictEqual([1, 1, 1]);
    expect(readWindow?.(point).glow).toStrictEqual([0.25, 0.25, 0.25]);
  });

  test("a lamp's main colour tints its paint and its light once, with a texture or none", () => {
    expect.hasAssertions();

    const material = createMaterial({
      colors: { _Color: [0.5, 1, 1, 1], _DiffuseColor: [1, 1, 1, 1], _EmissionColor: [1, 1, 1, 1] },
      floats: { _MulAlbedo: 1 },
      keywords: ["ENABLE_SCENE_EMISSION"],
      textures: { _DiffuseTex: slot },
    });
    const paints = [{ base: white }, {}].map((textures) => createMaterialPaintReader(material, textures)(point));

    expect(paints.map(({ colour }) => colour)).toStrictEqual([
      [0.5, 1, 1],
      [0.5, 1, 1],
    ]);
    expect(paints.map(({ glow }) => glow)).toStrictEqual([
      [0.5, 1, 1],
      [0.5, 1, 1],
    ]);
  });

  test("a lamp whose flame stands inside it shows the flame's colour through its paint", () => {
    expect.hasAssertions();

    const read = createMaterialPaintReader(
      createMaterial({
        colors: { _DiffuseColor: [0.5, 0.5, 0.5, 1], _EmissionColor: [1, 0, 0, 1], _LampColor: [0, 3, 0, 1] },
        floats: { _EmissionStrength: 2 },
        keywords: ["ENABLE_LAMP_EMISSION", "ENABLE_SCENE_EMISSION"],
        textures: { _DiffuseTex: slot },
      }),
      { base: white },
    );

    expect(read(point).glow).toStrictEqual([1, 2, 0]);
  });

  test("gives off its emission, or its room's midnight tint and light, where its mask says", () => {
    expect.hasAssertions();

    const mask = createTexture(2, 1, [0, 0, 0, 255, 0, 0, 0, 0]);
    const readLamp = createMaterialPaintReader(
      createMaterial({
        colors: { _EmissionColor: [1, 0.5, 0, 1] },
        floats: { _EmissionStrength: 2 },
        keywords: ["ENABLE_SCENE_EMISSION"],
      }),
      { mask },
    );
    const readWindow = createMaterialPaintReader(
      createMaterial({
        colors: { _Color: [1, 1, 0.5, 1], _InteriorLightColor0: [0, 0.5, 1, 1] },
        floats: { _InteriorColorMultiplier: 2, _InteriorLightIntensity0: 20, _InteriorLightRange0: 0.5 },
        keywords: ["ENABLE_INTERIORLIGHT_ON"],
      }),
      { mask, roomTint: createTexture(2, 1, [255, 0, 0, 0, 0, 0]) },
    );

    expect(readLamp(point).glow).toStrictEqual([2, 1, 0]);
    expect(readLamp({ ...point, uv: [0.5, 0] }).glow).toStrictEqual([0, 0, 0]);
    expect(readWindow(point).glow).toStrictEqual([2, 2, 2]);
  });

  test("shows a window's room no brighter than its picture", () => {
    expect.hasAssertions();

    const read = createMaterialPaintReader(createMaterial(window), {
      room: createTexture(1, 1, [0, 255, 0]),
      roomTint: white,
    });

    expect(read(point).glow).toStrictEqual([0, 2, 0]);
  });

  test("gives a room no light that does not come on with the night", () => {
    expect.hasAssertions();

    const floats = { ...window.floats, _InteriorLightAttenTOD: 0 };
    const read = createMaterialPaintReader(createMaterial({ ...window, floats }), {
      roomTint: createTexture(1, 1, [255, 0, 0]),
    });

    expect(read(point).glow).toStrictEqual([1, 0, 0]);
  });

  test.each([
    ["a furnace's emission type", { _EmissionStrength: 2, Emission_Type: 1 }, [2, 2, 2]],
    ["a statue's own switch", { _EmissionStrenght: 3, _EnableEmission: 1 }, [3, 3, 3]],
    [
      "a building's, whose switch of the statue's name lights nothing by itself",
      { _EmissionStrength: 2, _EnableEmission: 1 },
      [0, 0, 0],
    ],
    [
      "a lamp's emission type, its strength its own beside that switch",
      { _EmissionStrength: 2, _EnableEmission: 1, Emission_Type: 1 },
      [2, 2, 2],
    ],
    ["neither", { _EmissionStrength: 2, Emission_Type: 0 }, [0, 0, 0]],
  ])("a material is lit by its shader's own switch: %s", (_name, floats, glow) => {
    expect.hasAssertions();

    const readPaint = createMaterialPaintReader(
      createMaterial({ colors: { _EmissionColor: [1, 1, 1, 1] }, floats }),
      {},
    );

    expect(readPaint(point).glow).toStrictEqual(glow);
  });
});
