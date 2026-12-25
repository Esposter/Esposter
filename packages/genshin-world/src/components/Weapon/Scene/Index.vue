<script setup lang="ts">
import type { WeaponShape } from "#src/models/weapon/WeaponShape";

import WeaponModelPiece from "#src/components/Weapon/Model/Index.vue";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import {
  WEAPON_MODEL_CAMERA_DISTANCE,
  WEAPON_MODEL_CAMERA_FOV,
  WEAPON_MODEL_VIEW_HEIGHT,
} from "#src/services/weapon/constants";
import { computed, ref } from "vue";
import {
  SceneAmbientLight,
  SceneCanvas,
  SceneDirectionalLight,
  SceneGroup,
  ScenePerspectiveCamera,
  SceneRenderMode,
} from "vue-threejs-headless";

interface Props {
  // The share of the frame's height the weapon's longest side spans
  lengthShare: number;
  // How far under the frame's middle the floor the weapon is mirrored in lies, a share of its height. Without it the
  // Weapon hangs over nothing
  mirrorDropShare?: number;
  weaponShape: WeaponShape;
}

const { mirrorDropShare } = defineProps<Props>();
const emit = defineEmits<{ ready: [] }>();
// The weapon hangs still, so its canvas stops drawing once it holds it
const isDrawn = ref(false);
const cameraLookAt: [number, number, number] = [0, 0, 0];
const cameraPosition: [number, number, number] = [0, 0, WEAPON_MODEL_CAMERA_DISTANCE];
const lightPosition: [number, number, number] = [-2, 4, 5];
// The mirrored weapon's group stands on the floor and is flipped there, and the weapon in it is lifted back to where it
// Hangs over that floor
const floorHeight = computed(() => -WEAPON_MODEL_VIEW_HEIGHT * (mirrorDropShare ?? 0));
</script>

<template>
  <!-- The weapon the game hangs behind its screens, tip down and leaning left, over whatever stands behind and in the
    box its screen gives it, with its mirror image under it where that screen has a floor -->
  <div class="weapon-scene">
    <SceneCanvas
      :clear-alpha="0"
      :create-renderer="createSceneRenderer"
      :render-mode="isDrawn ? SceneRenderMode.Manual : SceneRenderMode.Always"
    >
      <ScenePerspectiveCamera :fov="WEAPON_MODEL_CAMERA_FOV" :look-at="cameraLookAt" :position="cameraPosition" />
      <SceneAmbientLight :intensity="1" />
      <SceneDirectionalLight :intensity="1.7" :position="lightPosition" />
      <SceneGroup v-if="mirrorDropShare" :position="[0, floorHeight, 0]" :scale="[1, -1, 1]">
        <SceneGroup :position="[0, -floorHeight, 0]">
          <WeaponModelPiece :length-share :weapon-shape />
        </SceneGroup>
      </SceneGroup>
      <WeaponModelPiece
        :length-share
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
.weapon-scene {
  position: absolute;
  pointer-events: none;
}

.weapon-scene :deep(canvas) {
  width: 100%;
  height: 100%;
}
</style>
