import type { PlantedTerrainTile } from "#src/models/shared/PlantedTerrainTile";
import type { TerrainOptions, TerrainRing, TileStreamer } from "genshin-engine";
import type { BufferAttribute, Camera, Group, Material, Scene } from "three";
import type { WebGPURenderer } from "three/webgpu";

import { getTileOrigin } from "#src/services/shared/getTileOrigin";
import { getResultAsync } from "@esposter/shared";
import {
  createFlowerTileGeometry,
  createTerrainTileGeometry,
  getTerrainTileLevel,
  TERRAIN_LAYER,
} from "genshin-engine";
import { Box3, Mesh } from "three";

// A tile as its worker answers it: a tile near the eye becomes a mesh of its own, compiled before it is shown, and a
// Far one is written into its level's ring
export const useTerrainReceive = ({
  checkIsNear,
  disposeTileMesh,
  failTile,
  flowerMaterial,
  getCamera,
  getRing,
  getScene,
  index,
  onTileRebuilt,
  renderer,
  terrainMaterial,
  terrainOptions,
  tileGroup,
  tileStreamer,
}: {
  checkIsNear: (key: number) => boolean;
  disposeTileMesh: (mesh: Mesh) => void;
  failTile: (key: number) => void;
  flowerMaterial: Material;
  // The camera and the scene the tile is compiled against, read as it arrives, since the caller's canvas may not hold
  // Them yet
  getCamera: () => Camera | undefined;
  getRing: (level: number) => TerrainRing;
  getScene: () => Scene | undefined;
  index: BufferAttribute;
  // A tile has taken the place of the one held under its key, as a ground arriving under it builds it again
  onTileRebuilt: () => void;
  renderer: Pick<WebGPURenderer, "compileAsync">;
  terrainMaterial: Material;
  terrainOptions: TerrainOptions;
  tileGroup: Group;
  tileStreamer: TileStreamer<Mesh | number>;
}) => {
  const { finestTileSize } = terrainOptions;
  // Hands a tile to the streamer, which holds it from now on, telling of one that takes another's place
  const receiveTile = (key: number, tile: Mesh | number) => {
    const isRebuilt = tileStreamer.has(key);
    tileStreamer.receive(key, tile);
    if (isRebuilt) onTileRebuilt();
  };
  return async (terrainTile: PlantedTerrainTile) => {
    const { key, plantColors, plantMatrices } = terrainTile;
    if (!checkIsNear(key)) {
      getRing(getTerrainTileLevel(key)).add(terrainTile);
      receiveTile(key, key);
      return;
    }
    const size = finestTileSize * 2 ** getTerrainTileLevel(key);
    const mesh = new Mesh(
      createTerrainTileGeometry(terrainTile, index, new Box3().setFromArray(terrainTile.positions)),
      terrainMaterial,
    );
    const { back, left } = getTileOrigin(key, size);
    mesh.position.set(left, 0, back);
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.layers.enable(TERRAIN_LAYER);
    if (plantMatrices.length > 0) {
      const flowerMesh = new Mesh(createFlowerTileGeometry(plantMatrices, plantColors), flowerMaterial);
      flowerMesh.receiveShadow = true;
      mesh.add(flowerMesh);
    }
    // Three compiles only what is visible and unparented, so the tile's pipelines build before any frame can draw it,
    // Then it is held hidden and handed to the streamer, which shows it from the next frame that draws it
    const activeCamera = getCamera();
    const activeScene = getScene();
    if (activeCamera && activeScene) {
      const isCompiled = await getResultAsync(async () => {
        await renderer.compileAsync(mesh, activeCamera, activeScene);
      }).match(
        () => true,
        (error) => {
          console.error(`Terrain tile ${key} failed to compile`, error);
          disposeTileMesh(mesh);
          failTile(key);
          return false;
        },
      );
      if (!isCompiled) return;
    }
    mesh.visible = false;
    tileGroup.add(mesh);
    receiveTile(key, mesh);
  };
};
