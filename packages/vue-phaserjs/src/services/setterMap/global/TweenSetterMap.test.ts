import { TweenSetter } from "#src/models/setterMap/global/TweenSetter";
import { TweenSetterMap } from "#src/services/setterMap/global/TweenSetterMap";
import { removeTestScene } from "#src/test/fixtures/removeTestScene.test";
import { startTestScene } from "#src/test/fixtures/startTestScene.test";
import { takeOne } from "@esposter/shared";
import { afterEach, describe, expect, test, vi } from "vitest";

describe("tweenSetterMap", () => {
  const sceneKey = "a";

  afterEach(() => {
    removeTestScene(sceneKey);
  });

  test("replaces the running tween rather than running two on the same game object", () => {
    expect.hasAssertions();

    const scene = startTestScene(sceneKey);
    const sprite = scene.add.sprite(0, 0, "");
    const emit = vi.fn<(...args: unknown[]) => void>();
    TweenSetterMap[TweenSetter.Tween](sprite, emit)({ duration: 1, x: 0 });
    TweenSetterMap[TweenSetter.Tween](sprite, emit)({ duration: 1, x: 0.1 });

    expect(scene.tweens.getTweensOf(sprite)).toHaveLength(1);
  });

  test("a tween whose game object is destroyed still completes, so its owner's ref clears and its onComplete runs", () => {
    expect.hasAssertions();

    const scene = startTestScene(sceneKey);
    const sprite = scene.add.sprite(0, 0, "");
    const emit = vi.fn<(...args: unknown[]) => void>();
    const onComplete = vi.fn<(...args: unknown[]) => void>();
    TweenSetterMap[TweenSetter.Tween](sprite, emit)({ duration: 1, onComplete, x: 0 });
    const tween = takeOne(scene.tweens.getTweensOf(sprite));
    sprite.destroy();
    tween.update(0);

    expect(onComplete).toHaveBeenCalledExactlyOnceWith(tween, [sprite]);
    expect(emit).toHaveBeenCalledExactlyOnceWith("update:tween", undefined);
  });
});
