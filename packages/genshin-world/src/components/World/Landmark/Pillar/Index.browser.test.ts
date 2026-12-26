import type { LandmarkArrival } from "#src/models/world/LandmarkArrival";

import PillarScene from "#src/components/World/Landmark/Pillar/Index.vue";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createLightUniforms, createObjectSurfaceUserData, createToonMaterial } from "genshin-engine";
import { DataTexture, Mesh } from "three";
import { assert, describe, expect, test, vi } from "vitest";
import { h } from "vue";

describe("worldLandmarkPillarScene", () => {
  test("the pillar's mesh casts and receives shadows, carries its surface, and disposes its geometry when it unmounts", async () => {
    expect.hasAssertions();

    const landmark: LandmarkArrival = { heightOffset: 0, position: { x: 0, z: 0 }, rotation: 0 };
    const { scene, screen } = await mountScene(
      h(PillarScene, {
        color: "#ffffff",
        getGroundHeight: () => 0,
        height: 3,
        landmark,
        partMaterial: createToonMaterial({
          color: "#ffffff",
          lightUniforms: createLightUniforms(),
          rampTexture: new DataTexture(),
        }),
        width: 1,
      }),
    );
    const [group] = scene.children;

    assert.exists(group);

    const [mesh] = group.children;

    assert.instanceOf(mesh, Mesh);

    const geometryDisposed = vi.spyOn(mesh.geometry, "dispose");

    expect(mesh.castShadow).toBe(true);
    expect(mesh.receiveShadow).toBe(true);
    expect(mesh.userData).toStrictEqual(createObjectSurfaceUserData("#ffffff"));

    await screen.unmount();

    expect(geometryDisposed).toHaveBeenCalledExactlyOnceWith();
  });

  test("the pillar's group attaches to the canvas's scene with its mesh inside, and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const landmark: LandmarkArrival = { heightOffset: 0, position: { x: 0, z: 0 }, rotation: 0 };
    const { scene, screen } = await mountScene(
      h(PillarScene, {
        color: "#ffffff",
        getGroundHeight: () => 0,
        height: 3,
        landmark,
        partMaterial: createToonMaterial({
          color: "#ffffff",
          lightUniforms: createLightUniforms(),
          rampTexture: new DataTexture(),
        }),
        width: 1,
      }),
    );
    const [group] = scene.children;

    expect(scene.children).toHaveLength(1);

    assert.exists(group);

    expect(group.children).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
