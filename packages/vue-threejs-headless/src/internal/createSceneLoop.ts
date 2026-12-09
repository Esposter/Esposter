import type { SceneLoop } from "#src/internal/SceneLoop";
import type { SceneRegistry } from "#src/internal/SceneRegistry";
import type { SceneCanvasOptions } from "#src/models/SceneCanvasOptions";
import type { SceneClock } from "#src/models/SceneClock";
import type { SceneSize } from "#src/models/SceneSize";
import type { Scene, WebGPURenderer } from "three/webgpu";

import { MILLISECONDS_PER_SECOND } from "#src/internal/constants";
import { getPixelRatio } from "#src/internal/getPixelRatio";
import { SceneCameraMissingError } from "#src/models/SceneCameraMissingError";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { getResult, getResultAsync, getSynchronizedFunction, noop } from "@esposter/shared";

// The frame of one canvas: its clock, its callbacks in order, its draw and its sizing. Made once the renderer is ready
export const createSceneLoop = (
  renderer: WebGPURenderer,
  scene: Scene,
  registry: SceneRegistry,
  size: SceneSize,
  options: Pick<SceneCanvasOptions, "onError" | "onReady" | "pixelRatio">,
  initialMode: SceneRenderMode,
): SceneLoop => {
  const { onError, onReady, pixelRatio } = options;
  let mode = initialMode;
  let start: number | undefined;
  let previous: number | undefined;
  let isReadyPending = true;
  let isCameraMissingReported = false;

  const drawDefault = (): boolean => {
    const camera = registry.camera.value;
    if (camera) {
      isCameraMissingReported = false;
      renderer.render(scene, camera);
      return true;
    }
    if (!isCameraMissingReported) {
      isCameraMissingReported = true;
      onError(new SceneCameraMissingError());
    }
    return false;
  };
  // The newest mounted piece's replaced draw stands in for the default one, so each piece's teardown restores the rest
  const draw = (): boolean => ([...registry.draws].at(-1) ?? drawDefault)();
  // The clock is read once per frame and handed to every callback, so they all agree on the same delta
  const readClock = (time: number): SceneClock => {
    start ??= time;
    const delta = previous === undefined ? 0 : (time - previous) / MILLISECONDS_PER_SECOND;
    previous = time;
    return { delta, elapsed: (time - start) / MILLISECONDS_PER_SECOND };
  };
  const runFrame = (time: number): void => {
    const clock = readClock(time);
    for (const callback of registry.frames) callback(clock);
    const isDrawn = draw();
    for (const callback of registry.framesDrawn) callback(clock);
    if (isDrawn && isReadyPending) {
      isReadyPending = false;
      onReady?.();
    }
  };
  // A frame that throws goes to onError, and the loop it runs in keeps ticking
  const runFrameSafely = (time: number): void => {
    getResult(() => {
      runFrame(time);
    }).match(noop, onError);
  };
  // Sync for the watch that calls it. The renderer's promise is drained by getSynchronizedFunction, not left floating
  const setMode = getSynchronizedFunction(async (nextMode: SceneRenderMode) => {
    mode = nextMode;
    await getResultAsync(() =>
      renderer.setAnimationLoop(nextMode === SceneRenderMode.Always ? runFrameSafely : null),
    ).match(noop, onError);
  });
  // Manual mode draws one frame on each call, and always mode has the loop for that, so the call does nothing there
  const advance = (): void => {
    if (mode === SceneRenderMode.Manual) runFrameSafely(performance.now());
  };
  // Start: always mode hands the renderer its frame, so the owed frame is the next tick; manual mode draws it now
  const begin = async (): Promise<void> => {
    if (mode === SceneRenderMode.Always)
      await getResultAsync(() => renderer.setAnimationLoop(runFrameSafely)).match(noop, onError);
    else advance();
  };
  // A resize sets the renderer's size and every mounted camera's aspect, with no debounce
  const resize = ({ height, width }: { height: number; width: number }): void => {
    size.height = height;
    size.width = width;
    size.pixelRatio = getPixelRatio(window.devicePixelRatio, pixelRatio);
    renderer.setPixelRatio(size.pixelRatio);
    renderer.setSize(width, height, false);
    // A collapsed box has no aspect to give, so the cameras keep theirs until it has a height
    if (height > 0)
      for (const camera of registry.cameras) {
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
  };
  // The resize's own draw, in the same callback as the size, so a resized canvas shows its new frame at once
  const redraw = (): void => {
    getResult(draw).match(noop, onError);
  };

  return { advance, begin, redraw, resize, setMode };
};
