import PlaceStandInsScene from "#src/components/World/Windrise/PlaceStandIns/Index.vue";
import { OculusKind } from "#src/models/oculus/OculusKind";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createLightUniforms } from "genshin-engine";
import { DataTexture, Mesh } from "three";
import { describe, expect, test } from "vitest";
import { h } from "vue";

describe("worldWindrisePlaceStandInsScene", () => {
  test("the oculi and the mining outcrops are each stood in as one mesh on the canvas's scene", async () => {
    expect.hasAssertions();

    const { scene, screen } = await mountScene(
      h(PlaceStandInsScene, {
        getGroundHeight: () => 0,
        lightUniforms: createLightUniforms(),
        miningOutcropPlaces: [{ id: "mining-outcrop", kind: 1, position: { x: 0, z: 0 } }],
        oculusPlaces: [{ id: "oculus", kind: OculusKind.Anemoculus, position: { x: 4, z: 4 } }],
        rampTexture: new DataTexture(),
      }),
    );
    const meshes = scene.children.filter((child): child is Mesh => child instanceof Mesh);

    expect(meshes).toHaveLength(2);

    await screen.unmount();
  });
});
