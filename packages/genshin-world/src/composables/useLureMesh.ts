import type { GroundPoint } from "genshin-engine";
import type { BufferGeometry, Material } from "three";
import type { MaybeRefOrGetter } from "vue";

import { watchImmediate } from "@vueuse/core";
import { Mesh } from "three";
import { toValue } from "vue";

// A mesh standing on the water at the lure, following the lure as it moves and the ground under it. The geometry and the
// Material are the caller's to own, so this mesh draws them and never disposes them
export const useLureMesh = (
  geometry: BufferGeometry,
  material: Material,
  lure: MaybeRefOrGetter<GroundPoint>,
  getGroundHeight: (x: number, z: number) => number,
): Mesh<BufferGeometry, Material> => {
  const mesh = new Mesh(geometry, material);
  watchImmediate(
    [() => toValue(lure).x, () => toValue(lure).z, () => getGroundHeight(toValue(lure).x, toValue(lure).z)],
    ([x, z, height]) => {
      mesh.position.set(x, height, z);
    },
  );
  return mesh;
};
