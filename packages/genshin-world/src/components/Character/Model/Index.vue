<script setup lang="ts">
import type { CharacterMeshOptions } from "#src/models/character/CharacterMeshOptions";

import { useCharacterMesh } from "#src/composables/useCharacterMesh";
import { SceneObject } from "vue-threejs-headless";

// The options the model is read with, the same as the field's model's in `World/Character/Model`, which a TresJS canvas holds
interface Props extends CharacterMeshOptions {}

const { characterId, characterPackReader, lightUniforms, rampTexture } = defineProps<Props>();
const emit = defineEmits<{ error: [characterId: number] }>();
const mesh = useCharacterMesh({ characterId, characterPackReader, lightUniforms, rampTexture }, (failedCharacterId) =>
  emit("error", failedCharacterId),
);
// An MMD model faces +z, turned half round to face -z as a yaw of none does, so it faces where whatever holds it does
const modelRotation: [number, number, number] = [0, Math.PI, 0];
</script>

<template>
  <SceneObject v-if="mesh" :object="mesh" :rotation="modelRotation" />
</template>
