<script setup lang="ts">
import type { BufferGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial } from "three/webgpu";

import gemGltfUrl from "#src/assets/visual/textures/gem.gltf";
import roughnessUrl from "#src/assets/visual/textures/roughness.jpeg";
import { getResultAsync } from "@esposter/shared";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { TextureLoader } from "three/webgpu";
import {
  SceneAmbientLight,
  SceneDirectionalLight,
  SceneObject,
  useSceneFrame,
  useSceneOwned,
} from "vue-threejs-headless";

const firstLightPosition: [number, number, number] = [1, 1, 1];
const secondLightPosition: [number, number, number] = [-1, -1, -1];
const { own } = useSceneOwned();
// The gem is the scene's first child, a mesh whose material the asset was authored with. The glTF loader types the
// Scene as a plain Object3D tree, so the compiler cannot see the mesh or the material it carries
const gem = shallowRef<Mesh<BufferGeometry, MeshBasicMaterial & MeshStandardMaterial>>();
const gltfLoader = new GLTFLoader();
const textureLoader = new TextureLoader();

getResultAsync(() => Promise.all([gltfLoader.loadAsync(gemGltfUrl), textureLoader.loadAsync(roughnessUrl)])).match(
  ([gltf, roughnessMap]) => {
    const mesh = gltf.scene.children[0] as Mesh<BufferGeometry, MeshBasicMaterial & MeshStandardMaterial>;
    mesh.material.roughnessMap = roughnessMap;
    mesh.material.displacementScale = 0.15;
    mesh.material.emissiveIntensity = 0;
    mesh.material.refractionRatio = 1;
    own({
      dispose: () => {
        mesh.geometry.dispose();
        mesh.material.dispose();
        roughnessMap.dispose();
      },
    });
    gem.value = mesh;
  },
  console.error,
);
useSceneFrame(({ elapsed }) => {
  if (gem.value) gem.value.rotation.y = 1.1 * elapsed;
});
</script>

<template>
  <SceneAmbientLight :intensity="4" />
  <SceneDirectionalLight :intensity="6" :position="firstLightPosition" />
  <SceneDirectionalLight :intensity="6" :position="secondLightPosition" />
  <SceneObject v-if="gem" :object="gem" />
</template>
