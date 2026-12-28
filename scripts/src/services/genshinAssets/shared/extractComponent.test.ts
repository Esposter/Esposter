import type { exportResolvedAssets as baseExportResolvedAssets } from "#src/services/genshinAssets/blocks/exportResolvedAssets";
import type { readAssetBlocks as baseReadAssetBlocks } from "#src/services/genshinAssets/shared/readAssetBlocks";
import type { readGameVersion as baseReadGameVersion } from "#src/services/genshinAssets/shared/readGameVersion";
import type { readSceneLayout as baseReadSceneLayout } from "#src/services/genshinAssets/shared/readSceneLayout";
import type { parseCabMap as baseParseCabMap } from "#src/services/recreation/animeStudio/parseCabMap";

import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { extractComponent } from "#src/services/genshinAssets/shared/extractComponent";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { PROVENANCE_NAME } from "#src/services/provenance/constants";
import { readProvenance } from "#src/services/provenance/readProvenance";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

// The AnimeStudio-facing steps are doubles, the rest of an extraction runs on the temporary folders the constants name
const { EXTRACTION_ROOT } = await vi.hoisted(async () => {
  const { TEMP_ROOT } = await import("@esposter/shared-node/cache");
  const { join: joinPath } = await import("node:path");
  return { EXTRACTION_ROOT: joinPath(TEMP_ROOT, "extract-component-test") };
});

const { exportResolvedAssets, parseCabMap, readAssetBlocks, readGameVersion, readSceneLayout } = vi.hoisted(() => ({
  exportResolvedAssets: vi.fn<typeof baseExportResolvedAssets>(),
  parseCabMap: vi.fn<typeof baseParseCabMap>(),
  readAssetBlocks: vi.fn<typeof baseReadAssetBlocks>(),
  readGameVersion: vi.fn<typeof baseReadGameVersion>(),
  readSceneLayout: vi.fn<typeof baseReadSceneLayout>(),
}));

vi.mock(import("#src/services/genshinAssets/blocks/exportResolvedAssets"), () => ({ exportResolvedAssets }));
vi.mock(import("#src/services/genshinAssets/shared/readAssetBlocks"), () => ({ readAssetBlocks }));
vi.mock(import("#src/services/genshinAssets/shared/readGameVersion"), () => ({ readGameVersion }));
vi.mock(import("#src/services/genshinAssets/shared/readSceneLayout"), () => ({ readSceneLayout }));
vi.mock(import("#src/services/recreation/animeStudio/parseCabMap"), () => ({ parseCabMap }));
vi.mock(import("#src/services/recreation/animeStudio/readIndexedAssets"), () => ({
  readIndexedAssets: () => Promise.resolve([]),
}));

vi.mock(import("#src/services/genshinAssets/shared/constants"), async (importOriginal) => {
  const { join: joinPath } = await import("node:path");
  return {
    ...(await importOriginal()),
    ANIMESTUDIO_TOOL: { name: "AnimeStudio", path: joinPath(EXTRACTION_ROOT, "AnimeStudio.CLI") },
    CAB_MAP_PATH: joinPath(EXTRACTION_ROOT, "gi_map.bin"),
    EXTRACTED_DIRECTORY: joinPath(EXTRACTION_ROOT, "extracted"),
    LAYOUT_STORES_DIRECTORY: joinPath(EXTRACTION_ROOT, "layouts"),
  };
});

describe(extractComponent, () => {
  const INSTALL_VERSION = "a";
  const TOOL_CONTENT = "b";
  const COMPONENT = DerivedAssetComponent.Character;
  const EXTRACTED_ROOT = join(EXTRACTION_ROOT, "extracted", COMPONENT);
  const TOOL_PATH = join(EXTRACTION_ROOT, "AnimeStudio.CLI");

  beforeEach(() => {
    rmSync(EXTRACTION_ROOT, { force: true, recursive: true });
    mkdirSync(EXTRACTED_ROOT, { recursive: true });
    writeFileSync(join(EXTRACTION_ROOT, "gi_map.bin"), "");
    writeFileSync(TOOL_PATH, TOOL_CONTENT);
    readAssetBlocks.mockResolvedValue([]);
    readGameVersion.mockResolvedValue(INSTALL_VERSION);
    parseCabMap.mockReturnValue(new Map());
    readSceneLayout.mockResolvedValue({ gameObjectDrawingMap: new Map(), objectNameMap: new Map(), objects: [] });
    exportResolvedAssets.mockResolvedValue({ assets: [], unresolved: [] });
  });

  afterEach(() => {
    rmSync(EXTRACTION_ROOT, { force: true, recursive: true });
  });

  test("a written export carries its stamp beside it", async () => {
    expect.hasAssertions();

    await extractComponent(COMPONENT);

    const provenance = await readProvenance(EXTRACTED_ROOT);

    expect(provenance?.command).toBe(`extract ${COMPONENT}`);
    expect(provenance?.gameVersion).toBe(INSTALL_VERSION);
    expect(provenance?.tools).toStrictEqual([
      { name: "AnimeStudio", sha256: "3e23e8160039594a33894f6564e1b1348bbd7a0088d42c4acb73eeaed59c009d" },
    ]);
  });

  test("a run that fails leaves the previous export in place", async () => {
    expect.hasAssertions();

    const { assets, layout, world } = getComponentDirectory(COMPONENT);
    const folders = [assets, layout, world];
    for (const folder of folders) {
      mkdirSync(folder, { recursive: true });
      writeFileSync(join(folder, TEST_FILENAME), " ");
    }
    exportResolvedAssets.mockRejectedValueOnce(new Error(" "));

    await expect(extractComponent(COMPONENT)).rejects.toThrowErrorMatchingInlineSnapshot(`[Error:  ]`);

    for (const folder of folders) expect(readFileSync(join(folder, TEST_FILENAME), "utf8")).toBe(" ");

    expect(readdirSync(EXTRACTED_ROOT).toSorted()).toStrictEqual(["assets", "layout", "world"]);
  });

  test("a run that succeeds replaces the previous export", async () => {
    expect.hasAssertions();

    const { assets } = getComponentDirectory(COMPONENT);
    mkdirSync(assets, { recursive: true });
    writeFileSync(join(assets, TEST_FILENAME), " ");

    await extractComponent(COMPONENT);

    expect(existsSync(join(assets, TEST_FILENAME))).toBe(false);
  });

  test("a swap that fails puts the previous export back", async () => {
    expect.hasAssertions();

    const { assets } = getComponentDirectory(COMPONENT);
    mkdirSync(assets, { recursive: true });
    writeFileSync(join(assets, TEST_FILENAME), " ");
    writeFileSync(join(EXTRACTED_ROOT, PROVENANCE_NAME), " ");
    // The run takes its copy of the meshes away, so the copy cannot be swapped in once the run has finished
    exportResolvedAssets.mockImplementationOnce((_assets, _types, directory) => {
      rmSync(directory, { force: true, recursive: true });
      return Promise.resolve({ assets: [], unresolved: [] });
    });

    await expect(extractComponent(COMPONENT)).rejects.toHaveProperty("code", "ENOENT");

    expect(readFileSync(join(assets, TEST_FILENAME), "utf8")).toBe(" ");
    // The stamp is still the previous export's, not one naming the run that failed to swap
    expect(readFileSync(join(EXTRACTED_ROOT, PROVENANCE_NAME), "utf8")).toBe(" ");
  });
});
