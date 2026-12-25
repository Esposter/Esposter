<script setup lang="ts">
import type { WeaponShape } from "#src/models/weapon/WeaponShape";

import WeaponModelPiece from "#src/components/Weapon/Model/Index.vue";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { WEAPON_MODEL_CAMERA_DISTANCE, WEAPON_MODEL_CAMERA_FOV } from "#src/services/weapon/constants";
import { ref } from "vue";
import {
  SceneAmbientLight,
  SceneCanvas,
  SceneDirectionalLight,
  ScenePerspectiveCamera,
  SceneRenderMode,
} from "vue-threejs-headless";

interface Props {
  weaponShape: WeaponShape;
}

defineProps<Props>();
const emit = defineEmits<{ ready: [] }>();
// The weapon hangs still, so its canvas stops drawing once it holds it
const isDrawn = ref(false);
const cameraLookAt: [number, number, number] = [0, 0, 0];
const cameraPosition: [number, number, number] = [0, 0, WEAPON_MODEL_CAMERA_DISTANCE];
const lightPosition: [number, number, number] = [-2, 4, 5];
</script>

<template>
  <!-- The weapon the game hangs behind its weapon screen, tip down and leaning left, over whatever stands behind -->
  <div class="weapon-scene">
    <SceneCanvas
      :clear-alpha="0"
      :create-renderer="createSceneRenderer"
      :render-mode="isDrawn ? SceneRenderMode.Manual : SceneRenderMode.Always"
    >
      <ScenePerspectiveCamera :fov="WEAPON_MODEL_CAMERA_FOV" :look-at="cameraLookAt" :position="cameraPosition" />
      <SceneAmbientLight :intensity="1" />
      <SceneDirectionalLight :intensity="1.7" :position="lightPosition" />
      <WeaponModelPiece
        :weapon-shape
        @drawn="() => {
          isDrawn = true;
          emit('ready');
        }"
      />
    </SceneCanvas>
  </div>
</template>

<style scoped>
/* The still's own 864 pixel high frame, twice as wide as the weapon's middle stands from its left side, so the weapon is
   drawn at the canvas's middle */
.weapon-scene {
  --reference-pixel: calc(var(--unit) * 1.25);
  position: absolute;
  top: 0;
  left: 0;
  width: calc(var(--reference-pixel) * 1240);
  height: calc(var(--reference-pixel) * 864);
  pointer-events: none;
}

.weapon-scene :deep(canvas) {
  width: 100%;
  height: 100%;
}
</style>
