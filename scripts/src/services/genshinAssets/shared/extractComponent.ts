import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { ExportedMaterial } from "#src/models/genshinAssets/shared/ExportedMaterial";

import { AnimeStudioExportType } from "#src/models/genshinAssets/shared/AnimeStudioExportType";
import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { EXTRACT_PRODUCER_PATHS, GROUP_BY_TYPE } from "#src/services/genshinAssets/blocks/constants";
import { exportIndexedAssets } from "#src/services/genshinAssets/blocks/exportIndexedAssets";
import { exportResolvedAssets } from "#src/services/genshinAssets/blocks/exportResolvedAssets";
import { exportMaterialCubeMaps } from "#src/services/genshinAssets/cubeMaps/exportMaterialCubeMaps";
import { exportFarModels } from "#src/services/genshinAssets/farModels/exportFarModels";
import { exportWorldLamps } from "#src/services/genshinAssets/lamps/exportWorldLamps";
import {
  ANIMESTUDIO_TOOL,
  CAB_MAP_PATH,
  EXPORTED_ASSET_TYPES,
  GENSHIN_ANIMESTUDIO_OPTIONS,
  INSTALLED_BLOCKS_DIRECTORY,
} from "#src/services/genshinAssets/shared/constants";
import { DerivedAssetComponentMap } from "#src/services/genshinAssets/shared/DerivedAssetComponentMap";
import { dumpBlockLayouts } from "#src/services/genshinAssets/shared/dumpBlockLayouts";
import { getClosureRoots } from "#src/services/genshinAssets/shared/getClosureRoots";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { readAssetBlocks } from "#src/services/genshinAssets/shared/readAssetBlocks";
import { readComponentRoots } from "#src/services/genshinAssets/shared/readComponentRoots";
import { readRootFiles } from "#src/services/genshinAssets/shared/readRootFiles";
import { readSceneLayout } from "#src/services/genshinAssets/shared/readSceneLayout";
import { removeUnlinkedLayoutStores } from "#src/services/genshinAssets/shared/removeUnlinkedLayoutStores";
import { resolveObjectPointer } from "#src/services/genshinAssets/shared/resolveObjectPointer";
import { reviveSourcePathId } from "#src/services/genshinAssets/shared/reviveSourcePathId";
import { selectStreamedMeshNames } from "#src/services/genshinAssets/shared/selectStreamedMeshNames";
import { toMaterialTextures } from "#src/services/genshinAssets/shared/toMaterialTextures";
import { walkAssetClosure } from "#src/services/genshinAssets/shared/walkAssetClosure";
import { getLandmarkMeshes } from "#src/services/genshinAssets/witness/getLandmarkMeshes";
import { WORLD_JSON_NAME } from "#src/services/genshinAssets/world/constants";
import { deriveCapitalWorld } from "#src/services/genshinAssets/world/deriveCapitalWorld";
import { exportWorld } from "#src/services/genshinAssets/world/exportWorld";
import { extractWorld } from "#src/services/genshinAssets/world/extractWorld";
import { writeProvenance } from "#src/services/provenance/writeProvenance";
import { parseCabMap } from "#src/services/recreation/animeStudio/parseCabMap";
import { readIndexedAssets } from "#src/services/recreation/animeStudio/readIndexedAssets";
import { runAnimeStudio } from "#src/services/recreation/animeStudio/runAnimeStudio";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { withStagedFolders } from "#src/services/shared/withStagedFolders";
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

