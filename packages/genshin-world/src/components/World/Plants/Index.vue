<script setup lang="ts">
import type { WindrisePlant } from "#src/models/windrise/WindrisePlant";
import type { WindriseSurfaces } from "#src/models/windrise/WindriseSurfaces";
import type { TreeGeometryCache } from "#src/models/world/TreeGeometryCache";
import type { Impostor, InstanceCulling, LightUniforms, PlantCullingOptions, ToonNodeMaterial } from "genshin-engine";
import type { BufferGeometry, DataTexture } from "three";
import type { Node, Renderer, StorageBufferAttribute, UniformNode } from "three/webgpu";

import { useWriteOnChange } from "#src/composables/useWriteOnChange";
import { TreeSpecies } from "#src/models/world/TreeSpecies";
import { checkIsTreePrefab } from "#src/services/windrise/checkIsTreePrefab";
import { OAK_BARK_PART, OAK_LEAF_PART, PLANT_DOME_SCALE, PLANT_DRAW_DISTANCE } from "#src/services/windrise/constants";
import { getScatteredPlants } from "#src/services/windrise/getScatteredPlants";
import { getWindrisePartColor } from "#src/services/windrise/getWindrisePartColor";
import { bakeTreeImpostor } from "#src/services/world/bakeTreeImpostor";
import { composePlantPlaceMatrix } from "#src/services/world/composePlantPlaceMatrix";
import {
  createImpostorMaterial,
  createInstancedGeometry,
  createInstanceMatrixBuffer,
  createInstanceMatrixNode,
  createPlantCulling,
  createToonMaterial,
  writeInstanceMatrices,
} from "genshin-engine";
import { Group, Matrix4, Mesh, PlaneGeometry, SphereGeometry, Vector3 } from "three";
import { uniform } from "three/tsl";
import { SceneObject, useSceneContext, useSceneFrame, useSceneOwned } from "vue-threejs-headless";

// Each kind of plant is one culling pass and one draw of all its places, the pass keeping the places in view. Its
// Places are composed from its prefabs and factor, and written again where the ground is given anew
interface PlantBatch {
  attribute: StorageBufferAttribute;
  clipFromModel: UniformNode<"mat4", Matrix4>;
  culling: InstanceCulling;
  factor: Vector3;
  mesh: Mesh;
  prefabs: WindrisePlant[];
}

interface Props {
  // The ground at a point in its own coordinates as the world reads it now, a new function each time a height it gives
  // Changes, which each plant stands on
  getGroundHeight: (x: number, z: number) => number;
  lightUniforms: LightUniforms;
  // The world coordinate the scene's origin stands on, which the floating origin moves
  origin: Vector3;
  // The plants the game places round the oak, each prefab's places
  plants: WindrisePlant[];
  rampTexture: DataTexture;
  // The families' surfaces, the oak's painting its impostor and the ground's the domes
  surfaces: WindriseSurfaces;
  // The geometry each species is grown from, the great oak's baked into the trees' impostor
  treeGeometryCache: TreeGeometryCache;
}

const { getGroundHeight, lightUniforms, origin, plants, rampTexture, surfaces, treeGeometryCache } =
  defineProps<Props>();
const { renderer } = useSceneContext();
const { own } = useSceneOwned();
const plantsGroup = new Group();
const batches: PlantBatch[] = [];
// The eye in the world's own coordinates, which the plants' places are in, so the draw distance is measured in them
const eye = uniform(new Vector3());
const domeFactor = new Vector3(...PLANT_DOME_SCALE);
const domeGeometry = own(new SphereGeometry(1, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2));
// The unit dome's box: its base on the ground, its top at its height, and its radius to each side
const domeBounds = { bottom: 0, halfWidth: 1, height: 1 };
let oakImpostor: Impostor | undefined;
// Each place of a kind, composed where the game places it on the ground given, the kind's prefabs' places flattened
// Into one list
const placeMatrices = (
  prefabs: WindrisePlant[],
  factor: Vector3,
  groundHeight: (x: number, z: number) => number,
): Matrix4[] =>
  prefabs.flatMap(({ places }) =>
    places.map((place) => composePlantPlaceMatrix(new Matrix4(), place, groundHeight, factor)),
  );
