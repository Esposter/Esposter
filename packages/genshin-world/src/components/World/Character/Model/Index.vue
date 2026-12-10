<script setup lang="ts">
import type { CharacterMeshOptions } from "#src/models/character/CharacterMeshOptions";

import { useCharacterMesh } from "#src/composables/useCharacterMesh";

// The field's model under the TresJS canvas, held as a primitive: a canvas of TresJS gives a piece no scene parent to attach
// Its object to, which Character/Model's scene object needs. The scene canvas draws the same model through Character/Model
interface Props extends CharacterMeshOptions {}

const { characterId, characterPackReader, lightUniforms, rampTexture } = defineProps<Props>();
const emit = defineEmits<{ error: [characterId: number] }>();
const mesh = useCharacterMesh({ characterId, characterPackReader, lightUniforms, rampTexture }, (failedCharacterId) =>
  emit("error", failedCharacterId),
);
</script>

<template>
  <!-- An MMD model faces +z, turned half round to face -z as a yaw of none does, so it faces where whatever holds it does -->
  <primitive v-if="mesh" :object="mesh" :rotation-y="Math.PI" />
</template>
