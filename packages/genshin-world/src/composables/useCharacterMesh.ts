import type { CharacterMeshOptions } from "#src/models/character/CharacterMeshOptions";
import type { ToonNodeMaterial } from "genshin-engine";
import type { BufferGeometry, SkinnedMesh } from "three";
import type { ShallowRef } from "vue";

import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { disposeCharacterMesh } from "#src/services/character/disposeCharacterMesh";
import { readCharacterMesh } from "#src/services/character/readCharacterMesh";
import { useWorldSessionStore } from "#src/store/session";
import { getSynchronizedFunction } from "@esposter/shared";
import { storeToRefs } from "pinia";
import { shallowRef } from "vue";
import { useSceneOwned } from "vue-threejs-headless";

// A character's model is read from its pack and drawn once it has all arrived, whichever tree draws it.
// A scene piece attaches it, and a TresJS canvas holds it as a primitive.
// A failure is logged and reported with its character, so the field draws another model in its place.
// A model arriving after its scope has ended is disposed at once by the scope's own disposal.
export const useCharacterMesh = (
  { characterId, characterPackReader, lightUniforms, rampTexture }: CharacterMeshOptions,
  onError: (characterId: number) => void,
): ShallowRef<SkinnedMesh<BufferGeometry, ToonNodeMaterial[]> | undefined> => {
  const worldSessionStore = useWorldSessionStore();
  const { gameDataBaseUrl } = storeToRefs(worldSessionStore);
  const { own } = useSceneOwned();
  const mesh = shallowRef<SkinnedMesh<BufferGeometry, ToonNodeMaterial[]>>();
  const loadCharacterMesh = getSynchronizedFunction(() =>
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
        own({
          dispose: () => {
            disposeCharacterMesh(characterMesh);
          },
        });
      },
      (error) => {
        // Logged here rather than by the parent, since an emit is dropped once this model has unmounted
        if (characterId === TRAVELER_CHARACTER_ID) console.error(error);
        else console.error(`Character ${characterId}'s model failed to read`, error);
        onError(characterId);
      },
    ),
  );
  loadCharacterMesh();
  return mesh;
};
