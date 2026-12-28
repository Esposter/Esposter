/* oxlint-disable sequential-loops/no-await-in-loop -- Bounded concurrency: one shader's export, up to hundreds of
   megabytes, is read at a time */
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { ProvenanceOptions } from "#src/models/provenance/ProvenanceOptions";

import { AnimeStudioExportType } from "#src/models/genshinAssets/shared/AnimeStudioExportType";
import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { extractShader } from "#src/services/genshinAssets/materials/extractShader";
import { readShaderDigests } from "#src/services/genshinAssets/materials/readShaderDigests";
import {
  ANIMESTUDIO_TOOL,
  ANIMESTUDIO_UNPARSED_SUFFIX,
  DEFERRED_SHADING_BLOCK,
  GENSHIN_ANIMESTUDIO_OPTIONS,
  GENSHIN_ASSETS_PRODUCER_PATHS,
  INSTALLED_BLOCKS_DIRECTORY,
} from "#src/services/genshinAssets/shared/constants";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { readComponentMaterials } from "#src/services/genshinAssets/shared/readComponentMaterials";
import { readGameVersion } from "#src/services/genshinAssets/shared/readGameVersion";
import { getFileSha256 } from "#src/services/provenance/getFileSha256";
import { readVouchedProvenance } from "#src/services/provenance/readVouchedProvenance";
import { writeProvenance } from "#src/services/provenance/writeProvenance";
import { readIndexedAssets } from "#src/services/recreation/animeStudio/readIndexedAssets";
import { runAnimeStudio } from "#src/services/recreation/animeStudio/runAnimeStudio";
import { InvalidOperationError, NotFoundError, Operation } from "@esposter/shared";
import { existsSync, readdirSync } from "node:fs";
import { rm } from "node:fs/promises";
import { basename, join } from "node:path";

// The shaders a component's materials draw with, as references to read: every shader in the blocks holding them,
// Since a shader is exported nameless and its block holds the post-processing and sky shaders beside it, and the
// Deferred passes' block, which lights what those shaders write into the G-buffer. Each is
// Exported raw, its compiled programs carved out, disassembled and decompiled to HLSL into a folder of its own with its
// Property names, and the one line per shader returned says what it is and how many of its programs Windows'
// Disassembler read. A raw export is written unparsed, since AnimeStudio's parser refuses some of the game's shaders,
// The login stone's among them, and drops whatever it refuses even from a raw export. Told a material, it reads that
// One's own shader alone, told from the others of its block by the bytes its path ID leads to (`readShaderDigests`),
// Stamps that shader's folder and leaves the others' folders, and the stamp over them, as they are
export const extractComponentShaders = async (
  component: DerivedAssetComponent,
  materialName?: string,
): Promise<string[]> => {
  const { root, shaders: directory } = getComponentDirectory(component);
  // An export of another game version is refused before anything is written, since the stamp names the install's
  await readVouchedProvenance(root, await readGameVersion());
  const componentMaterials = await readComponentMaterials(component);
  const material = componentMaterials.find(({ name }) => name === materialName);
  if (materialName && !material) throw new NotFoundError(extractComponentShaders.name, materialName);
  const materials = material ? [material] : componentMaterials;
  const shaderPathIds = new Set(materials.map(({ shaderPathId }) => shaderPathId));
  const shaders = await readIndexedAssets(
    ({ pathId, type }) => type === "Shader" && shaderPathIds.has(pathId),
    GENSHIN_ANIMESTUDIO_OPTIONS,
  );
  const shaderBlocks = shaders.map(({ block }) => block);
  const blocks = [...new Set(material ? shaderBlocks : [...shaderBlocks, DEFERRED_SHADING_BLOCK])].toSorted();
  const shaderDigests = material ? await readShaderDigests(material.shaderPathId) : undefined;
  if (!material) await rm(directory, { force: true, recursive: true });
  const provenanceOptions: ProvenanceOptions = {
    command: ["shaders", component, ...(materialName ? ["--material", materialName] : [])].join(" "),
    producerPaths: GENSHIN_ASSETS_PRODUCER_PATHS,
    tools: [ANIMESTUDIO_TOOL],
  };
  const summary: string[] = [];
  let isExtracted = false;
  for (const block of blocks) {
    const blockName = basename(block, ".blk");
    const rawDirectory = join(directory, "raw", blockName);
    runAnimeStudio(
      [
        join(INSTALLED_BLOCKS_DIRECTORY, block),
        rawDirectory,
        "--types",
        `${AssetType.Shader}${ANIMESTUDIO_UNPARSED_SUFFIX}`,
        "--export_type",
        AnimeStudioExportType.Raw,
      ],
      GENSHIN_ANIMESTUDIO_OPTIONS,
    );
    const shaderDirectory = join(rawDirectory, AssetType.Shader);
    if (!existsSync(shaderDirectory)) {
      summary.push(`${blockName}: no shader AnimeStudio could read`);
      continue;
    }
    for (const file of readdirSync(shaderDirectory)) {
      if (shaderDigests && !shaderDigests.has(await getFileSha256(join(shaderDirectory, file)))) continue;
      isExtracted = true;
      const programDirectory = join(directory, blockName, basename(file, ".dat"));
      summary.push(await extractShader(programDirectory, blockName, shaderDirectory, file));
      if (material) await writeProvenance(programDirectory, provenanceOptions);
    }
  }
  if (material && !isExtracted)
    throw new InvalidOperationError(
      Operation.Read,
      material.name,
      `draws with shader ${material.shaderPathId}, which its block's export does not hold`,
    );
  if (!material) await writeProvenance(directory, provenanceOptions);
  return summary;
};
