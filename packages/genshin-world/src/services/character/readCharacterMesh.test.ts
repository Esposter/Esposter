import type { CharacterPackReader } from "#src/models/character/CharacterPackReader";
import type { PmxModel } from "genshin-engine";
import type { BufferGeometry } from "three";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { CHARACTER_MODEL_PATH, CHARACTER_MOTION_PATH, TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { getCharacterPmxUnitMetres } from "#src/services/character/getCharacterPmxUnitMetres";
import { readCharacterMesh } from "#src/services/character/readCharacterMesh";
import { noop } from "@esposter/shared";
import {
  createCharacterMaterial,
  createLightUniforms,
  createPmxMesh,
  createPmxTexture,
  createPmxToonTexture,
  parsePmx,
  PmxSphereMode,
} from "genshin-engine";
import { Bone, DataTexture, Skeleton, SkinnedMesh, Texture } from "three";
import { afterEach, describe, expect, test, vi } from "vitest";

vi.mock(import("genshin-engine"), async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    createCharacterMaterial: vi.fn<typeof createCharacterMaterial>(),
    // A typed mock takes one signature, and the mesh builder is generic over its materials, so the mock's mesh holds
    // None
    createPmxMesh: vi.fn<(...parameters: Parameters<typeof createPmxMesh>) => SkinnedMesh<BufferGeometry, never[]>>(),
    createPmxTexture: vi.fn<typeof createPmxTexture>(),
    createPmxToonTexture: vi.fn<typeof createPmxToonTexture>(),
    parsePmx: vi.fn<typeof parsePmx>(),
  };
});

describe(readCharacterMesh, () => {
  const readFile = vi.fn<(path: string) => Promise<Blob | undefined>>((path) =>
    Promise.resolve(path === CHARACTER_MOTION_PATH ? undefined : new Blob([path])),
  );
  const characterPackReader: CharacterPackReader = { characterId: TRAVELER_CHARACTER_ID, key: "", readFile };
  const meshOptions = {
    characterId: TRAVELER_CHARACTER_ID,
    gameDataBaseUrl: GAME_DATA_LOCAL_BASE_URL,
    lightUniforms: createLightUniforms(),
    rampTexture: new DataTexture(),
  };

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("a broken clip leaves the other clips on the model", async () => {
    expect.hasAssertions();

    const bone = new Bone();
    bone.name = "root";
    const mesh = new SkinnedMesh(undefined, []);
    mesh.add(bone);
    mesh.bind(new Skeleton([bone]));
    vi.mocked(createPmxMesh).mockReturnValueOnce(mesh);
    vi.mocked(parsePmx).mockReturnValue({ materials: [], textures: [] } as unknown as PmxModel);
    const motion = {
      Idle: { bones: { root: { position: [[1, 0, 0]], rotation: [], scale: [] } }, duration: 1 },
      Walk: { bones: {}, duration: 0 },
    };
    readFile.mockResolvedValueOnce(new Blob()).mockResolvedValueOnce(new Blob([JSON.stringify(motion)]));
    await readCharacterMesh(characterPackReader, meshOptions);

    expect(mesh.animations.map(({ name }) => name)).toStrictEqual(["Idle"]);
  });

  test("a texture drawn both as a colour and as a toon ramp is decoded once each way, not shared", async () => {
    expect.hasAssertions();

    // Node has no ImageBitmap, which the reader names when it checks a decoded image for transparent texels, so a
    // Stand-in class is given it, and no mocked texture carries an image to be an instance of it
    vi.stubGlobal("ImageBitmap", Blob);
    const colourTexture = new Texture();
    const toonTexture = new Texture();
    vi.mocked(createPmxTexture).mockResolvedValue(colourTexture);
    vi.mocked(createPmxToonTexture).mockResolvedValue(toonTexture);
    vi.mocked(parsePmx).mockReturnValue({
      materials: [
        {
          isToonShared: true,
          sphereMode: PmxSphereMode.Disabled,
          sphereTextureIndex: -1,
          textureIndex: 0,
          toonIndex: -1,
        },
        {
          isToonShared: false,
          sphereMode: PmxSphereMode.Disabled,
          sphereTextureIndex: -1,
          textureIndex: 1,
          toonIndex: 0,
        },
        {
          isToonShared: false,
          sphereMode: PmxSphereMode.Disabled,
          sphereTextureIndex: -1,
          textureIndex: 0,
          toonIndex: 0,
        },
      ],
      textures: ["a", "b"],
    } as PmxModel);
    const result = await readCharacterMesh(characterPackReader, meshOptions);

    result.match(noop, (error) => {
      throw error;
    });

    expect(createPmxMesh).toHaveBeenCalledTimes(1);
    expect(createPmxTexture).toHaveBeenCalledTimes(2);
    expect(createPmxToonTexture).toHaveBeenCalledTimes(1);

    const materialOptions = vi.mocked(createCharacterMaterial).mock.calls.map(([options]) => options);

    expect(materialOptions[0]?.texture).toBe(colourTexture);
    expect(materialOptions[1]?.toonTexture).toBe(toonTexture);
    expect(materialOptions[2]?.texture).toBe(colourTexture);
    expect(materialOptions[2]?.toonTexture).toBe(toonTexture);
    expect(materialOptions[1]?.toonTexture).not.toBe(materialOptions[0]?.texture);
  });

  test.each([
    ["multiplied", PmxSphereMode.Multiply, [CHARACTER_MODEL_PATH, CHARACTER_MOTION_PATH, "a", "b"]],
    ["read through the second UV set", PmxSphereMode.AdditionalUv, [CHARACTER_MODEL_PATH, CHARACTER_MOTION_PATH, "a"]],
  ] as const)("reads a sphere texture only where its mode is drawn: %s", async (_name, sphereMode, expectedPaths) => {
    expect.hasAssertions();

    vi.stubGlobal("ImageBitmap", Blob);
    vi.mocked(createPmxTexture).mockResolvedValue(new Texture());
    vi.mocked(parsePmx).mockReturnValue({
      materials: [{ isToonShared: true, sphereMode, sphereTextureIndex: 1, textureIndex: 0, toonIndex: -1 }],
      textures: ["a", "b"],
    } as PmxModel);
    await readCharacterMesh(characterPackReader, meshOptions);

    expect(readFile.mock.calls.map(([path]) => path)).toStrictEqual(expectedPaths);
  });

  test("a model is drawn at its character's unit", async () => {
    expect.hasAssertions();

    const pmxModel = { materials: [], textures: [] } as unknown as PmxModel;
    vi.mocked(parsePmx).mockReturnValue(pmxModel);

    await readCharacterMesh(characterPackReader, meshOptions);
    const unitMetres = await getCharacterPmxUnitMetres(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);

    expect(createPmxMesh).toHaveBeenCalledExactlyOnceWith(pmxModel, [], unitMetres);
  });
});