// A kind's places in one culling pass and one draw, which covers exactly the places its pass keeps, or none for a kind
// With no places
const addPlantBatch = (
  geometry: BufferGeometry,
  prefabs: WindrisePlant[],
  factor: Vector3,
  bounds: PlantCullingOptions["bounds"],
  createMaterial: (instanceMatrix: Node<"mat4">) => ToonNodeMaterial,
): void => {
  const matrices = placeMatrices(prefabs, factor, getGroundHeight);
  if (matrices.length === 0) return;
  const attribute = own(createInstanceMatrixBuffer(matrices));
  const clipFromModel = uniform(new Matrix4());
  const culling = own(
    createPlantCulling({
      attribute,
      bounds,
      clipFromModel,
      drawDistance: PLANT_DRAW_DISTANCE,
      eye,
      indexCount: geometry.getIndex()?.count ?? 0,
    }),
  );
  // Drawn once for every place, so a draw that runs no pass, as on WebGL, takes them all
  const instancedGeometry = own(createInstancedGeometry(geometry, matrices.length));
  instancedGeometry.setIndirect(culling.indirect);
  const material = own(createMaterial(createInstanceMatrixNode(attribute, culling.survivor)));
  const mesh = new Mesh(instancedGeometry, material);
  mesh.frustumCulled = false;
  plantsGroup.add(mesh);
  batches.push({ attribute, clipFromModel, culling, factor, mesh, prefabs });
};

const scatteredPlants = getScatteredPlants(plants);
addPlantBatch(
  domeGeometry,
  scatteredPlants.filter((prefab) => !checkIsTreePrefab(prefab)),
  domeFactor,
  domeBounds,
  (instanceMatrix) =>
    createToonMaterial({
      color: surfaces.Ground.color,
      detail: surfaces.Ground.detail,
      instanceMatrix,
      lightUniforms,
      rampTexture,
    }),
);
// The oak's impostor is baked once from its mesh on the first frame the renderer can draw, then each tree is one card
const bakeOakImpostor = (webGPURenderer: Renderer): void => {
  const { branchGeometry, leafGeometry } = treeGeometryCache.get(TreeSpecies.GreatOak);
  const impostor = bakeTreeImpostor(
    webGPURenderer,
    branchGeometry,
    leafGeometry,
    getWindrisePartColor(surfaces.Oak, OAK_BARK_PART),
    getWindrisePartColor(surfaces.Oak, OAK_LEAF_PART),
  );
  oakImpostor = impostor;
  own(impostor.albedoTarget);
  own(impostor.normalTarget);
  const { bottom, height, width } = impostor;
  const cardGeometry = own(new PlaneGeometry(width, height).translate(0, bottom + height / 2, 0));
  addPlantBatch(
    cardGeometry,
    scatteredPlants.filter((prefab) => checkIsTreePrefab(prefab)),
    new Vector3(1, 1, 1),
    { bottom, halfWidth: width / 2, height },
    (instanceMatrix) =>
      createImpostorMaterial({ fade: uniform(1), impostor, instanceMatrix, lightUniforms, rampTexture }),
  );
};
// Each kind's places are written again when the ground is given anew, as a region's laid ground arrives or leaves, and
// Not each frame, since the places stand still until the ground under them changes
useWriteOnChange([() => getGroundHeight], () => {
  for (const { attribute, factor, prefabs } of batches)
    writeInstanceMatrices(attribute, placeMatrices(prefabs, factor, getGroundHeight));
});
// All batches share the camera transform. The cull reuses its survivors until its inputs move.
const clipFromWorld = new Matrix4();
useSceneFrame(({ camera: activeCamera }) => {
  if (!oakImpostor) bakeOakImpostor(renderer);
  if (!activeCamera) return;
  eye.value.copy(activeCamera.position).add(origin);
  clipFromWorld.multiplyMatrices(activeCamera.projectionMatrix, activeCamera.matrixWorldInverse);
  for (const { clipFromModel, culling, mesh } of batches) {
    clipFromModel.value.multiplyMatrices(clipFromWorld, mesh.matrixWorld);
    culling.cull(renderer);
  }
});
</script>

<template>
  <SceneObject :object="plantsGroup" />
</template>
