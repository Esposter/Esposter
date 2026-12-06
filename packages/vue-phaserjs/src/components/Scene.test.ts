import type { SceneWithPlugins } from "#src/models/scene/SceneWithPlugins";

import Scene from "#src/components/Scene.vue";
import { Lifecycle } from "#src/models/lifecycle/Lifecycle";
import { useCameraStore } from "#src/store/camera";
import { useInputStore } from "#src/store/input";
import { getTestGame, getTestPinia, removeTestScene } from "#src/test/fixtures/headlessGame.test";
import { mount } from "@vue/test-utils";
import { Cameras } from "phaser";
import { storeToRefs } from "pinia";
import { afterEach, describe, expect, test, vi } from "vitest";

describe("scene", () => {
  const sceneKey = "sceneKey";
  let wrapper: ReturnType<typeof mount<typeof Scene>> | undefined;

  const mountScene = (props?: Partial<InstanceType<typeof Scene>["$props"]>) => {
    wrapper = mount(Scene, { global: { plugins: [getTestPinia()] }, props: { sceneKey, ...props } });
    return wrapper;
  };

  afterEach(() => {
    wrapper?.unmount();
    wrapper = undefined;
    removeTestScene(sceneKey);
    vi.restoreAllMocks();
  });

  test("adds the scene to the phaser game after mount", () => {
    expect.hasAssertions();

    const game = getTestGame();
    mountScene();

    expect(game.scene.getScene(sceneKey)).not.toBeNull();
  });

  test("emits init, preload, and create in that order when the scene starts", () => {
    expect.hasAssertions();

    const game = getTestGame();
    const order: Lifecycle[] = [];
    mountScene({
      onCreate: () => order.push(Lifecycle.Create),
      onInit: () => order.push(Lifecycle.Init),
      onPreload: () => order.push(Lifecycle.Preload),
    });

    game.scene.start(sceneKey);

    expect(order).toStrictEqual([Lifecycle.Init, Lifecycle.Preload, Lifecycle.Create]);
  });

  test("emits shutdown when the scene is stopped externally", () => {
    expect.hasAssertions();

    const game = getTestGame();
    let shutdownScene: SceneWithPlugins | undefined;
    mountScene({
      onShutdown: (scene: SceneWithPlugins) => {
        shutdownScene = scene;
      },
    });

    game.scene.start(sceneKey);
    const scene = game.scene.getScene(sceneKey);
    game.scene.stop(sceneKey);

    expect(shutdownScene).toBe(scene);
  });

  test("disables input while a camera fade runs and re-enables it on fade in complete", () => {
    expect.hasAssertions();

    const game = getTestGame();
    mountScene();
    game.scene.start(sceneKey);
    const camera = game.scene.getScene(sceneKey).cameras.main;
    const inputStore = useInputStore();
    const { isInputActive } = storeToRefs(inputStore);
    const cameraStore = useCameraStore();
    const { isFading } = storeToRefs(cameraStore);

    camera.emit(Cameras.Scene2D.Events.FADE_IN_START);

    expect(isInputActive.value).toBe(false);

    isFading.value = true;
    camera.emit(Cameras.Scene2D.Events.FADE_IN_COMPLETE);

    expect(isInputActive.value).toBe(true);
    expect(isFading.value).toBe(false);

    camera.emit(Cameras.Scene2D.Events.FADE_OUT_START);

    expect(isInputActive.value).toBe(false);

    isFading.value = true;
    camera.emit(Cameras.Scene2D.Events.FADE_OUT_COMPLETE);

    expect(isInputActive.value).toBe(false);
    expect(isFading.value).toBe(false);
  });

  test("leaves the first scene in place when a second component with its key unmounts", () => {
    expect.hasAssertions();

    const game = getTestGame();
    mountScene();
    const secondWrapper = mount(Scene, { global: { plugins: [getTestPinia()] }, props: { sceneKey } });
    secondWrapper.unmount();

    expect(game.scene.getScene(sceneKey)).not.toBeNull();
  });

  test("emits shutdown when the component unmounts while its scene runs", () => {
    expect.hasAssertions();

    const game = getTestGame();
    let shutdownScene: SceneWithPlugins | undefined;
    const mounted = mountScene({
      onShutdown: (scene: SceneWithPlugins) => {
        shutdownScene = scene;
      },
    });

    game.scene.start(sceneKey);
    const scene = game.scene.getScene(sceneKey);
    mounted.unmount();
    wrapper = undefined;

    expect(shutdownScene).toBe(scene);
  });

  test("emits shutdown when the component unmounts while its scene is paused", () => {
    expect.hasAssertions();

    const game = getTestGame();
    let shutdownScene: SceneWithPlugins | undefined;
    const mounted = mountScene({
      onShutdown: (scene: SceneWithPlugins) => {
        shutdownScene = scene;
      },
    });

    game.scene.start(sceneKey);
    const scene = game.scene.getScene(sceneKey);
    game.scene.pause(sceneKey);
    mounted.unmount();
    wrapper = undefined;

    expect(shutdownScene).toBe(scene);
  });
});
