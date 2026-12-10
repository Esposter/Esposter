import WeatherScene from "#src/components/World/Weather/Index.vue";
import { ChillLevel } from "#src/models/snezhnaya/ChillLevel";
import { GRASS_CAPTURE_RESOLUTION, GRASS_CAPTURE_SIZE } from "#src/services/constants";
import { mountScene } from "#src/services/scene/mountScene.fixture";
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
import { h } from "vue";

describe("worldWeatherScene", () => {
  test("the weather's rain, splash and bolt attach their meshes to the canvas's scene and detach them when it unmounts", async () => {
    expect.hasAssertions();

    const { scene, screen } = await mountScene(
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
    );
    const meshes = scene.children.filter((child): child is Mesh => child instanceof Mesh);

    expect(meshes).toHaveLength(3);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
