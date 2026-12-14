import type { SceneWithPlugins } from "#src/models/scene/SceneWithPlugins";
import type { GameObjects } from "phaser";

import Sprite from "#src/components/Sprite.vue";
import { useInitializeGameObject } from "#src/composables/useInitializeGameObject";
import { Lifecycle } from "#src/models/lifecycle/Lifecycle";
import { pushListener } from "#src/services/hooks/pushListener";
import { setupGameObjectSuite } from "#src/test/fixtures/setupGameObjectSuite.test";
import { startTestScene } from "#src/test/fixtures/startTestScene.test";
import { stepScene } from "#src/test/fixtures/stepScene.test";
import { assert, describe, expect, test, vi } from "vitest";

describe(useInitializeGameObject, () => {
  const { mountGameObject, sceneKey, unmountGameObject } = setupGameObjectSuite();
  // 0 is the depth a game object already has, so the lowest value that proves a setter ran is 1
  const depth = 1;
  const newDepth = 2;
  const configuration = { texture: "", x: 0, y: 0 };
  const depthConfiguration = { ...configuration, depth };

  test("applies the initial configuration via the SetterMap to the game object on init", () => {
    expect.hasAssertions();

    let capturedSprite: GameObjects.Sprite | undefined;

    mountGameObject(Sprite, {
      props: {
        configuration: depthConfiguration,
        onComplete: (_scene: SceneWithPlugins, sprite: GameObjects.Sprite) => {
          capturedSprite = sprite;
        },
      },
    });

    startTestScene(sceneKey);

    assert.exists(capturedSprite);

    expect(capturedSprite.depth).toBe(depth);
  });

  test("calls the Phaser setter and reflects the new value when a configuration property changes", async () => {
    expect.hasAssertions();

    let capturedSprite: GameObjects.Sprite | undefined;

    const wrapper = mountGameObject(Sprite, {
      props: {
        configuration: depthConfiguration,
        onComplete: (_scene: SceneWithPlugins, sprite: GameObjects.Sprite) => {
          capturedSprite = sprite;
        },
      },
    });

    const scene = startTestScene(sceneKey);
    assert.exists(capturedSprite);

    await wrapper.setProps({ configuration: { ...configuration, depth: newDepth } });
    stepScene(scene);

    expect(capturedSprite.depth).toBe(newDepth);
  });

  test("applies a property the configuration left out at setup once it is given", async () => {
    expect.hasAssertions();

    let capturedSprite: GameObjects.Sprite | undefined;

    const wrapper = mountGameObject(Sprite, {
      props: {
        configuration,
        onComplete: (_scene: SceneWithPlugins, sprite: GameObjects.Sprite) => {
          capturedSprite = sprite;
        },
      },
    });

    const scene = startTestScene(sceneKey);
    assert.exists(capturedSprite);

    await wrapper.setProps({ configuration: { ...configuration, depth: newDepth } });
    stepScene(scene);

    expect(capturedSprite.depth).toBe(newDepth);
  });

  test("emits the game object's own value when a configuration property updates to undefined, as setup does", async () => {
    expect.hasAssertions();

    // @TODO: https://github.com/vuejs/test-utils/pull/3065 — read emitted() once it records a Vapor component's emits
    // A Vapor component's emits are recorded under its own instance, which the host's wrapper cannot reach, so the
    // Listener is what collects them
    const onUpdateDepth = vi.fn<(depth: number | undefined) => void>();
    const wrapper = mountGameObject(Sprite, {
      props: { configuration: depthConfiguration, "onUpdate:depth": onUpdateDepth },
    });

    const scene = startTestScene(sceneKey);

    await wrapper.setProps({ configuration: { ...configuration, depth: undefined } });
    stepScene(scene);

    expect(onUpdateDepth.mock.calls).toStrictEqual([[depth], [depth]]);
  });

  test("leaves a value written outside the configuration alone when a re-render passes an equal configuration", async () => {
    expect.hasAssertions();

    let capturedSprite: GameObjects.Sprite | undefined;

    const wrapper = mountGameObject(Sprite, {
      props: {
        configuration: depthConfiguration,
        onComplete: (_scene: SceneWithPlugins, sprite: GameObjects.Sprite) => {
          capturedSprite = sprite;
        },
      },
    });

    const scene = startTestScene(sceneKey);
    assert.exists(capturedSprite);

    // Whatever drives the game object between renders, e.g. an animation plugin writing frames
    capturedSprite.setDepth(newDepth);
    await wrapper.setProps({ configuration: { ...depthConfiguration } });
    stepScene(scene);

    expect(capturedSprite.depth).toBe(newDepth);
  });

  test("destroys the game object and removes it from the scene display list on unmount", () => {
    expect.hasAssertions();

    let capturedSprite: GameObjects.Sprite | undefined;

    mountGameObject(Sprite, {
      props: {
        configuration,
        onComplete: (_scene: SceneWithPlugins, sprite: GameObjects.Sprite) => {
          capturedSprite = sprite;
        },
      },
    });

    const scene = startTestScene(sceneKey);
    assert.exists(capturedSprite);

    expect(scene.children.list).toStrictEqual([capturedSprite]);

    unmountGameObject();

    expect(scene.children.list).toStrictEqual([]);
  });

  test("creates the game object immediately without waiting for onCreate when the immediate flag is set", () => {
    expect.hasAssertions();

    const scene = startTestScene(sceneKey);

    let capturedSprite: GameObjects.Sprite | undefined;

    mountGameObject(Sprite, {
      props: {
        configuration,
        immediate: true,
        onComplete: (_scene: SceneWithPlugins, sprite: GameObjects.Sprite) => {
          capturedSprite = sprite;
        },
      },
    });

    assert.exists(capturedSprite);

    expect(scene.children.list).toStrictEqual([capturedSprite]);
  });

  test("does not create the game object when it unmounts before its scene creates it", () => {
    expect.hasAssertions();

    let capturedSprite: GameObjects.Sprite | undefined;

    mountGameObject(Sprite, {
      props: {
        configuration,
        onComplete: (_scene: SceneWithPlugins, sprite: GameObjects.Sprite) => {
          capturedSprite = sprite;
        },
      },
    });

    unmountGameObject();
    startTestScene(sceneKey);

    expect(capturedSprite).toBeUndefined();
  });

  test("a value queued for the next tick does not throw when the scene steps after the game object unmounts", async () => {
    expect.hasAssertions();

    let capturedSprite: GameObjects.Sprite | undefined;

    const wrapper = mountGameObject(Sprite, {
      props: {
        configuration,
        onComplete: (_scene: SceneWithPlugins, sprite: GameObjects.Sprite) => {
          capturedSprite = sprite;
        },
      },
    });

    const scene = startTestScene(sceneKey);
    assert.exists(capturedSprite);

    await wrapper.setProps({ configuration: { ...configuration, texture: "__MISSING" } });
    unmountGameObject();

    expect(() => {
      stepScene(scene);
    }).not.toThrow();
  });

  // A create listener runs from the list it was dispatched with, so a listener that unmounts the component ahead of
  // This one does not stop this one from running. The completion then makes a game object nothing would ever destroy
  test("creates no game object when the component unmounts during the scene's create, ahead of its own completion", () => {
    expect.hasAssertions();

    pushListener(
      Lifecycle.Create,
      () => {
        unmountGameObject();
      },
      sceneKey,
    );
    mountGameObject(Sprite, { props: { configuration: depthConfiguration } });

    const scene = startTestScene(sceneKey);

    expect(scene.children.list).toStrictEqual([]);
  });
});
