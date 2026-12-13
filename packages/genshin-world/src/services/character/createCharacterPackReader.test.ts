import type { CharacterPackIndex } from "#src/models/character/CharacterPackIndex";

import { chooseCharacterPackModel } from "#src/services/character/chooseCharacterPackModel";
import { CHARACTER_MODEL_PATH, CHARACTER_MOTION_PATH, CHARACTER_TERMS_PATH } from "#src/services/character/constants";
import { createCharacterPackReader } from "#src/services/character/createCharacterPackReader";
import { createMockCache } from "@esposter/db-mock/cache";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

// The real chooser, recorded, so a test sees when the model is chosen
vi.mock(import("#src/services/character/chooseCharacterPackModel"), async (importOriginal) => {
  const original = await importOriginal();
  return {
    chooseCharacterPackModel: vi.fn<typeof original.chooseCharacterPackModel>(original.chooseCharacterPackModel),
  };
});

// The hosted files the test's fetch answers, by url. Any other url answers 404, as a file the origin does not hold does
const stubHostedFiles = (hostedFiles: Record<string, string>) => {
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string) => {
      const body = hostedFiles[url];
      return Promise.resolve(body === undefined ? new Response(null, { status: 404 }) : new Response(body));
    }),
  );
};

describe(createCharacterPackReader, () => {
  const gameDataBaseUrl = "http://a.test";
  const sha256 = "0".repeat(64);
  const modelUrl = `${gameDataBaseUrl}/characterPacks/1/folder/model.pmx?sha256=${sha256}`;
  const textureUrl = `${gameDataBaseUrl}/characterPacks/1/folder/tex.png?sha256=${sha256}`;
  const termsUrl = `${gameDataBaseUrl}/characterPacks/1/terms.txt?sha256=${sha256}`;
  const modelText = "a";
  const textureText = "b";
  const termsText = "c";
  const avatar: CharacterPackIndex["avatars"][number] = {
    avatarId: 1,
    files: [
      { bytes: 5, path: "folder/model.pmx", sha256 },
      { bytes: 7, path: "folder/tex.png", sha256 },
      { bytes: 5, path: "terms.txt", sha256 },
    ],
    name: "a",
  };

  beforeEach(() => {
    vi.stubGlobal("caches", { open: () => Promise.resolve(createMockCache()) });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("a file the preload holds is read from the cache, not fetched again", async () => {
    expect.hasAssertions();

    const cache = createMockCache();
    await cache.put(modelUrl, new Response(modelText));
    vi.stubGlobal("caches", { open: () => Promise.resolve(cache) });
    const fetchSpy = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchSpy);
    const characterPackReader = createCharacterPackReader(gameDataBaseUrl, avatar);

    const modelBlob = await characterPackReader.readFile(CHARACTER_MODEL_PATH);

    expect(fetchSpy).not.toHaveBeenCalled();
    await expect(modelBlob?.text()).resolves.toBe(modelText);
  });

  test("optional motion is read beside the selected model and an absent file makes no request", async () => {
    expect.hasAssertions();

    const path = "folder/" + CHARACTER_MOTION_PATH;
    const url = gameDataBaseUrl + "/characterPacks/1/" + path + "?sha256=" + sha256;
    stubHostedFiles({ [url]: "{}" });
    const reader = createCharacterPackReader(gameDataBaseUrl, {
      ...avatar,
      files: [...avatar.files, { bytes: 2, path, sha256 }],
    });

    await expect(
      createCharacterPackReader(gameDataBaseUrl, avatar).readFile(CHARACTER_MOTION_PATH),
    ).resolves.toBeUndefined();
    const motion = await reader.readFile(CHARACTER_MOTION_PATH);

    await expect(motion?.text()).resolves.toBe("{}");
    expect(fetch).toHaveBeenCalledOnce();
  });

  test("the model is chosen by the first read, not when the reader is made", async () => {
    expect.hasAssertions();

    stubHostedFiles({ [modelUrl]: modelText });
    const characterPackReader = createCharacterPackReader(gameDataBaseUrl, avatar);

    expect(chooseCharacterPackModel).not.toHaveBeenCalled();

    const modelBlob = await characterPackReader.readFile(CHARACTER_MODEL_PATH);

    expect(chooseCharacterPackModel).toHaveBeenCalledTimes(1);
    await expect(modelBlob?.text()).resolves.toBe(modelText);
  });

  test("a model choice that fails is made again by the next read", async () => {
    expect.hasAssertions();

    vi.mocked(chooseCharacterPackModel).mockClear();
    // A pack holding no model fails its choice, so each read makes it once more
    const characterPackReader = createCharacterPackReader(gameDataBaseUrl, {
      ...avatar,
      files: [{ bytes: 7, path: "folder/tex.png", sha256 }],
    });

    await expect(characterPackReader.readFile(CHARACTER_MODEL_PATH)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: 1, holds no .pmx model]`,
    );
    await expect(characterPackReader.readFile(CHARACTER_MODEL_PATH)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: 1, holds no .pmx model]`,
    );

    expect(chooseCharacterPackModel).toHaveBeenCalledTimes(2);
  });

  test("a texture the model names is read beside the model's folder", async () => {
    expect.hasAssertions();

    stubHostedFiles({ [textureUrl]: textureText });
    const characterPackReader = createCharacterPackReader(gameDataBaseUrl, avatar);

    const textureBlob = await characterPackReader.readFile("tex.png");

    await expect(textureBlob?.text()).resolves.toBe(textureText);
  });

  test("terms are read from the pack's terms file", async () => {
    expect.hasAssertions();

    stubHostedFiles({ [termsUrl]: termsText });
    const characterPackReader = createCharacterPackReader(gameDataBaseUrl, avatar);

    const termsBlob = await characterPackReader.readFile(CHARACTER_TERMS_PATH);

    await expect(termsBlob?.text()).resolves.toBe(termsText);
  });

  test("a file the pack does not list is none", async () => {
    expect.hasAssertions();

    stubHostedFiles({});
    const characterPackReader = createCharacterPackReader(gameDataBaseUrl, avatar);

    await expect(characterPackReader.readFile("missing.png")).resolves.toBeUndefined();
  });
});
