import { VideoSetter } from "#src/models/setterMap/VideoSetter";
import { VideoSetterMap } from "#src/services/setterMap/VideoSetterMap";
import { removeTestScene } from "#src/test/fixtures/removeTestScene.test";
import { startTestScene } from "#src/test/fixtures/startTestScene.test";
import { afterEach, assert, describe, expect, test, vi } from "vitest";

describe("videoSetterMap", () => {
  const sceneKey = "a";

  afterEach(() => {
    removeTestScene(sceneKey);
  });

  test("an undefined muted value leaves the video unmuted", () => {
    expect.hasAssertions();

    const scene = startTestScene(sceneKey);
    const video = scene.add.video(0, 0, "");
    const emit = vi.fn<(...args: unknown[]) => void>();
    const setMuted = VideoSetterMap[VideoSetter.Muted];
    assert.exists(setMuted);
    setMuted(video, emit)(undefined);

    expect(video.isMuted()).toBe(false);
  });
});
