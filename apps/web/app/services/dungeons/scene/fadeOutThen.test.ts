/* oxlint-disable vitest/prefer-import-in-mock -- runtime: a partial fake: the camera store and Phaser's events cannot
   initialise under the test environment, and only the fade call and the completion listener are read */
import type { SceneWithPlugins } from "vue-phaserjs";

import { fadeOutThen } from "#src/services/dungeons/scene/fadeOutThen";
import { describe, expect, test, vi } from "vitest";

const { fadeOut } = vi.hoisted(() => ({ fadeOut: vi.fn<(scene: unknown, durationMs?: number) => void>() }));

vi.mock("phaser", () => ({ Cameras: { Scene2D: { Events: { FADE_OUT_COMPLETE: "camerafadeoutcomplete" } } } }));
vi.mock("vue-phaserjs", () => ({ useCameraStore: () => ({ fadeOut }) }));

describe(fadeOutThen, () => {
  test("the action runs once the fade-out completes, and a rejection is logged", async () => {
    expect.hasAssertions();

    const consoleError = vi.spyOn(console, "error").mockReturnValue(undefined);
    const once = vi.fn<(event: string, listener: () => Promise<void>) => void>();
    const scene = { cameras: { main: { once } } } as unknown as SceneWithPlugins;
    const action = vi.fn<() => Promise<never>>(() => Promise.reject(new Error("the switch failed")));
    fadeOutThen(scene, action, 500);

    expect(fadeOut).toHaveBeenCalledExactlyOnceWith(scene, 500);
    expect(action).not.toHaveBeenCalled();

    const [event, onFadeOutComplete] = once.mock.calls[0] ?? [];

    expect(event).toBe("camerafadeoutcomplete");

    await onFadeOutComplete?.();

    expect(action).toHaveBeenCalledTimes(1);
    expect(consoleError).toHaveBeenCalledTimes(1);
  });
});
