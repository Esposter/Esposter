import type { DumpedGameObject } from "#src/models/genshinAssets/shared/DumpedGameObject";
import type { DumpedMeshFilter } from "#src/models/genshinAssets/shared/DumpedMeshFilter";
import type { DumpedMeshRenderer } from "#src/models/genshinAssets/shared/DumpedMeshRenderer";
import type { DumpedPointer } from "#src/models/genshinAssets/shared/DumpedPointer";
import type { DumpedSkinnedMeshRenderer } from "#src/models/genshinAssets/shared/DumpedSkinnedMeshRenderer";
import type { DumpedTransform } from "#src/models/genshinAssets/shared/DumpedTransform";
import type { ObjectPointer } from "#src/models/genshinAssets/shared/ObjectPointer";
import type { SceneDrawing } from "#src/models/genshinAssets/shared/SceneDrawing";
import type { SceneLayout } from "#src/models/genshinAssets/shared/SceneLayout";
import type { SceneObject } from "#src/models/genshinAssets/shared/SceneObject";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { LAYOUT_ASSET_TYPES } from "#src/services/genshinAssets/shared/constants";
import { readAll } from "#src/services/genshinAssets/shared/readAll";
import { toGameObjectComponentsMap } from "#src/services/genshinAssets/shared/toGameObjectComponentsMap";
import { toGameObjectTransformIdMap } from "#src/services/genshinAssets/shared/toGameObjectTransformIdMap";
import { toObjectKey } from "#src/services/genshinAssets/shared/toObjectKey";
import { toPointers } from "#src/services/genshinAssets/shared/toPointers";
import { toSceneObjects } from "#src/services/genshinAssets/shared/toSceneObjects";
import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { join } from "node:path";

// A scene's objects from its blocks' JSON dumps, a folder per block holding a folder per type, and in it a folder per
// File (its CAB) the objects were dumped from: every transform, its path ID from its game object where that survived
// The dump (a game object's first component is its transform), and its game object's named components (a script, or an
// Animator by its controller; the engine's others are dumped unnamed). Beside them, what each game object draws, keyed
// By its file and path ID, which a filter and a renderer (or a skinned renderer alone) name, and every game object and
// Component the dumps hold by its file and path ID, named as the game object and what the component is (its script, or
// Its transform first). A caller that needs only some files of its blocks names them, since a block of a few such files
// Can hold thousands more
export const readSceneLayout = async (
  layoutDirectory: string,
  checkIsFileRead: (file: string) => boolean = () => true,
): Promise<SceneLayout> => {
  const objects: SceneObject[] = [];
  const objectNameMap = new Map<string, string>();
  const gameObjectDrawingMap = new Map<string, SceneDrawing>();
  const getTypeDirectory = (block: string, type: AssetType): string => join(layoutDirectory, block, type);
  const blocks = await readdir(layoutDirectory);
  // Every block's type folders are listed at once, since a listing returns names only
  const blockFileLists = await Promise.all(
    blocks.map(async (block) => ({
      block,
      fileLists: await Promise.all(
        LAYOUT_ASSET_TYPES.map((type) =>
          existsSync(getTypeDirectory(block, type)) ? readdir(getTypeDirectory(block, type)) : Promise.resolve([]),
        ),
      ),
    })),
  );
  for (const { block, fileLists } of blockFileLists)
    for (const file of new Set(fileLists.flat().filter((name) => checkIsFileRead(name)))) {
      const readType = <T>(type: AssetType): Promise<T[]> => readAll<T>(join(getTypeDirectory(block, type), file));
      /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- Bounded concurrency: one file's dump is read at a
         time, holding its thousands of files */
      const [gameObjects, transforms, meshFilters, meshRenderers, skinnedMeshRenderers] = await Promise.all([
        readType<DumpedGameObject>(AssetType.GameObject),
        readType<DumpedTransform>(AssetType.Transform),
        readType<DumpedMeshFilter>(AssetType.MeshFilter),
        readType<DumpedMeshRenderer>(AssetType.MeshRenderer),
        readType<DumpedSkinnedMeshRenderer>(AssetType.SkinnedMeshRenderer),
      ]);
      const gameObjectMaterialsMap = new Map(
        meshRenderers.map(({ m_GameObject, m_Materials }) => [m_GameObject.m_PathID, toPointers(m_Materials)]),
      );
      const gameObjectTransformIdMap = toGameObjectTransformIdMap(gameObjects);
      const gameObjectComponentsMap = toGameObjectComponentsMap(gameObjects);
      for (const { m_Components, m_Name, m_Transform } of gameObjects) {
        objectNameMap.set(toObjectKey(file, m_Transform.m_GameObject.m_PathID), m_Name);
        for (const [index, { m_PathID, Name }] of m_Components.entries())
          objectNameMap.set(
            toObjectKey(file, m_PathID),
            `${m_Name}'s ${index === 0 ? "Transform" : Name || "component"}`,
          );
      }
      const fileObjects = toSceneObjects(transforms, {
        block,
        file,
        gameObjectComponentsMap,
        gameObjectTransformIdMap,
      });
      // A game object lost from its dump is still named by its transform, which points at it
      for (const { gameObjectId, name } of fileObjects)
        if (!objectNameMap.has(toObjectKey(file, gameObjectId)))
          objectNameMap.set(toObjectKey(file, gameObjectId), name);
      objects.push(...fileObjects);
      const setGameObjectDrawing = (gameObjectId: string, mesh: DumpedPointer, materials: ObjectPointer[]): void => {
        gameObjectDrawingMap.set(toObjectKey(file, gameObjectId), {
          materials: materials.map(({ pathId }) => pathId),
          // A skinned mesh in another file is named by its path ID alone, which the asset index names
          mesh: mesh.Name || mesh.m_PathID,
          pointers: [...toPointers([mesh]), ...materials],
        });
      };
      for (const { m_GameObject, m_Mesh } of meshFilters)
        setGameObjectDrawing(m_GameObject.m_PathID, m_Mesh, gameObjectMaterialsMap.get(m_GameObject.m_PathID) ?? []);
      for (const { m_GameObject, m_Materials, m_Mesh } of skinnedMeshRenderers)
        setGameObjectDrawing(m_GameObject.m_PathID, m_Mesh, toPointers(m_Materials));
    }
  return { gameObjectDrawingMap, objectNameMap, objects };
};
