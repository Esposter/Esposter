<script setup lang="ts">
import type { Interactable } from "#src/models/interaction/Interactable";
import type { LightUniforms } from "genshin-engine";
import type { DataTexture, InstancedMesh, Scene } from "three";

import { createSightProxy } from "#src/services/elementalSight/createSightProxy";
import {
  CHEST_STAND_IN_CAPACITY,
  CHEST_STAND_IN_COLOR,
  CHEST_STAND_IN_SIZE,
  DROP_STAND_IN_COLOR,
  DROP_STAND_IN_RADIUS,
  INTERACTABLE_CAPACITY,
  RESIDENT_STAND_IN_COLOR,
} from "#src/services/interaction/constants";
import { getResidentShape } from "#src/services/resident/getResidentShape";
import { PROVISIONAL_LOCOMOTION } from "#src/services/world/locomotion/constants";
import { watchImmediate } from "@vueuse/core";
import { createInstancedMesh, createToonMaterial } from "genshin-engine";
import { InteractionKind } from "genshin-interface";
import { BoxGeometry, CapsuleGeometry, Matrix4, Quaternion, SphereGeometry, Vector3 } from "three";
import { SceneObject, SceneRoot, useSceneOwned } from "vue-threejs-headless";

interface Props {
  getGroundHeight: (x: number, z: number) => number;
  // The drops and the residents in the world, each a row of the prompts
  interactables: Interactable[];
  lightUniforms: LightUniforms;
  rampTexture: DataTexture;
  // The scene the sight's mask is drawn from, which the stand-ins of the drops and the residents are added to
  sightScene: Scene;
}

const { getGroundHeight, interactables, lightUniforms, rampTexture } = defineProps<Props>();
const { own } = useSceneOwned();
// A drop is a small sphere on the ground, a chest a box, and a resident a capsule scaled to its body type's shape
const dropGeometry = own(new SphereGeometry(DROP_STAND_IN_RADIUS));
const dropMaterial = own(createToonMaterial({ color: DROP_STAND_IN_COLOR, lightUniforms, rampTexture }));
const dropMesh = own(createInstancedMesh(dropGeometry, dropMaterial, INTERACTABLE_CAPACITY));
const chestGeometry = own(new BoxGeometry(CHEST_STAND_IN_SIZE, CHEST_STAND_IN_SIZE, CHEST_STAND_IN_SIZE));
const chestMaterial = own(createToonMaterial({ color: CHEST_STAND_IN_COLOR, lightUniforms, rampTexture }));
const chestMesh = own(createInstancedMesh(chestGeometry, chestMaterial, CHEST_STAND_IN_CAPACITY));
// Every resident is this one capsule scaled to its shape, so the body types share one instanced draw
const residentGeometry = own(
  new CapsuleGeometry(
    PROVISIONAL_LOCOMOTION.capsuleRadius,
    PROVISIONAL_LOCOMOTION.capsuleHeight - PROVISIONAL_LOCOMOTION.capsuleRadius * 2,
  ),
);
const residentMaterial = own(createToonMaterial({ color: RESIDENT_STAND_IN_COLOR, lightUniforms, rampTexture }));
const residentMesh = own(createInstancedMesh(residentGeometry, residentMaterial, INTERACTABLE_CAPACITY));
// The stand-ins are placed anywhere in the world, so the mesh's bounds, measured from its geometry alone, would cull
// Them
dropMesh.frustumCulled = false;
residentMesh.frustumCulled = false;
chestMesh.frustumCulled = false;
// The sight's stand-ins of both, drawn from the same points and lit white, since no element is on a drop or a resident
const dropSightProxy = own(createSightProxy(dropMesh));
own(dropSightProxy.material);
const chestSightProxy = own(createSightProxy(chestMesh));
own(chestSightProxy.material);
const residentSightProxy = own(createSightProxy(residentMesh));
own(residentSightProxy.material);
const matrix = new Matrix4();
const point = new Vector3();
const scale = new Vector3(1, 1, 1);
const residentScale = new Vector3();
const rotation = new Quaternion();
// Each stand-in stands on its row's ground point, lifted by the half of its own height
const writeStandIns = (mesh: InstancedMesh, sightProxy: InstancedMesh, rows: Interactable[], lift: number) => {
  mesh.count = rows.length;
  sightProxy.count = rows.length;
  for (const [index, { heightOffset = 0, position }] of rows.entries()) {
    point.set(position.x, getGroundHeight(position.x, position.z) + heightOffset + lift, position.z);
    mesh.setMatrixAt(index, matrix.compose(point, rotation, scale));
  }
  mesh.instanceMatrix.needsUpdate = true;
};
// Each resident stands on its ground point, lifted by the half of its shape's height and scaled from the capsule to it
const writeResidentStandIns = (rows: Interactable[]) => {
  residentMesh.count = rows.length;
  residentSightProxy.count = rows.length;
  for (const [index, { bodyType, heightOffset = 0, position }] of rows.entries()) {
    const shape = getResidentShape(bodyType);
    point.set(position.x, getGroundHeight(position.x, position.z) + heightOffset + shape.height / 2, position.z);
    const radiusScale = shape.radius / PROVISIONAL_LOCOMOTION.capsuleRadius;
    residentScale.set(radiusScale, shape.height / PROVISIONAL_LOCOMOTION.capsuleHeight, radiusScale);
    residentMesh.setMatrixAt(index, matrix.compose(point, rotation, residentScale));
  }
  residentMesh.instanceMatrix.needsUpdate = true;
};

watchImmediate([() => interactables, () => getGroundHeight], ([rows]) => {
  writeStandIns(
    dropMesh,
    dropSightProxy,
    rows.filter(({ kind }) => kind === InteractionKind.PickUp).slice(0, INTERACTABLE_CAPACITY),
    DROP_STAND_IN_RADIUS,
  );
  writeStandIns(
    chestMesh,
    chestSightProxy,
    rows.filter(({ kind }) => kind === InteractionKind.Open).slice(0, CHEST_STAND_IN_CAPACITY),
    CHEST_STAND_IN_SIZE / 2,
  );
  writeResidentStandIns(rows.filter(({ kind }) => kind === InteractionKind.Talk).slice(0, INTERACTABLE_CAPACITY));
});
</script>

<template>
  <SceneObject :object="dropMesh" />
  <SceneObject :object="chestMesh" />
  <SceneObject :object="residentMesh" />
  <!-- The stand-ins are drawn in the sight's scene, not the canvas's -->
  <SceneRoot :object="sightScene">
    <SceneObject :object="dropSightProxy" />
    <SceneObject :object="chestSightProxy" />
    <SceneObject :object="residentSightProxy" />
  </SceneRoot>
</template>
