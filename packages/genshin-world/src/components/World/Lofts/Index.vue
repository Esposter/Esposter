<script setup lang="ts">
import type { SceneExport } from "#src/models/scene/SceneExport";
import type { RegionId } from "#src/models/shared/RegionId";
import type { ArrivalQueue } from "#src/models/world/ArrivalQueue";
import type { PartLight } from "#src/models/world/PartLight";
import type { PlacedLofts } from "#src/models/world/PlacedLofts";
import type { LandmarkCollider, PlacedGeometry, PlacedMeshFiller, ToonNodeMaterial } from "genshin-engine";
import type { BatchedMesh } from "three";
import type { ShallowReactive } from "vue";

import { LOAD_STEP_MEASURE_PREFIX } from "#src/services/loading/constants";
import { disposeOnceUndrawn } from "#src/services/scene/disposeOnceUndrawn";
import { createPartMeshFillers } from "#src/services/world/createPartMeshFillers";
import { createPartStandInMeshes } from "#src/services/world/createPartStandInMeshes";
import { toPlacedGeometries } from "#src/services/world/toPlacedGeometries";
import { watchImmediate } from "@vueuse/core";
import { fillPlacedMesh } from "genshin-engine";
import { onUnmounted, shallowReactive, shallowRef } from "vue";
import { SceneObject, useSceneFrameDrawn, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The meshes of a region's lofts are filled through it, so a city comes in without holding a frame up
  arrivalQueue: ArrivalQueue;
  // Whether the world is shown. Until it is, a part of each light of no size is drawn, whose drawing builds the program
  // Every part of that light is drawn by
  isWorldReady: boolean;
  // What the body and the camera collide with, given every loft of the regions in reach
  landmarkCollider: LandmarkCollider;
  // The material the parts of each light are drawn in, which everything a region places shares
  partMaterials: Readonly<Record<PartLight, ToonNodeMaterial>>;
  // The lofts of what the game places in each region in reach
  regionLoftsMap: ReadonlyMap<RegionId, readonly PlacedLofts[]>;
  // The game's own exports the world draws in place of ours, by component: a region whose export stands here draws its
  // Parts itself, so ours are not drawn, and the body and the camera still collide with them
  sceneExportMap: ReadonlyMap<string, SceneExport>;
}

interface RegionLofts {
  // The meshes the scene draws, each added once it is whole
  drawnMeshes: ShallowReactive<BatchedMesh[]>;
  fillers: PlacedMeshFiller[];
  placedGeometries: PlacedGeometry[];
  regionId: RegionId;
}