// One component's closure out of the game's blocks.
// The layout of each of its roots' and spawned prefabs' blocks is dumped per file.
// Then every object its roots reach down their children.
// Those are the meshes and materials they draw, and the textures each material samples.
// Each pointer is resolved through its own file's external references.
// It is exported from the block holding it, by its exact name.
// A mesh the game streams in over a prefab's coarse one is found by its object's name and exported beside it.
// Its meshes are OBJ, with every field beside each as JSON (the skin and bind poses an OBJ drops among them).
// Its textures are PNG and its materials JSON, grouped by type, with the cube maps its ice is seen through beside them.
// Assets no pointer reaches are exported by the component's name pattern.
// A part of the open world's streams, terrain, far models and lights is exported beside them.
// What was reached is returned as counts, with every pointer that could not be resolved.
export const extractComponent = async (component: DerivedAssetComponent): Promise<string> => {
  const options = DerivedAssetComponentMap[component];
  const componentRoots = await readComponentRoots(component);
  // A landmark's mesh is exported by its name too, so `pose` finds it where no pointer reaches it
  const landmarkMeshes = getLandmarkMeshes(component);
  const landmarkPattern = landmarkMeshes.length > 0 ? `^(${landmarkMeshes.join("|")})$` : "";
  const namePattern = [options.namePattern, landmarkPattern]
    .filter(Boolean)
    .map((pattern) => `(?:${pattern})`)
    .join("|");
  const directory = getComponentDirectory(component);
  const cabMap = parseCabMap(await readFile(CAB_MAP_PATH));
  // The export's three folders are built beside their live copies.
  // They are swapped in once the run has finished.
  // So a run that fails leaves the export it would have replaced in place.
  const report = await withStagedFolders(
    { assets: directory.assets, layout: directory.layout, world: directory.world },
    async (staged) => {
      const stagedDirectory = { ...directory, ...staged };
      const dumpLayouts = (blocks: readonly string[]): Promise<void> =>
        dumpBlockLayouts(blocks, stagedDirectory.layout);
      await dumpLayouts(getClosureRoots(component, componentRoots, options.world).map(({ block }) => block));
      // A capital's or a sub-area's open world is derived before the closure.
      // The prefabs it places are roots the closure starts from.
      const derived = options.isCapitalWorld
        ? await deriveCapitalWorld(component, stagedDirectory, dumpLayouts, cabMap)
        : undefined;
      if (derived) await writeFile(join(stagedDirectory.world, WORLD_JSON_NAME), JSON.stringify(derived.world));
      const world = derived?.world ?? options.world;
      const roots = getClosureRoots(component, componentRoots, world);
      const rootFiles = await readRootFiles(stagedDirectory.layout, roots);
      const { gameObjectDrawingMap, objects } = await readSceneLayout(stagedDirectory.layout, (file) =>
        rootFiles.has(file),
      );
      const closure = walkAssetClosure(objects, gameObjectDrawingMap, roots, cabMap);
      const drawn = await exportResolvedAssets(
        closure.assets,
        [AssetType.Mesh, AssetType.Material],
        stagedDirectory.assets,
      );
      await exportResolvedAssets(closure.assets, [AssetType.Mesh], stagedDirectory.assets, AnimeStudioExportType.Json);
      // A material's raw bytes beside its JSON, for the shader keywords the JSON drops
      await exportResolvedAssets(
        closure.assets,
        [AssetType.Material],
        stagedDirectory.assets,
        AnimeStudioExportType.Raw,
      );
      const streamedNames = selectStreamedMeshNames(
        closure.objects.map(({ name }) => name),
        drawn.assets.filter(({ type }) => type === AssetType.Mesh).map(({ name }) => name),
      );
      const streamedMeshes = await readIndexedAssets(
        ({ name, type }) => type === AssetType.Mesh && streamedNames.has(name),
        GENSHIN_ANIMESTUDIO_OPTIONS,
      );
      // A mesh the game streams by its name may be packed in several blocks, all the same
      const uniqueStreamedMeshes = [...new Map(streamedMeshes.map((asset) => [asset.name, asset])).values()];
      for (const exportType of [undefined, AnimeStudioExportType.Json])
        exportIndexedAssets(uniqueStreamedMeshes, [AssetType.Mesh], stagedDirectory.assets, exportType);
      const materialDirectory = join(stagedDirectory.assets, AssetType.Material);
      // A material is exported under its name, so of several sharing one, it is unknown which the JSON holds.
      // It is also unknown which file its texture pointers resolve through.
      const nameMaterialsMap = Map.groupBy(
        drawn.assets.filter(({ type }) => type === AssetType.Material),
        ({ name }) => name,
      );
      const sharedNames = [...nameMaterialsMap]
        .filter(([, materials]) => materials.length > 1)
        .map(([name, materials]) => `material ${name}: exported under one name by ${materials.length} materials`);
      const textures = (
        await Promise.all(
          Array.from(nameMaterialsMap, async ([name, [material, ...others]]) => {
            if (!material || others.length > 0) return [];
            const path = join(materialDirectory, `${name}.json`);
            if (!existsSync(path)) return [];
            const slots = toMaterialTextures(
              parseMachineJson<ExportedMaterial>(await readFile(path, "utf8"), reviveSourcePathId).m_SavedProperties
                .m_TexEnvs,
            );
            return Object.values(slots).flatMap((slot) => {
              const resolved = resolveObjectPointer(cabMap, material.file, slot);
              return resolved ? [resolved] : [];
            });
          }),
        )
      ).flat();
      const sampled = await exportResolvedAssets(textures, [AssetType.Texture2D], stagedDirectory.assets);
      const cubeMapCount = await exportMaterialCubeMaps(stagedDirectory.assets, cabMap);
      if (namePattern)
        for (const block of await readAssetBlocks(namePattern))
          runAnimeStudio(
            [
              join(INSTALLED_BLOCKS_DIRECTORY, block),
              stagedDirectory.assets,
              "--names",
              namePattern,
              "--types",
              ...EXPORTED_ASSET_TYPES,
              ...GROUP_BY_TYPE,
            ],
            GENSHIN_ANIMESTUDIO_OPTIONS,
          );
      // A set-by-hand world is exported here.
      // A derived one was exported by its derivation, which read the placements from it.
      if (options.world) await exportWorld(options.world, stagedDirectory.world);
      if (world) await exportFarModels(world, stagedDirectory.world);
      const worldLines = world ? await extractWorld(world, stagedDirectory) : [];
      if (world) worldLines.push(`${await exportWorldLamps(world, stagedDirectory.world)} layers with lights`);
      const unresolved = [...closure.unresolved, ...drawn.unresolved, ...sharedNames, ...sampled.unresolved];
      return [
        `${closure.objects.length} objects reached from ${roots.length} roots, ${drawn.assets.length} meshes and materials, ${uniqueStreamedMeshes.length} finer meshes, ${sampled.assets.length} textures, ${cubeMapCount} cube maps`,
        ...(derived?.lines ?? []),
        ...worldLines,
        ...(unresolved.length > 0
          ? [`${unresolved.length} unresolved:`, ...unresolved.map((line) => `  ${line}`)]
          : []),
      ].join("\n");
    },
  );
  // The stamp is written once the swap has succeeded, so a swap that fails leaves the previous export's stamp beside it
  await writeProvenance(directory.root, {
    command: `extract ${component}`,
    producerPaths: EXTRACT_PRODUCER_PATHS,
    tools: [ANIMESTUDIO_TOOL],
  });
  await removeUnlinkedLayoutStores();
  return report;
};
