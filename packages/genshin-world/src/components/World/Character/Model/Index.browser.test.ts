import type { CharacterPackReader } from "#src/models/character/CharacterPackReader";
import type { ToonNodeMaterial } from "genshin-engine";

import CharacterModel from "#src/components/World/Character/Model/Index.vue";
import { readCharacterMesh } from "#src/services/character/readCharacterMesh";
import { startTestWorldSession } from "#src/store/session.fixture";
import { getResultAsync } from "@esposter/shared";
import { TresCanvas } from "@tresjs/core";
import { createLightUniforms } from "genshin-engine";
import {
  Bone,
  BufferGeometry,
  DataTexture,
  Float32BufferAttribute,
  Object3D,
  Skeleton,
  SkinnedMesh,
  Uint16BufferAttribute,
} from "three";
import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h, nextTick } from "vue";

vi.mock(import("#src/services/character/readCharacterMesh"));

describe("worldCharacterModel", () => {
  test("the field's model is held by the TresJS canvas and draws in the object it stands in", async () => {
    expect.hasAssertions();

    startTestWorldSession();
    const CHARACTER_ID = 10000103;
    const characterPackReader: CharacterPackReader = {
      characterId: CHARACTER_ID,
      key: "xilonen",
      readFile: () => Promise.resolve(undefined),
    };
    const parent = new Object3D();
    // One vertex skinned to one bone, since the render loop culls the skin against its bounds, which read every skin attribute
    const geometry = new BufferGeometry()
      .setAttribute("position", new Float32BufferAttribute([0, 0, 0], 3))
      .setAttribute("skinIndex", new Uint16BufferAttribute([0, 0, 0, 0], 4))
      .setAttribute("skinWeight", new Float32BufferAttribute([1, 0, 0, 0], 4));
    const model = new SkinnedMesh<BufferGeometry, ToonNodeMaterial[]>(geometry, []);
    model.bind(new Skeleton([new Bone()]));
    const read = getResultAsync(() => Promise.resolve(model));
    vi.mocked(readCharacterMesh).mockReturnValue(read);

    await render(
      defineComponent({
        setup: () => () =>
          h(
            TresCanvas,
            { windowSize: true },
            {
              default: () => [
                h("primitive", { object: parent }, [
                  h(CharacterModel, {
                    characterId: CHARACTER_ID,
                    characterPackReader,
                    lightUniforms: createLightUniforms(),
                    rampTexture: new DataTexture(),
                  }),
                ]),
              ],
            },
          ),
      }),
    );
    await read;
    await nextTick();

    expect(parent.children).toStrictEqual([model]);
  });
});