const { arrivalQueue, landmarkCollider, partMaterials, regionLoftsMap } = defineProps<Props>();
const emit = defineEmits<{ draw: [] }>();
const { own } = useSceneOwned();
const standInMeshes = createPartStandInMeshes(partMaterials);
for (const standInMesh of standInMeshes) own(standInMesh);
// The meshes still to be filled
const openFillers = new Set<PlacedMeshFiller>();
let fillStart = 0;
const measureFill = () => {
  performance.measure(`${LOAD_STEP_MEASURE_PREFIX}lofts`, { start: fillStart });
};
const setCulled = (mesh: BatchedMesh, isCulled: boolean) => {
  mesh.frustumCulled = isCulled;
  mesh.perObjectFrustumCulled = isCulled;
};
// The meshes to be drawn for the first time, each unculled until that draw
const unsentMeshes = new Set<BatchedMesh>();
// Fills a mesh of a part over the frames it takes, one mesh drawn a frame at most, since the GPU is sent a mesh whole
// On the frame that first draws it. That frame draws all of it, in view or not, or every mesh behind the camera would
// Be sent at once as it turned
const queueFiller = (filler: PlacedMeshFiller, drawnMeshes: BatchedMesh[]) => {
  arrivalQueue.add((deadline) => {
    // Its region left reach before it was filled
    if (!openFillers.has(filler)) return false;
    if (fillPlacedMesh(filler, deadline)) return true;
    openFillers.delete(filler);
    setCulled(filler.mesh, false);
    unsentMeshes.add(filler.mesh);
    drawnMeshes.push(filler.mesh);
    emit("draw");
    if (openFillers.size === 0) measureFill();
    return false;
  });
};
// Each region's lofts, kept by what its worker handed over while it is in reach, so a region already in reach is not
// Built again as another arrives
const placedRegionLoftsMap = new Map<readonly PlacedLofts[], RegionLofts>();
// The shapes of a region's lofts still to be made into its meshes
const arrivingGeometriesMap = new Map<readonly PlacedLofts[], ReturnType<typeof toPlacedGeometries>>();
// Makes the shapes of one region's lofts that have none yet, and returns whether there was one
const buildNextGeometries = (): boolean => {
  const placedLofts = [...regionLoftsMap.values()].find(
    (regionLofts) => !placedRegionLoftsMap.has(regionLofts) && !arrivingGeometriesMap.has(regionLofts),
  );
  if (placedLofts) arrivingGeometriesMap.set(placedLofts, toPlacedGeometries(placedLofts));
  return Boolean(placedLofts);
};
const createRegionLofts = (regionId: RegionId, placedLofts: readonly PlacedLofts[]): RegionLofts => {
  const placedGeometries = arrivingGeometriesMap.get(placedLofts) ?? toPlacedGeometries(placedLofts);
  return {
    drawnMeshes: shallowReactive([]),
    fillers: createPartMeshFillers(placedGeometries, partMaterials),
    placedGeometries: Object.values(placedGeometries).flat(),
    regionId,
  };
};
const syncCollider = () => {
  landmarkCollider.syncPlacedGeometries(
    "lofts",
    [...placedRegionLoftsMap.values()].flatMap(({ placedGeometries }) => placedGeometries),
  );
};
// Lets go of a region's lofts gone out of reach, and gives back the meshes they were drawn in, to be freed
const releaseLofts = (placedLofts: readonly PlacedLofts[], { fillers }: RegionLofts): BatchedMesh[] => {
  placedRegionLoftsMap.delete(placedLofts);
  return fillers.map((filler) => {
    openFillers.delete(filler);
    unsentMeshes.delete(filler.mesh);
    return filler.mesh;
  });
};
const regionLoftsList = shallowRef<RegionLofts[]>([]);
// Lets go of each region's lofts that left reach and builds those that arrived. A region is collided with ahead of
// Being drawn, and a build is timed as the load step `lofts`, until every part of it is drawn
const syncRegionLofts = () => {
  const drawnLofts = new Set(regionLoftsMap.values());
  const releasedMeshes = [...placedRegionLoftsMap].flatMap(([placedLofts, regionLofts]) =>
    drawnLofts.has(placedLofts) ? [] : releaseLofts(placedLofts, regionLofts),
  );
  const arrivingRegionLofts: RegionLofts[] = [];
  for (const [regionId, placedLofts] of regionLoftsMap) {
    if (placedLofts.length === 0 || placedRegionLoftsMap.has(placedLofts)) continue;
    const regionLofts = createRegionLofts(regionId, placedLofts);
    placedRegionLoftsMap.set(placedLofts, regionLofts);
    arrivingRegionLofts.push(regionLofts);
  }
  arrivingGeometriesMap.clear();
  regionLoftsList.value = [...placedRegionLoftsMap.values()];
  disposeOnceUndrawn(releasedMeshes);
  arrivalQueue.add(() => {
    syncCollider();
    return false;
  });
  if (openFillers.size === 0) fillStart = performance.now();
  for (const { fillers } of arrivingRegionLofts) for (const filler of fillers) openFillers.add(filler);
  for (const { drawnMeshes, fillers } of arrivingRegionLofts)
    for (const filler of fillers) queueFiller(filler, drawnMeshes);
};
// Built in their turn and not as they arrive, since the frame they do is held up already by the page taking them in: a
// Region's shapes a frame, then the meshes of them all
watchImmediate(
  () => [...regionLoftsMap.values()],
  () => {
    arrivalQueue.add(() => buildNextGeometries());
    arrivalQueue.add(() => {
      syncRegionLofts();
      return false;
    });
  },
);
// A mesh joins the scene as Vue mounts its piece, after the draw of the frame that filled it, so it is culled again
// Only once a frame has drawn with it in the scene
useSceneFrameDrawn(() => {
  for (const mesh of unsentMeshes)
    if (mesh.parent) {
      setCulled(mesh, true);
      unsentMeshes.delete(mesh);
    }
});
onUnmounted(() => {
  disposeOnceUndrawn(
    [...placedRegionLoftsMap].flatMap(([placedLofts, regionLofts]) => releaseLofts(placedLofts, regionLofts)),
  );
  syncCollider();
});
</script>

<template>
  <SceneObject v-for="mesh of standInMeshes" :key="mesh.uuid" :is-visible="!isWorldReady" :object="mesh" />
  <template v-for="{ drawnMeshes, regionId } of regionLoftsList" :key="regionId">
    <SceneObject
      v-for="mesh of drawnMeshes"
      :key="mesh.uuid"
      :is-visible="!sceneExportMap.has(regionId)"
      :object="mesh"
    />
  </template>
</template>
