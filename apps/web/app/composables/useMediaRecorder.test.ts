// @vitest-environment happy-dom
/* oxlint-disable typescript/no-floating-promises -- the device never answers, so no start settles to await */
import { useMediaRecorder } from "#src/composables/useMediaRecorder";
import { createPinia, setActivePinia } from "pinia";
import { afterAll, beforeEach, describe, expect, test, vi } from "vitest";

// Set before the composable's module loads, since useUserMedia captures navigator as it loads and not on each call
const getUserMedia = vi.hoisted(() => {
  const pendingGetUserMedia = vi.fn<() => Promise<MediaStream>>(() => new Promise<MediaStream>(() => {}));
  vi.stubGlobal("navigator", { mediaDevices: { getUserMedia: pendingGetUserMedia } });
  return pendingGetUserMedia;
});

describe(useMediaRecorder, () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  afterAll(() => {
    vi.unstubAllGlobals();
  });

  // The device is still being asked for, so there is no recorder to read a state from. A second start must wait for the
  // First rather than open a second stream
  test("a start made while the first still waits on the device asks for no second stream", () => {
    expect.hasAssertions();

    const { start } = useMediaRecorder();
    start();
    start();

    expect(getUserMedia).toHaveBeenCalledTimes(1);
  });
});
