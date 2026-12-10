import type { Scene } from "three";

import WeatherScene from "#src/components/World/Weather/Scene/Index.vue";
import { ChillLevel } from "#src/models/snezhnaya/ChillLevel";
import { GRASS_CAPTURE_RESOLUTION, GRASS_CAPTURE_SIZE } from "#src/services/constants";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import {
  createFogUniforms,
  createGroundCapture,
  createLightUniforms,
  createSkyUniforms,
  createWaterUniforms,
  createWindUniforms,
  WeatherKind,
} from "genshin-engine";
import { HemisphereLight, Mesh, Vector3 } from "three";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("worldWeatherScene", () => {
  test("the weather's rain, splash and bolt attach their meshes to the canvas's scene and detach them when it unmounts", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so each mesh's attach can be counted
    const probe = defineComponent({
      setup() {
        resolve(useSceneContext().scene);
        return () => null;
      },
    });
    const screen = await render(
      defineComponent({
        setup: () => () =>
          h(SceneCanvas, { createRenderer: createSceneRenderer }, () => [
            h(WeatherScene, {
              baseCloudCoverage: 0,
              baseFogDensity: 0,
              chillLevel: ChillLevel.Cold,
              fogUniforms: createFogUniforms(),
              getGroundHeight: () => 0,
              groundCapture: createGroundCapture(GRASS_CAPTURE_SIZE, GRASS_CAPTURE_RESOLUTION),
              hemisphere: new HemisphereLight(),
              lightUniforms: createLightUniforms(),
              origin: new Vector3(),
              skyUniforms: createSkyUniforms(),
              waterUniforms: createWaterUniforms(),
              weather: WeatherKind.Clear,
              windUniforms: createWindUniforms(),
            }),
            h(probe),
          ]),
      }),
    );
    const scene = await promise;
    const meshes = scene.children.filter((child): child is Mesh => child instanceof Mesh);

    expect(meshes).toHaveLength(3);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
