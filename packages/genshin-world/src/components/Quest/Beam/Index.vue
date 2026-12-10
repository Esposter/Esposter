<script setup lang="ts">
import type { GroundPoint } from "genshin-engine";
import type { Vector3 } from "three";

import {
  QUEST_BEAM_BOTTOM,
  QUEST_BEAM_COLOR,
  QUEST_BEAM_MIN_DISTANCE,
  QUEST_BEAM_RADIUS,
  QUEST_BEAM_TOP,
} from "#src/services/quest/constants";
import { AdditiveBlending, CylinderGeometry, Mesh, MeshBasicMaterial } from "three";
import { useSceneFrame, useSceneObject, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The world coordinate the scene's origin stands on, which the camera's distance from the objective is read through
  origin: Vector3;
  // Where the navigated objective stands
  position: GroundPoint;
}

const { origin, position } = defineProps<Props>();
const { own } = useSceneOwned();
const beamGeometry = own(
  new CylinderGeometry(QUEST_BEAM_RADIUS, QUEST_BEAM_RADIUS, QUEST_BEAM_TOP - QUEST_BEAM_BOTTOM, 16, 1, true).translate(
    0,
    (QUEST_BEAM_TOP + QUEST_BEAM_BOTTOM) / 2,
    0,
  ),
);
const beamMaterial = own(
  new MeshBasicMaterial({ blending: AdditiveBlending, color: QUEST_BEAM_COLOR, depthWrite: false, transparent: true }),
);
// Hidden until the first frame reads the distance, as the beam was before the game raises it
const beam = new Mesh(beamGeometry, beamMaterial);
beam.visible = false;
// The beam's place follows the objective's, and its visibility is written to the mesh each frame, not to a ref
useSceneObject(beam, () => ({ position: [position.x, 0, position.z] }));
// The game raises its beam only once the objective is far enough off to need finding
useSceneFrame(({ camera }) => {
  if (!camera) return;
  const distance = Math.hypot(camera.position.x + origin.x - position.x, camera.position.z + origin.z - position.z);
  beam.visible = distance >= QUEST_BEAM_MIN_DISTANCE;
});
</script>

<template></template>
