<script setup lang="ts">
import type { ElementalSight } from "#src/models/sight/ElementalSight";
import type { SightTrailRibbon } from "#src/models/sight/SightTrailRibbon";
import type { GroundPoint } from "genshin-engine";
import type { Scene, Vector3 } from "three";

import { SIGHT_TRAIL_CAPACITY, SIGHT_TRAIL_POINT_CAPACITY } from "#src/services/elementalSight/constants";
import { writeSightTrails } from "#src/services/elementalSight/writeSightTrails";
import { useWorldGroundStore } from "#src/store/ground";
import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, MeshBasicMaterial } from "three";
import { SceneObject, SceneRoot, useSceneFrame, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The sight the screen turns on and off, whose trails are drawn only while it is on, none where no screen holds one
  elementalSight?: ElementalSight | undefined;
  // The ends the trails lead to on the ground, the courts of the Seelies still resting
  ends: GroundPoint[];
  // The world's ground at a point in its own coordinates, which each trail is sampled on
  getGroundHeight: (x: number, z: number) => number;
  // The scene the sight's mask is drawn from, which the trails are drawn in beside the sight's stand-ins
  sightScene: Scene;
  // The character's position, which every trail starts from, none where no character is drawn
  target?: undefined | Vector3;
}

const { elementalSight, ends, getGroundHeight, target } = defineProps<Props>();
const { own } = useSceneOwned();
const worldGroundStore = useWorldGroundStore();
const { getCurrentGroundHeight } = worldGroundStore;
const vertexCount = SIGHT_TRAIL_CAPACITY * SIGHT_TRAIL_POINT_CAPACITY * 2;
const ribbon: SightTrailRibbon = {
  colors: new Float32Array(vertexCount * 3),
  indices: new Uint32Array(SIGHT_TRAIL_CAPACITY * (SIGHT_TRAIL_POINT_CAPACITY - 1) * 6),
  positions: new Float32Array(vertexCount * 3),
};
const positionAttribute = new BufferAttribute(ribbon.positions, 3);
const colorAttribute = new BufferAttribute(ribbon.colors, 3);
const indexAttribute = new BufferAttribute(ribbon.indices, 1);
const geometry = own(new BufferGeometry());
geometry.setAttribute("position", positionAttribute);
geometry.setAttribute("color", colorAttribute);
geometry.setIndex(indexAttribute);
const material = own(new MeshBasicMaterial({ side: DoubleSide, vertexColors: true }));
// The trails are drawn in the sight's scene alone, where the mute leaves them bright. Their points move each frame, so
// The mesh is never culled by the bounds its first frame gave it
const mesh = new Mesh(geometry, material);
mesh.frustumCulled = false;
// The trails are written only when what they are worked out from has moved: the sight's state, the character's ground
// Position, the ends and the ground, since a still character and sight leave the ribbon as it was
let drawnIsOn: boolean | undefined;
let drawnTargetX: number | undefined;
let drawnTargetZ: number | undefined;
let drawnEnds: GroundPoint[] | undefined;
let drawnGroundHeight: ((x: number, z: number) => number) | undefined;
useSceneFrame(() => {
  const isOn = elementalSight?.isOn ?? false;
  const isDrawnStale =
    isOn !== drawnIsOn ||
    target?.x !== drawnTargetX ||
    target?.z !== drawnTargetZ ||
    ends !== drawnEnds ||
    getCurrentGroundHeight() !== drawnGroundHeight;
  if (!isDrawnStale) return;
  drawnIsOn = isOn;
  drawnTargetX = target?.x;
  drawnTargetZ = target?.z;
  drawnEnds = ends;
  drawnGroundHeight = getCurrentGroundHeight();
  const indexCount = writeSightTrails(ribbon, elementalSight, target, ends, getGroundHeight);
  // No trail while the sight is off, and an empty range still makes the draw call, so the mesh is hidden instead
  mesh.visible = indexCount > 0;
  if (indexCount === 0) return;
  geometry.setDrawRange(0, indexCount);
  positionAttribute.needsUpdate = true;
  colorAttribute.needsUpdate = true;
  indexAttribute.needsUpdate = true;
});
</script>

<template>
  <SceneRoot :object="sightScene">
    <SceneObject :object="mesh" />
  </SceneRoot>
</template>
