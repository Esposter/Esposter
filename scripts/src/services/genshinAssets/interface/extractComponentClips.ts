import type { ConvertedClip } from "#src/models/genshinAssets/interface/ConvertedClip";
import type { ExportedAnimationClip } from "#src/models/genshinAssets/interface/ExportedAnimationClip";
import type { DecodedClip } from "#src/models/genshinAssets/shared/DecodedClip";
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { InterfaceNode } from "#src/models/genshinAssets/shared/InterfaceNode";

import { AnimeStudioExportType } from "#src/models/genshinAssets/shared/AnimeStudioExportType";
import { collectInterfacePaths } from "#src/services/genshinAssets/interface/collectInterfacePaths";
import { collectScenePaths } from "#src/services/genshinAssets/interface/collectScenePaths";
import { createClipNameResolver } from "#src/services/genshinAssets/interface/createClipNameResolver";
import { decodeAnimationClip } from "#src/services/genshinAssets/interface/decodeAnimationClip";
import { parseConvertedClip } from "#src/services/genshinAssets/interface/parseConvertedClip";
import { readSkeletonPaths } from "#src/services/genshinAssets/interface/readSkeletonPaths";
import { composeSceneTree } from "#src/services/genshinAssets/scene/composeSceneTree";
import { ANIMESTUDIO_TOOL, GENSHIN_ASSETS_PRODUCER_PATHS } from "#src/services/genshinAssets/shared/constants";
import { DerivedAssetComponentMap } from "#src/services/genshinAssets/shared/DerivedAssetComponentMap";
import { exportClipBlocks } from "#src/services/genshinAssets/shared/exportClipBlocks";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { readAssetBlocks } from "#src/services/genshinAssets/shared/readAssetBlocks";
import { readComponentLayout } from "#src/services/genshinAssets/shared/readComponentLayout";
import { readExportedClips } from "#src/services/genshinAssets/shared/readExportedClips";
import { writeProvenance } from "#src/services/provenance/writeProvenance";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { existsSync } from "node:fs";
import { readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The rate a clip's curves are sampled at, the game's frame rate, which a Web Animations timeline plays as keyframes
const CLIP_SAMPLE_RATE = 60;
// A component's animation clips, decoded: every clip whose name its map's pattern matches is exported as JSON from the
// Blocks holding it, its curves decoded and sampled, and each binding named where its CRC32 resolves, a property
// Against Unity's names and a path against the component's interface tree (written by `interface`, if it has run), its
// Scene tree (dumped by `extract`, if it has run) and the rig of the model its clips bind (`clipSkeleton`). The clips
// Are written beside the exports
export const extractComponentClips = async (component: DerivedAssetComponent): Promise<DecodedClip[]> => {
  const { clipPattern, clipSkeleton } = DerivedAssetComponentMap[component];
  if (!clipPattern) throw new InvalidOperationError(Operation.Read, component, "names no clips");
  const { layout, root } = getComponentDirectory(component);
  const directory = join(root, "clips");
  const convertedDirectory = join(root, "clips-converted");
  await rm(directory, { force: true, recursive: true });
  await rm(convertedDirectory, { force: true, recursive: true });
  const blocks = await readAssetBlocks(clipPattern);
  if (blocks.length === 0) throw new InvalidOperationError(Operation.Read, clipPattern, "in no indexed block");
  await exportClipBlocks(clipPattern, blocks, directory, AnimeStudioExportType.Json);
  await exportClipBlocks(clipPattern, blocks, convertedDirectory, AnimeStudioExportType.Convert);
  const interfacePath = join(root, "interface", "interface.json");
  const interfaceTree = existsSync(interfacePath)
    ? parseMachineJson<InterfaceNode>(await readFile(interfacePath, "utf8"))
    : undefined;
  const interfacePaths = interfaceTree ? collectInterfacePaths(interfaceTree) : [];
  const sceneLayout = existsSync(layout) ? await readComponentLayout(component) : undefined;
  const scenePaths = sceneLayout
    ? composeSceneTree(sceneLayout.objects, sceneLayout.gameObjectDrawingMap).flatMap((top) => collectScenePaths(top))
    : [];
  const skeletonPaths = clipSkeleton ? await readSkeletonPaths(clipSkeleton) : [];
  const resolveName = createClipNameResolver([...interfacePaths, ...scenePaths, ...skeletonPaths]);
  const convertedClips = new Map(
    (await readExportedClips(convertedDirectory, parseConvertedClip)).map((clip): [string, ConvertedClip] => [
      clip.name,
      clip,
    ]),
  );
  const clips: DecodedClip[] = (
    await readExportedClips(directory, (text) => parseMachineJson<ExportedAnimationClip>(text))
  ).map((clip) => ({
    ...decodeAnimationClip(clip, CLIP_SAMPLE_RATE, resolveName, convertedClips.get(clip.m_Name)),
    name: clip.m_Name,
  }));
  await writeFile(join(directory, "clips.json"), JSON.stringify(clips));
  await writeProvenance(directory, {
    command: `clips ${component}`,
    producerPaths: GENSHIN_ASSETS_PRODUCER_PATHS,
    tools: [ANIMESTUDIO_TOOL],
  });
  return clips;
};
