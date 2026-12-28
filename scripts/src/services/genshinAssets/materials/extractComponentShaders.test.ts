import type { exportShaderFiles as baseExportShaderFiles } from "#src/services/genshinAssets/shared/exportShaderFiles";
import type { readComponentMaterials as baseReadComponentMaterials } from "#src/services/genshinAssets/shared/readComponentMaterials";
import type { readGameVersion as baseReadGameVersion } from "#src/services/genshinAssets/shared/readGameVersion";
import type { runAnimeStudio as baseRunAnimeStudio } from "#src/services/recreation/animeStudio/runAnimeStudio";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { createInt32 } from "#src/services/genshinAssets/materials/createInt32.test";
import { createString } from "#src/services/genshinAssets/materials/createString.test";
import { extractComponentShaders } from "#src/services/genshinAssets/materials/extractComponentShaders";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { readProvenance } from "#src/services/provenance/readProvenance";
import { writeProvenance } from "#src/services/provenance/writeProvenance";
import { takeOne } from "@esposter/shared";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

// The steps that read the game are doubles, and the stamps are written on the temporary folders the constants name
const { EXTRACTION_ROOT } = await vi.hoisted(async () => {
  const { TEMP_ROOT } = await import("@esposter/shared-node/cache");
  const { join: joinPath } = await import("node:path");
  return { EXTRACTION_ROOT: joinPath(TEMP_ROOT, "extract-component-shaders-test") };
});

const { exportShaderFiles, readComponentMaterials, readGameVersion, runAnimeStudio } = vi.hoisted(() => ({
  exportShaderFiles: vi.fn<typeof baseExportShaderFiles>(),
  readComponentMaterials: vi.fn<typeof baseReadComponentMaterials>(),
  readGameVersion: vi.fn<typeof baseReadGameVersion>(),
  runAnimeStudio: vi.fn<typeof baseRunAnimeStudio>(),
}));

vi.mock(import("#src/services/genshinAssets/materials/extractShader"), () => ({
  extractShader: () => Promise.resolve(""),
}));
vi.mock(import("#src/services/genshinAssets/shared/exportShaderFiles"), () => ({ exportShaderFiles }));
vi.mock(import("#src/services/genshinAssets/shared/readComponentMaterials"), () => ({ readComponentMaterials }));
vi.mock(import("#src/services/genshinAssets/shared/readGameVersion"), () => ({ readGameVersion }));
vi.mock(import("#src/services/recreation/animeStudio/readIndexedAssets"), () => ({
  readIndexedAssets: () => Promise.resolve([{ block: "block.blk", name: "", offset: 0, pathId: "", type: "Shader" }]),
}));
vi.mock(import("#src/services/recreation/animeStudio/runAnimeStudio"), () => ({ runAnimeStudio }));

vi.mock(import("#src/services/genshinAssets/shared/constants"), async (importOriginal) => {
  const { join: joinPath } = await import("node:path");
  return {
    ...(await importOriginal()),
    ANIMESTUDIO_TOOL: { name: "AnimeStudio", path: joinPath(EXTRACTION_ROOT, "AnimeStudio.CLI") },
    EXTRACTED_DIRECTORY: joinPath(EXTRACTION_ROOT, "extracted"),
  };
});

describe(extractComponentShaders, () => {
  const COMPONENT = DerivedAssetComponent.Character;
  const MATERIAL_NAME = "material";
  const PREVIOUS_VERSION = "a";
  const INSTALL_VERSION = "b";
  const { root, shaders } = getComponentDirectory(COMPONENT);
  // A shader's nameless export declaring no property, and another of its block
  const shaderData = Buffer.concat([createString(""), createInt32(0)]);
  const otherShaderData = Buffer.concat([shaderData, createInt32(0)]);

  beforeEach(() => {
    mkdirSync(shaders, { recursive: true });
    writeFileSync(join(EXTRACTION_ROOT, "AnimeStudio.CLI"), "");
    readComponentMaterials.mockResolvedValue([
      // A value its shader does not declare, which Unity keeps on a material
      { colors: {}, floats: { a: 0 }, keywords: [], name: MATERIAL_NAME, shaderPathId: "", textures: {} },
    ]);
    runAnimeStudio.mockImplementation((args) => {
      const shaderDirectory = join(takeOne(args, 1), AssetType.Shader);
      mkdirSync(shaderDirectory, { recursive: true });
      writeFileSync(join(shaderDirectory, "Shader.dat"), shaderData);
      writeFileSync(join(shaderDirectory, "Shader#1.dat"), otherShaderData);
    });
    exportShaderFiles.mockImplementation((_shaderPathIds, directory) => {
      const path = join(directory, "Shader.dat");
      writeFileSync(path, shaderData);
      return Promise.resolve([{ pathId: "", paths: [path] }]);
    });
  });

  afterEach(() => {
    rmSync(EXTRACTION_ROOT, { force: true, recursive: true });
  });

  test("a material's run stamps its shader's folder and leaves the stamp over the others as it was", async () => {
    expect.hasAssertions();

    readGameVersion.mockResolvedValue(PREVIOUS_VERSION);
    await writeProvenance(shaders, { command: `shaders ${COMPONENT}`, producerPaths: [] });
    readGameVersion.mockResolvedValue(INSTALL_VERSION);
    await writeProvenance(root, { command: `extract ${COMPONENT}`, producerPaths: [] });

    await extractComponentShaders(COMPONENT, MATERIAL_NAME);

    const [folderProvenance, shaderProvenance] = await Promise.all([
      readProvenance(shaders),
      readProvenance(join(shaders, "block", "Shader")),
    ]);

    expect(folderProvenance?.gameVersion).toBe(PREVIOUS_VERSION);
    expect(shaderProvenance?.gameVersion).toBe(INSTALL_VERSION);
    expect(shaderProvenance?.command).toBe(`shaders ${COMPONENT} --material ${MATERIAL_NAME}`);
  });

  test("a material's run exports the shader its path ID names, whatever the material saves, and no other", async () => {
    expect.hasAssertions();

    readGameVersion.mockResolvedValue(INSTALL_VERSION);
    await writeProvenance(root, { command: `extract ${COMPONENT}`, producerPaths: [] });

    const summary = await extractComponentShaders(COMPONENT, MATERIAL_NAME);

    expect(summary).toHaveLength(1);
    expect(existsSync(join(shaders, "block", "Shader"))).toBe(true);
    expect(existsSync(join(shaders, "block", "Shader#1"))).toBe(false);
  });

  test("a material whose shader its block's export does not hold is refused", async () => {
    expect.hasAssertions();

    readGameVersion.mockResolvedValue(INSTALL_VERSION);
    await writeProvenance(root, { command: `extract ${COMPONENT}`, producerPaths: [] });
    exportShaderFiles.mockResolvedValueOnce([]);

    await expect(extractComponentShaders(COMPONENT, MATERIAL_NAME)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: material, draws with shader , which its block's export does not hold]`,
    );
  });
});
