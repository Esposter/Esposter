import type { HostedAssetPublication } from "#src/models/hostedAssets/HostedAssetPublication";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import {
  CAB_MAP_PATH,
  GENSHIN_ANIMESTUDIO_OPTIONS,
  INSTALLED_BLOCKS_DIRECTORY,
} from "#src/services/genshinAssets/shared/constants";
import { dumpBlockLayouts } from "#src/services/genshinAssets/shared/dumpBlockLayouts";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { readSceneLayout } from "#src/services/genshinAssets/shared/readSceneLayout";
import { checkIsHeldWeaponMesh } from "#src/services/genshinAssets/weapons/checkIsHeldWeaponMesh";
import { HELD_WEAPON_ANIMATOR_REGEX, WEAPON_ROOTS_KEY } from "#src/services/genshinAssets/weapons/constants";
import { deriveWeaponRoots } from "#src/services/genshinAssets/weapons/deriveWeaponRoots";
import { readPrefabBlocks } from "#src/services/genshinAssets/world/readPrefabBlocks";
import { toFileKey } from "#src/services/genshinAssets/world/toFileKey";
import { parseCabMap } from "#src/services/recreation/animeStudio/parseCabMap";
import { readIndexedAssets } from "#src/services/recreation/animeStudio/readIndexedAssets";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm } from "node:fs/promises";
import { join } from "node:path";

const ROOT_LAYOUTS_FOLDER = "root-layouts";
// The smallest prefab that draws each held weapon's mesh, derived from the layouts of the blocks the index puts the
// Meshes and the weapons' animators in and of the blocks of the prefab files depending on the meshes' (the files the
// Index lists nothing in, which `readPrefabBlocks` follows), and published as the record the weapons' component reads.
// The layouts are linked into a folder of their own, since `extract` replaces the component's with its roots' blocks
// Alone. Each held mesh that no game object of those layouts draws is noted, since no root
// Reaches it, and each block the install lacks is skipped and noted too
export const buildWeaponRoots = async (): Promise<{ notes: string[]; publication: HostedAssetPublication }> => {
  const assets = await readIndexedAssets(
    (asset) =>
      checkIsHeldWeaponMesh(asset) ||
      (asset.type === AssetType.Animator && HELD_WEAPON_ANIMATOR_REGEX.test(asset.name)),
    GENSHIN_ANIMESTUDIO_OPTIONS,
  );
  const heldMeshes = assets.filter((asset) => checkIsHeldWeaponMesh(asset));
  const cabMap = parseCabMap(await readFile(CAB_MAP_PATH));
  const prefabBlockMap = await readPrefabBlocks(assets, cabMap, checkIsHeldWeaponMesh);
  const directory = join(getComponentDirectory(DerivedAssetComponent.Weapons).root, ROOT_LAYOUTS_FOLDER);
  // The index lists blocks of the game's other builds, so a block the install lacks is skipped and noted, not fatal
  const blocks = [...new Set([...prefabBlockMap.values()].flat())];
  const installedBlocks = blocks.filter((block) => existsSync(join(INSTALLED_BLOCKS_DIRECTORY, block)));
  const absentBlocks = blocks.filter((block) => !installedBlocks.includes(block));
  await rm(directory, { force: true, recursive: true });
  await mkdir(directory, { recursive: true });
  await dumpBlockLayouts(installedBlocks, directory);
  // A mesh is drawn from its own file or from one depending on it, so no other file of the blocks is read
  const heldFileKeys = new Set(heldMeshes.map((mesh) => toFileKey(mesh)));
  const heldFiles = new Set([...cabMap].flatMap(([file, entry]) => (heldFileKeys.has(toFileKey(entry)) ? [file] : [])));
  const sceneLayout = await readSceneLayout(
    directory,
    (file) => heldFiles.has(file) || Boolean(cabMap.get(file)?.dependencies.some((name) => heldFiles.has(name))),
  );
  const { roots, unreachedMeshes } = deriveWeaponRoots(sceneLayout, cabMap, heldMeshes);
  return {
    notes: [
      ...(absentBlocks.length > 0
        ? [`${absentBlocks.length} blocks the install lacks, skipped: ${absentBlocks.join(", ")}`]
        : []),
      `${roots.length} roots hold ${heldMeshes.length - unreachedMeshes.length} of ${heldMeshes.length} held meshes`,
      ...(unreachedMeshes.length > 0
        ? [
            `${unreachedMeshes.length} held meshes no game object draws: ${unreachedMeshes.map(({ name }) => name).join(", ")}`,
          ]
        : []),
    ],
    publication: { indexes: {}, objects: { [WEAPON_ROOTS_KEY]: roots } },
  };
};
