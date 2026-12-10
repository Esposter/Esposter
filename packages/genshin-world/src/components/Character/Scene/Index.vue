<script setup lang="ts">
import type { CharacterPackReader } from "#src/models/character/CharacterPackReader";
import type { CharacterMenuTab } from "genshin-interface";

import CharacterModel from "#src/components/Character/Model/Index.vue";
import { Element } from "#src/models/shared/Element";
import { MODEL_CAMERA_DISTANCE, MODEL_CAMERA_FOV, MODEL_CAMERA_HEIGHT } from "#src/services/character/constants";
import { ElementNebulaMap } from "#src/services/character/ElementNebulaMap";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { RIM_STRENGTH, WINDRISE_RAMP_OPTIONS } from "#src/services/windrise/constants";
import { createLightUniforms, createRampTexture, GENSHIN_TONE_MAPPING } from "genshin-engine";
import { SceneCanvas, ScenePerspectiveCamera, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The reader of the chosen character's own pack, none for a character the index lists no pack for, which draws no
  // Model
  characterPackReader?: CharacterPackReader | undefined;
  // The element of the character the scene stands behind, Geo's when it has none
  element?: (typeof Element)[keyof typeof Element] | undefined;
  // The open tab, whose frame each Geo tint is sampled from
  tab: CharacterMenuTab;
}

const { element = Element.Geo } = defineProps<Props>();
// The world's ramp and rim, which the model is shaded by in the world, so the model reads the same on the screen
const { own } = useSceneOwned();
// The ramp is the scene's own, released with it each time the character screen closes
const rampTexture = own(createRampTexture(WINDRISE_RAMP_OPTIONS));
const lightUniforms = createLightUniforms();
lightUniforms.rimStrength.value = RIM_STRENGTH;
// The camera looks at the model's centre, which is held once so the prop keeps its identity across renders
const cameraLookAt: [number, number, number] = [0, MODEL_CAMERA_HEIGHT, 0];
const cameraPosition: [number, number, number] = [0, MODEL_CAMERA_HEIGHT, -MODEL_CAMERA_DISTANCE];
</script>

<template>
  <!-- The scene the game shows its character screen over, the element's nebula with the character standing in it. A
       character with no pack draws no model, so the nebula alone stands behind the screen's interface -->
  <div
    class="scene"
    :data-element="element"
    :data-tab="tab"
    :style="{ '--nebula-centre': ElementNebulaMap[element].centre, '--nebula-edge': ElementNebulaMap[element].edge }"
  >
    <SceneCanvas
      v-if="characterPackReader"
      class="character-canvas"
      :clear-alpha="1"
      :create-renderer="createSceneRenderer"
      :tone-mapping="GENSHIN_TONE_MAPPING"
    >
      <ScenePerspectiveCamera :fov="MODEL_CAMERA_FOV" :look-at="cameraLookAt" :position="cameraPosition" />
      <CharacterModel
        :key="characterPackReader.key"
        :character-id="characterPackReader.characterId"
        :character-pack-reader
        :light-uniforms
        :ramp-texture
      />
    </SceneCanvas>
  </div>
</template>

<style scoped>
/* Every element's nebula is its tint at the centre and at the edge, from ElementNebulaMap. Geo's tabs are sampled from
   their own reference frames as four stops over the frame's height, the median of six bands across the frame's full width,
   less the head band and the foot (y 124 to 1260 of the 3440 by 1440 frame), so they hold for Geo alone. Rock is Geo's
   spelling in the game's tables */
.scene {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at 50% 55%, var(--nebula-centre), var(--nebula-edge));
}

/* The canvas's wrapper takes its box from the scene, which the renderer sizes to. The package sets the wrapper's
   position inline, so only its size is the host's to give */
.character-canvas {
  height: 100%;
  width: 100%;
}

/* The model's canvas fills the nebula, so the nebula shows wherever the model is not drawn */
.scene :deep(canvas) {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.scene[data-element="Rock"][data-tab="Artifacts"] {
  background: linear-gradient(rgb(120 98 40) 0%, rgb(125 107 43) 33%, rgb(157 135 60) 67%, rgb(176 155 74) 100%);
}

.scene[data-element="Rock"][data-tab="Attributes"] {
  background: linear-gradient(rgb(116 86 38) 0%, rgb(128 102 47) 33%, rgb(174 152 75) 67%, rgb(153 130 63) 100%);
}

.scene[data-element="Rock"][data-tab="Constellation"] {
  background: linear-gradient(rgb(51 32 27) 0%, rgb(59 40 28) 33%, rgb(73 55 30) 67%, rgb(89 70 33) 100%);
}

.scene[data-element="Rock"][data-tab="Talents"] {
  background: linear-gradient(rgb(118 96 40) 0%, rgb(118 97 40) 33%, rgb(157 135 61) 67%, rgb(176 154 75) 100%);
}

.scene[data-element="Rock"][data-tab="Weapons"] {
  background: linear-gradient(rgb(126 103 42) 0%, rgb(126 97 43) 33%, rgb(168 145 68) 67%, rgb(168 145 69) 100%);
}
</style>
