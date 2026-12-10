<script setup lang="ts">
import type { CharacterPackReader } from "#src/models/character/CharacterPackReader";
import type { LightUniforms, ToonNodeMaterial } from "genshin-engine";
import type { BufferGeometry, DataTexture, SkinnedMesh } from "three";

import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { disposeCharacterMesh } from "#src/services/character/disposeCharacterMesh";
import { readCharacterMesh } from "#src/services/character/readCharacterMesh";
import { useWorldSessionStore } from "#src/store/session";
import { storeToRefs } from "pinia";
import { shallowRef } from "vue";
import { SceneObject, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The character whose model this is, which sets the metres its PMX unit stands for
  characterId: number;
  // Where the character's pack is read from, the cache the opening downloaded it into
  characterPackReader: CharacterPackReader;
  lightUniforms: LightUniforms;
  rampTexture: DataTexture;
}

const { characterId, characterPackReader, lightUniforms, rampTexture } = defineProps<Props>();
const emit = defineEmits<{ error: [characterId: number] }>();
const worldSessionStore = useWorldSessionStore();
const { gameDataBaseUrl } = storeToRefs(worldSessionStore);
const { own } = useSceneOwned();
const mesh = shallowRef<SkinnedMesh<BufferGeometry, ToonNodeMaterial[]>>();
// An MMD model faces +z, turned half round to face -z as a yaw of none does, so it faces where whatever holds it does
const modelRotation: [number, number, number] = [0, Math.PI, 0];
// The character's model from its pack, drawn once it has all arrived. A failure is logged and emitted with its
// Character, so the field draws another model in its place. A model arriving after its character has gone is disposed
// At once by the scope's own disposal, so nothing holds it
readCharacterMesh(characterPackReader, {
  characterId,
  gameDataBaseUrl: gameDataBaseUrl.value,
  lightUniforms,
  rampTexture,
}).match(
  (characterMesh) => {
    characterMesh.castShadow = true;
    characterMesh.receiveShadow = true;
    mesh.value = characterMesh;
    own({ dispose: () => disposeCharacterMesh(characterMesh) });
  },
  (error) => {
    // Logged here rather than by the parent, since an emit is dropped once this model has unmounted
    if (characterId === TRAVELER_CHARACTER_ID) console.error(error);
    else console.error(`Character ${characterId}'s model failed to read`, error);
    emit("error", characterId);
  },
);
</script>

<template>
  <SceneObject v-if="mesh" :object="mesh" :rotation="modelRotation" />
</template>
