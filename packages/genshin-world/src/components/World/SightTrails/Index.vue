<script setup lang="ts">
import type { ElementalSight } from "#src/models/sight/ElementalSight";
import type { SightTrailRibbon } from "#src/models/sight/SightTrailRibbon";
import type { GroundPoint } from "genshin-engine";
import type { Scene, Vector3 } from "three";

import { useOwnedResources } from "#src/composables/useOwnedResources";
import { SIGHT_TRAIL_CAPACITY, SIGHT_TRAIL_POINT_CAPACITY } from "#src/services/elementalSight/constants";
import { writeSightTrails } from "#src/services/elementalSight/writeSightTrails";
import { useLoop } from "@tresjs/core";
import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, MeshBasicMaterial } from "three";
import { onUnmounted } from "vue";

interface Props {
  // The sight the screen turns on and off, whose trails are drawn only while it is on, none where no screen holds one
  elementalSight?: ElementalSight | undefined;
  // The ends the trails lead to on the ground, the courts of the Seelies still resting
  ends: GroundPoint[];
  // The world's ground at a point in its own coordinates, which each trail is sampled on
  getGroundHeight: (x: number, z: number) => number;
  // The scene the sight's mask is drawn from, which the trails are added to beside the sight's stand-ins
  sightScene: Scene;
  // The character's position, which every trail starts from, none where no character is drawn
  target?: undefined | Vector3;
}

const { elementalSight, ends, getGroundHeight, sightScene, target } = defineProps<Props>();
const { onBeforeRender } = useLoop();
const { own } = useOwnedResources();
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
sightScene.add(mesh);
onBeforeRender(() => {
  const indexCount = writeSightTrails(ribbon, elementalSight, target, ends, getGroundHeight);
  // No trail while the sight is off, and an empty range still makes the draw call, so the mesh is hidden instead
  mesh.visible = indexCount > 0;
  if (indexCount === 0) return;
  geometry.setDrawRange(0, indexCount);
  positionAttribute.needsUpdate = true;
  colorAttribute.needsUpdate = true;
  indexAttribute.needsUpdate = true;
});

onUnmounted(() => {
  sightScene.remove(mesh);
});
</script>

<template></template>
