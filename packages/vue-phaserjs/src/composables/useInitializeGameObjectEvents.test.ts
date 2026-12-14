import type { SceneWithPlugins } from "#src/models/scene/SceneWithPlugins";
import type { GameObjects } from "phaser";

import Sprite from "#src/components/Sprite.vue";
import { useInitializeGameObjectEvents } from "#src/composables/useInitializeGameObjectEvents";
import { setupGameObjectSuite } from "#src/test/fixtures/setupGameObjectSuite.test";
import { startTestScene } from "#src/test/fixtures/startTestScene.test";
import { noop } from "@esposter/shared";
import { assert, describe, expect, test } from "vitest";

describe(useInitializeGameObjectEvents, () => {
  const { mountGameObject, sceneKey } = setupGameObjectSuite();
  const configuration = { texture: "", x: 0, y: 0 };
  const mountSprite = (props: Record<string, unknown>) => {
    let capturedSprite: GameObjects.Sprite | undefined;
    mountGameObject(Sprite, {
      props: {
        configuration,
        onComplete: (_scene: SceneWithPlugins, sprite: GameObjects.Sprite) => {
          capturedSprite = sprite;
        },
        ...props,
      },
    });
    startTestScene(sceneKey);
    assert.exists(capturedSprite);
    return capturedSprite;
  };

  test("a game object listens only to the events its parent passed", () => {
    expect.hasAssertions();

    const sprite = mountSprite({ onPointerdown: noop });

    expect(sprite.listenerCount("pointerdown")).toBe(1);
    expect(sprite.listenerCount("pointerup")).toBe(0);
  });

  test("a game object with no passed events is left non-interactive", () => {
    expect.hasAssertions();

    const sprite = mountSprite({});

    expect(sprite.input).toBeNull();
  });
});
