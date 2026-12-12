import type { CharacterPackReader } from "#src/models/character/CharacterPackReader";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import CharacterModel from "#src/components/Character/Model/Index.vue";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { readCharacterMesh } from "#src/services/character/readCharacterMesh";
import { readCharacterPackReaders } from "#src/services/character/readCharacterPackReaders";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { createLightUniforms } from "genshin-engine";
import { DataTexture, Object3D } from "three";
import { assert, describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h, nextTick } from "vue";
import { SceneCanvas, ScenePerspectiveCamera, SceneRoot } from "vue-threejs-headless";

// The mesh read is spied on, not replaced, so the test awaits the read the model itself starts from its real pack
vi.mock(import("#src/services/character/readCharacterMesh"), { spy: true });

describe("characterModel", () => {
  test("a party pack's model is drawn in the object its character stands in", async () => {
    expect.hasAssertions();

    startTestWorldSession({ gameDataBaseUrl: GAME_DATA_LOCAL_BASE_URL });
    // The Traveler is the party's member the index holds a pack of, so the field draws that pack
    // The world screen reads every pack the same way
    const characterPackReaderMap = await readCharacterPackReaders(GAME_DATA_LOCAL_BASE_URL);
    const characterPackReader: CharacterPackReader | undefined = characterPackReaderMap.get(TRAVELER_CHARACTER_ID);
    assert.exists(characterPackReader);
    const parent = new Object3D();
    // The canvas draws its pieces once it has its size, so the model is read from the frame it is ready on
    const { promise: isReady, resolve: resolveReady } = Promise.withResolvers<void>();

    await render(
      defineComponent({
        setup: () => () =>
          h(
            SceneCanvas,
            {
              createRenderer: createSceneRenderer,
              hasShadows: true,
              onReady: resolveReady,
              style: { height: "100%", width: "100%" },
            },
            () => [
              h(ScenePerspectiveCamera, { far: 2000, fov: 45, position: [0, 2, 0] }),
              h(SceneRoot, { object: parent }, () => [
                h(CharacterModel, {
                  characterId: TRAVELER_CHARACTER_ID,
                  characterPackReader,
                  lightUniforms: createLightUniforms(),
                  rampTexture: new DataTexture(),
                }),
              ]),
            ],
          ),
      }),
    );
    await isReady;
    await nextTick();
    const [characterMeshRead] = vi.mocked(readCharacterMesh).mock.results;
    assert.exists(characterMeshRead);
    const characterMeshResult: Awaited<ReturnType<typeof readCharacterMesh>> = await characterMeshRead.value;
    await nextTick();

    const characterMesh = characterMeshResult.match(
      (mesh) => mesh,
      (error) => {
        throw error;
      },
    );

    expect(parent.children).toStrictEqual([characterMesh]);
  });
});
