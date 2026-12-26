import type { SceneLoop } from "#src/internal/models/SceneLoop";
import type { SceneRegistry } from "#src/internal/models/SceneRegistry";
import type { SceneCanvasOptions } from "#src/models/SceneCanvasOptions";
import type { SceneClock } from "#src/models/SceneClock";
import type { SceneSize } from "#src/models/SceneSize";
import type { Scene, WebGPURenderer } from "three/webgpu";

import { MILLISECONDS_PER_SECOND } from "#src/internal/services/constants";
import { getPixelRatio } from "#src/internal/services/getPixelRatio";
import { setCameraAspect } from "#src/internal/services/setCameraAspect";
import { SceneCameraMissingError } from "#src/models/SceneCameraMissingError";
import { SceneNoAreaError } from "#src/models/SceneNoAreaError";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { getResult, getResultAsync, getSynchronizedFunction, noop } from "@esposter/shared";
import { toValue } from "vue";

// The frame of one canvas: its clock, its callbacks in order, its draw and its sizing. Made once the renderer is ready
export const createSceneLoop = (
  renderer: WebGPURenderer,
  scene: Scene,
  registry: SceneRegistry,
  size: SceneSize,
  options: { onError: (error: unknown) => void } & Pick<SceneCanvasOptions, "onReady" | "pixelRatio">,
  initialMode: SceneRenderMode,
): SceneLoop => {
  const { onError, onReady, pixelRatio } = options;
  const readPixelRatio = (): number => getPixelRatio(window.devicePixelRatio, toValue(pixelRatio));
  let mode = initialMode;
  let start: number | undefined;
  let previous: number | undefined;
  let isReadyPending = true;
  let isCameraMissingReported = false;
  // Whether the canvas's box has area as of its last resize. A frame with none runs nothing: a canvas that is not on
  // Screen runs no callback and draws nothing
  let hasArea = false;
  // Keyed by name and message, so a callback that throws the same error on every frame is reported once
  const reported = new Set<unknown>();

  const report = (error: unknown): void => {
    const key = error instanceof Error ? `${error.name}: ${error.message}` : error;
    if (reported.has(key)) return;

    reported.add(key);
    onError(error);
  };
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
  // The newest mounted piece's draw stands in for the default one while that piece is mounted
  const draw = (): boolean => (registry.draws.at(-1)?.draw ?? drawDefault)();
  // The timer is read once per frame and handed to every callback, so they all agree on one delta
  const readClock = (time: number): SceneClock => {
    start ??= time;
    const delta = previous === undefined ? 0 : (time - previous) / MILLISECONDS_PER_SECOND;
    previous = time;
    return { camera: registry.camera.value, delta, elapsed: (time - start) / MILLISECONDS_PER_SECOND };
  };
  // A failing step is reported and the frame goes on: the callbacks after it still run, and the draw still happens
  const runIsolated = (run: () => void): void => {
    getResult(run).match(noop, report);
  };
  // A resize sets the renderer's size and every mounted camera's aspect, with no debounce. A box with no area
  // (hidden, or not laid out yet) keeps the last size, so no aspect is ever NaN, and says so by returning false
  const resize = ({ height, width }: { height: number; width: number }): boolean => {
    hasArea = height > 0 && width > 0;
    // A box that lost its area ends the gap the timer ran through, as a mode change does, so the first frame after it
    // Carries no delta
    if (!hasArea) {
      previous = undefined;
      return false;
    }

    size.height = height;
    size.width = width;
    size.pixelRatio = readPixelRatio();
    renderer.setPixelRatio(size.pixelRatio);
    renderer.setSize(width, height, false);
    for (const camera of registry.cameras) setCameraAspect(camera, { height, width });
    return true;
  };
  // The owed ready signal goes with the first frame that drew, whether the loop drew it or a resize did
  const settleReady = (isDrawn: boolean): void => {
    if (isDrawn && isReadyPending && !registry.isDisposed) {
      isReadyPending = false;
      onReady?.();
    }
  };
  // The timer is read on every tick, and advance reads the same one, so a frame's delta never mixes two time bases
  const runFrame = (): void => {
    if (registry.isDisposed || !hasArea) return;
    // A device pixel ratio that changed (a window moved to another screen) resizes the drawing buffer at the new ratio
    if (readPixelRatio() !== size.pixelRatio)
      runIsolated(() => {
        resize(size);
      });
    const clock = readClock(performance.now());
    // The frame walks the list it started with, since each change replaces the list. An entry an earlier callback
    // Removed this frame is skipped, so no callback runs after its piece unmounted, and the list is searched only once
    // It has been replaced
    const { frames } = registry;
    for (const entry of frames)
      if (registry.frames === frames || registry.frames.includes(entry))
        runIsolated(() => {
          entry.callback(clock);
        });
    // A frame callback can synchronously unmount the host and release its renderer
    if (registry.isDisposed) return;
    const isDrawn = getResult(draw).match(
      (drawn) => drawn,
      (error) => {
        report(error);
        return false;
      },
    );
    if (!isDrawn) return;
    for (const { callback } of registry.framesDrawn)
      runIsolated(() => {
        callback(clock);
      });
    settleReady(isDrawn);
  };
  // Sync for the watch that calls it. The renderer's promise is drained by getSynchronizedFunction, not left floating.
  // A mode change ends the gap the timer ran through, so the first frame after it carries no delta
  const setMode = getSynchronizedFunction(async (nextMode: SceneRenderMode) => {
    mode = nextMode;
    previous = undefined;
    await getResultAsync(() => renderer.setAnimationLoop(nextMode === SceneRenderMode.Always ? runFrame : null)).match(
      noop,
      onError,
    );
  });
  // Manual mode draws one frame on each call, and always mode has the loop for that, so the call does nothing there
  const advance = (): void => {
    if (mode === SceneRenderMode.Manual) runFrame();
  };
  // Start: always mode hands the renderer its frame, so the owed frame is the next tick; manual mode draws it now
  const begin = async (): Promise<void> => {
    if (mode === SceneRenderMode.Always)
      await getResultAsync(() => renderer.setAnimationLoop(runFrame)).match(noop, onError);
    else advance();
  };
  // The resize's own draw, in the same callback as the size, so a resized canvas shows its new frame at once
  const redraw = (): void => {
    getResult(draw).match(settleReady, report);
  };
  // A box with no area is reported once, after layout, by the observer that sized the canvas; a mount-time box is not
  const reportNoArea = (): void => {
    report(new SceneNoAreaError());
  };

  return { advance, begin, redraw, reportNoArea, resize, setMode };
};
