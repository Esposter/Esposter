import RealmScene from "#src/components/World/Realm/Index.vue";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { DirectionalLight, Light, Mesh } from "three";
import { describe, expect, test } from "vitest";
import { h } from "vue";

describe("worldRealmScene", () => {
  test("the realm's lights and its island, steward and exit attach to the canvas's scene and detach when it unmounts", async () => {
    expect.hasAssertions();

    const { scene, screen } = await mountScene(h(RealmScene));
    const lights = scene.children.filter((child) => child instanceof Light);
    const meshes = scene.children.filter((child): child is Mesh => child instanceof Mesh);

    expect(lights).toHaveLength(2);
    expect(meshes).toHaveLength(3);
    expect(lights.some((light) => light instanceof DirectionalLight)).toBe(true);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
