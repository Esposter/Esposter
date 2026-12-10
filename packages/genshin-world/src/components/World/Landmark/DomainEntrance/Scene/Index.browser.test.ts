import type { DomainEntranceLandmark } from "#src/services/world/DomainEntranceLandmark";
import type { Scene } from "three";

import DomainEntranceScene from "#src/components/World/Landmark/DomainEntrance/Scene/Index.vue";
import { DomainKind } from "#src/models/domains/DomainKind";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { createLightUniforms, createToonMaterial } from "genshin-engine";
import { GameTextKey } from "genshin-text";
import { DataTexture, Group } from "three";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("worldLandmarkDomainEntranceScene", () => {
  test("the entrance's pillar attaches to the canvas's scene with its mesh inside, and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so the entrance's attach can be counted
    const probe = defineComponent({
      setup() {
        resolve(useSceneContext().scene);
        return () => null;
      },
    });
    const landmark: DomainEntranceLandmark = {
      areaId: "area",
      arrival: { heightOffset: 0, position: { x: 0, z: 0 }, rotation: 0 },
      domainKind: DomainKind.Trounce,
      entryId: 1,
      heightOffset: 0,
      id: "domain-entrance",
      kind: LandmarkKind.DomainEntrance,
      position: { x: 0, z: 0 },
      rotation: 0,
      titleTextKey: GameTextKey.Traveler,
    };
    const screen = await render(
      defineComponent({
        setup: () => () =>
          h(SceneCanvas, { createRenderer: createSceneRenderer }, () => [
            h(DomainEntranceScene, {
              getGroundHeight: () => 0,
              landmark,
              partMaterial: createToonMaterial({
                color: "#ffffff",
                lightUniforms: createLightUniforms(),
                rampTexture: new DataTexture(),
              }),
            }),
            h(probe),
          ]),
      }),
    );
    const scene = await promise;
    const groups = scene.children.filter((child): child is Group => child instanceof Group);

    expect(scene.children).toHaveLength(1);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.children).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
