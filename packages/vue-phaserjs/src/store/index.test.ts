import { createSceneClass } from "#src/services/shared/createSceneClass";
import { usePhaserStore } from "#src/store/index";
import { getTestGame } from "#src/test/fixtures/getTestGame.test";
import { getTestPinia } from "#src/test/fixtures/getTestPinia.test";
import { removeTestScene } from "#src/test/fixtures/removeTestScene.test";
import { startTestScene } from "#src/test/fixtures/startTestScene.test";
import { Scenes } from "phaser";
import { setActivePinia, storeToRefs } from "pinia";
import { afterEach, describe, expect, test, vi } from "vitest";

describe(usePhaserStore, () => {
  const sceneKey = "a";
  const otherSceneKey = "b";

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("switchToScene updates rootSceneKey, stops the old scene, and starts the new scene", async () => {
    expect.hasAssertions();

    setActivePinia(getTestPinia());
    const phaserStore = usePhaserStore();
    const { switchToScene } = phaserStore;
    const { rootSceneKey } = storeToRefs(phaserStore);
    const game = getTestGame();

    startTestScene(sceneKey);
    rootSceneKey.value = sceneKey;

    const OtherScene = createSceneClass(otherSceneKey);
    game.scene.add(otherSceneKey, OtherScene, false);

    const stopSpy = vi.spyOn(game.scene, "stop");
    const startSpy = vi.spyOn(game.scene, "start");

    await switchToScene(otherSceneKey);

    expect(rootSceneKey.value).toBe(otherSceneKey);
    expect(stopSpy).toHaveBeenCalledExactlyOnceWith(sceneKey);
    expect(startSpy).toHaveBeenCalledExactlyOnceWith(otherSceneKey);

    removeTestScene(sceneKey);
    removeTestScene(otherSceneKey);
  });

  test("launchParallelScene adds the scene key to parallelSceneKeys and launches the scene", () => {
    expect.hasAssertions();

    setActivePinia(getTestPinia());
    const phaserStore = usePhaserStore();
    const { launchParallelScene } = phaserStore;
    const { parallelSceneKeys } = storeToRefs(phaserStore);
    const game = getTestGame();

    const rootScene = startTestScene(sceneKey);
    const ParallelScene = createSceneClass(otherSceneKey);
    game.scene.add(otherSceneKey, ParallelScene, false);

    const launchSpy = vi.spyOn(rootScene.scene, "launch");

    launchParallelScene(rootScene, otherSceneKey);

    expect(parallelSceneKeys.value).toStrictEqual([otherSceneKey]);
    expect(launchSpy).toHaveBeenCalledExactlyOnceWith(otherSceneKey);

    parallelSceneKeys.value = [];
    removeTestScene(sceneKey);
    removeTestScene(otherSceneKey);
  });

  test("removeParallelScene removes the scene key from parallelSceneKeys and stops the scene", () => {
    expect.hasAssertions();

    setActivePinia(getTestPinia());
    const phaserStore = usePhaserStore();
    const { launchParallelScene, removeParallelScene } = phaserStore;
    const { parallelSceneKeys } = storeToRefs(phaserStore);
    const game = getTestGame();

    const rootScene = startTestScene(sceneKey);
    const ParallelScene = createSceneClass(otherSceneKey);
    game.scene.add(otherSceneKey, ParallelScene, false);

    launchParallelScene(rootScene, otherSceneKey);

    const stopSpy = vi.spyOn(rootScene.scene, "stop");

    removeParallelScene(rootScene, otherSceneKey);

    expect(parallelSceneKeys.value).toStrictEqual([]);
    expect(stopSpy).toHaveBeenCalledExactlyOnceWith(otherSceneKey);

    removeTestScene(sceneKey);
    removeTestScene(otherSceneKey);
  });

  test("switchToScene shuts down a paused old root scene", async () => {
    expect.hasAssertions();

    setActivePinia(getTestPinia());
    const phaserStore = usePhaserStore();
    const { switchToScene } = phaserStore;
    const { rootSceneKey } = storeToRefs(phaserStore);
    const game = getTestGame();

    startTestScene(sceneKey);
    rootSceneKey.value = sceneKey;
    game.scene.pause(sceneKey);

    const OtherScene = createSceneClass(otherSceneKey);
    game.scene.add(otherSceneKey, OtherScene, false);

    await switchToScene(otherSceneKey);

    expect(game.scene.getScene(sceneKey).sys.settings.status).toBe(Scenes.SHUTDOWN);

    removeTestScene(sceneKey);
    removeTestScene(otherSceneKey);
  });

  test("setting the game clears the rootSceneKey and parallelSceneKeys of the game before it", () => {
    expect.hasAssertions();

    setActivePinia(getTestPinia());
    const phaserStore = usePhaserStore();
    const { game, parallelSceneKeys, rootSceneKey } = storeToRefs(phaserStore);
    rootSceneKey.value = sceneKey;
    parallelSceneKeys.value = [otherSceneKey];

    game.value = undefined;

    expect(rootSceneKey.value).toBeUndefined();
    expect(parallelSceneKeys.value).toStrictEqual([]);
  });

  test("clearing the game after reading it leaves no game to read", () => {
    expect.hasAssertions();

    setActivePinia(getTestPinia());
    const phaserStore = usePhaserStore();
    const { game } = storeToRefs(phaserStore);
    const testGame = getTestGame();
    game.value = testGame;

    expect(game.value).toBe(testGame);

    game.value = undefined;

    expect(game.value).toBeUndefined();

    game.value = testGame;
  });
});
