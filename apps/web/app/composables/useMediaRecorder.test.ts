// @vitest-environment happy-dom
import { useMediaRecorder } from "#src/composables/useMediaRecorder";
import { flushPromises } from "@vue/test-utils";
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

  // The device is still being asked for, so there is no recorder to read a state from. A second start is dropped rather
  // Than opening a second stream, and the first is refused so the write it made settles before the test ends
  test("a start made while the first still waits on the device asks for no second stream", async () => {
    expect.hasAssertions();

    getUserMedia.mockRejectedValueOnce(new DOMException("", "NotAllowedError"));
    const { start } = useMediaRecorder();
    start();
    start();
    await flushPromises();

    expect(getUserMedia).toHaveBeenCalledTimes(1);
  });
});
