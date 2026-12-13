import StandInsScene from "#src/components/World/StandIns/Index.vue";
import { StandInShape } from "#src/models/world/StandInShape";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createLightUniforms } from "genshin-engine";
import { DataTexture, InstancedMesh, Matrix4, Mesh } from "three";
import { assert, describe, expect, test } from "vitest";
import { defineComponent, h, nextTick, shallowRef } from "vue";

describe("worldStandInsScene", () => {
  test("the stand-ins' instanced mesh attaches to the canvas's scene and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const { scene, screen } = await mountScene(
      h(StandInsScene, {
        color: 0xffffff,
        getGroundHeight: () => 0,
        lightUniforms: createLightUniforms(),
        places: [{ position: { x: 0, z: 0 } }],
        radius: 1,
        rampTexture: new DataTexture(),
        shape: StandInShape.Sphere,
      }),
    );
    const meshes = scene.children.filter((child): child is Mesh => child instanceof Mesh);

    expect(meshes).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });

  test("a stand-in follows the ground that arrives after it", async () => {
    expect.hasAssertions();

    // The ground is a new function each time a height it gives changes, as the world's is
    const getGroundHeight = shallowRef<() => number>(() => 0);
    const radius = 1;
    const lightUniforms = createLightUniforms();
    const rampTexture = new DataTexture();
    const places = [{ position: { x: 0, z: 0 } }];
    const { scene, screen } = await mountScene(
      h(
        defineComponent({
          setup: () => () =>
            h(StandInsScene, {
              color: 0xffffff,
              getGroundHeight: getGroundHeight.value,
              lightUniforms,
              places,
              radius,
              rampTexture,
              shape: StandInShape.Sphere,
            }),
        }),
      ),
    );
    const mesh = scene.children.find((child): child is InstancedMesh => child instanceof InstancedMesh);

    assert.exists(mesh);

    getGroundHeight.value = () => 1;
    await nextTick();
    const matrix = new Matrix4();
    mesh.getMatrixAt(0, matrix);

    expect(matrix.elements[13]).toBe(1 + radius);

    await screen.unmount();
  });
});
