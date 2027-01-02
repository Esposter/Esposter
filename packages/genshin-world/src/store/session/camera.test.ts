import { useWorldCameraStore } from "#src/store/session/camera";
import { useWorldFrameStore } from "#src/store/session/frame";
import { createIdleInputState } from "genshin-engine";
import { createPinia, setActivePinia } from "pinia";
import { PerspectiveCamera, Vector3 } from "three";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { ref, shallowRef } from "vue";

// The two parts of a scene context the camera reads: its advance, and a camera at the world's own zero point
const createSceneContext = (advance = vi.fn<() => void>()) => ({
  advance,
  camera: shallowRef<PerspectiveCamera | undefined>(new PerspectiveCamera()),
});

describe(useWorldCameraStore, () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  test("reads the camera's position offset by the origin its session starts at", () => {
    expect.hasAssertions();

    const worldCameraStore = useWorldCameraStore();
    const { readCameraPosition, setContext, start } = worldCameraStore;
    const camera = new PerspectiveCamera();
    camera.position.set(1, 2, 3);
    start(new Vector3(10, 0, 20));
    setContext({ advance: vi.fn<() => void>(), camera: shallowRef<PerspectiveCamera | undefined>(camera) });

    expect(readCameraPosition()).toStrictEqual(new Vector3(11, 2, 23));
  });

  test("a second session reads the origin its own host gives it, and the first session's camera is gone", () => {
    expect.hasAssertions();

    const worldCameraStore = useWorldCameraStore();
    const { getCamera, readCameraPosition, setContext, start, stop } = worldCameraStore;
    start(new Vector3(10, 0, 20));
    setContext(createSceneContext());
    stop();
    const stoppedPosition = readCameraPosition();
    start(new Vector3(-5, 0, 7));
    const cameraAtStart = getCamera();
    setContext(createSceneContext());

    expect(stoppedPosition).toStrictEqual(new Vector3());
    expect(cameraAtStart).toBeUndefined();
    expect(readCameraPosition()).toStrictEqual(new Vector3(-5, 0, 7));
  });

  test("advances the canvas as the pause lifts, and not while the world is paused", () => {
    expect.hasAssertions();

    const isPaused = ref(true);
    const advance = vi.fn<() => void>();
    const worldCameraStore = useWorldCameraStore();
    const { setContext, start } = worldCameraStore;
    const worldFrameStore = useWorldFrameStore();
    worldFrameStore.start(createIdleInputState, () => isPaused.value);
    start(new Vector3());
    setContext(createSceneContext(advance));

    expect(advance).not.toHaveBeenCalled();

    isPaused.value = false;

    expect(advance).toHaveBeenCalledExactlyOnceWith();
  });
});
