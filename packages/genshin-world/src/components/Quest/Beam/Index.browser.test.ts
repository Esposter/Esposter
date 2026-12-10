import QuestBeamScene from "#src/components/Quest/Beam/Index.vue";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { Mesh, Vector3 } from "three";
import { describe, expect, test } from "vitest";
import { h } from "vue";

describe("questBeamScene", () => {
  test("the beam's mesh attaches to the canvas's scene at the objective and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const { scene, screen } = await mountScene(h(QuestBeamScene, { origin: new Vector3(), position: { x: 0, z: 0 } }));
    const meshes = scene.children.filter((child): child is Mesh => child instanceof Mesh);

    expect(meshes).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
