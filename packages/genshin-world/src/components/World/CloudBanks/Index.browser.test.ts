import CloudBanksScene from "#src/components/World/CloudBanks/Index.vue";
import { createLoadedRegion } from "#src/composables/createLoadedRegion.test";
import { RegionId } from "#src/models/shared/RegionId";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createSkyUniforms } from "genshin-engine";
import { Sprite } from "three";
import { assert, describe, expect, test } from "vitest";
import { defineComponent, h } from "vue";
import { ScenePerspectiveCamera, useSceneFrame } from "vue-threejs-headless";

describe("worldCloudBanksScene", () => {
  const triangle = [
    [0, 0],
    [1, 0],
    [0, 1],
  ];
  const cloudBank = { aspect: 1, sprites: [{ lit: [triangle], outline: [triangle] }] };

  test("cloud banks keep their distance from the eye", async () => {
    expect.hasAssertions();

    const position: [number, number, number] = [1, 2, 3];
    const { promise: firstFrame, resolve } = Promise.withResolvers<void>();
    // Mounted after the banks, so its frame runs once theirs has
    const frameProbe = defineComponent({
      setup: () => {
        useSceneFrame(() => {
          resolve();
        });
        return () => null;
      },
    });
    const { scene, screen } = await mountScene(
      h(ScenePerspectiveCamera, { position }),
      h(CloudBanksScene, {
        cover: 1,
        isWorldReady: true,
        regionDataMap: new Map([[RegionId.Mondstadt, { ...createLoadedRegion(RegionId.Mondstadt), cloudBank }]]),
        skyUniforms: createSkyUniforms(),
      }),
      h(frameProbe),
    );
    const banks = scene.children.find((child): child is Sprite => child instanceof Sprite && child.visible);

    assert.exists(banks);

    await firstFrame;

    expect(banks.position.toArray()).toStrictEqual(position);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });

  test("a sky without cloud banks shows none", async () => {
    expect.hasAssertions();

    const { scene, screen } = await mountScene(
      h(CloudBanksScene, {
        cover: 0,
        isWorldReady: true,
        regionDataMap: new Map([[RegionId.Mondstadt, createLoadedRegion(RegionId.Mondstadt)]]),
        skyUniforms: createSkyUniforms(),
      }),
    );

    expect(scene.children.filter(({ visible }) => visible)).toStrictEqual([]);

    await screen.unmount();
  });
});
