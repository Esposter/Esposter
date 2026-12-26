import type { SceneLoop } from "#src/internal/models/SceneLoop";
import type { SceneRegistry } from "#src/internal/models/SceneRegistry";
import type { SceneCanvasOptions } from "#src/models/SceneCanvasOptions";
import type { SceneContext } from "#src/models/SceneContext";
import type { SceneSize } from "#src/models/SceneSize";
import type { PerspectiveCamera, WebGPURenderer } from "three/webgpu";
import type { ShallowRef } from "vue";

import { applySceneRendererOptions } from "#src/internal/services/applySceneRendererOptions";
import { SCENE_CONTEXT_KEY, SCENE_PARENT_KEY, SCENE_REGISTRY_KEY } from "#src/internal/services/constants";
import { createDefaultRenderer } from "#src/internal/services/createDefaultRenderer";
import { createSceneLoop } from "#src/internal/services/createSceneLoop";
import { getContentBox } from "#src/internal/services/getContentBox";
import { SceneNotReadyError } from "#src/models/SceneNotReadyError";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { getResult, getResultAsync, getSynchronizedFunction, noop } from "@esposter/shared";
import { Scene } from "three/webgpu";

// oxlint-disable-next-line no-restricted-imports -- exception: a canvas provides its context to the pieces under it
import { nextTick, onMounted, onScopeDispose, provide, shallowRef, toValue, watch } from "vue";

// A scene's canvas. The host calls it in setup, when its canvas ref is still null.
// The renderer is made in the host's mounted hook, and isReady turns true only then.
// Pieces mount under v-if="isReady", so every piece's setup sees a renderer.
// Reading one earlier throws SceneNotReadyError.
export const useSceneCanvas = (
  canvas: Readonly<ShallowRef<HTMLCanvasElement | null>>,
  options: SceneCanvasOptions = {},
): SceneContext => {
  const { createRenderer = createDefaultRenderer, onError = console.error, renderMode } = options;
  const readRenderMode = (): SceneRenderMode => toValue(renderMode) ?? SceneRenderMode.Always;
  const isReady = shallowRef(false);
  // One registry per canvas, so two canvases share no frame, camera or draw
  const registry: SceneRegistry = {
    camera: shallowRef<PerspectiveCamera>(),
    cameras: new Set(),
    draws: [],
    frames: [],
    framesDrawn: new Set(),
    isDisposed: false,
  };
  const scene = new Scene();
  const size: SceneSize = { height: 0, pixelRatio: 1, width: 0 };
  let renderer: undefined | WebGPURenderer;
  let loop: SceneLoop | undefined;
  let resizeObserver: ResizeObserver | undefined;
  // A renderer whose init is pending is disposed when the init settles, since init cannot be cut short
  let isInitializing = false;
  // Both calls start in the same tick, so the teardown is complete on return, and the renderer's promises settle after
  const releaseRenderer = getSynchronizedFunction(async (liveRenderer: WebGPURenderer) => {
    await Promise.all([
      getResultAsync(() => liveRenderer.setAnimationLoop(null)).match(noop, onError),
      getResultAsync(() => liveRenderer.dispose()).match(noop, onError),
    ]);
  });

  const context: SceneContext = {
    advance: () => {
      loop?.advance();
    },
    camera: registry.camera,
    isReady,
    get renderer() {
      if (!isReady.value || registry.isDisposed || !renderer) throw new SceneNotReadyError();

      return renderer;
    },
    scene,
    size,
  };
  provide(SCENE_CONTEXT_KEY, context);
  provide(SCENE_REGISTRY_KEY, registry);
  provide(SCENE_PARENT_KEY, scene);
  watch(readRenderMode, (mode) => {
    loop?.setMode(mode);
  });
  // Either order against the pieces: each step is idempotent, so a piece torn down first leaves nothing to free twice
  onScopeDispose(() => {
    registry.isDisposed = true;
    resizeObserver?.disconnect();
    registry.frames = [];
    registry.framesDrawn.clear();
    registry.cameras.clear();
    registry.camera.value = undefined;
    registry.draws = [];
    if (renderer && !isInitializing) releaseRenderer(renderer);
  });

  onMounted(async () => {
    const element = canvas.value;
    if (!element) {
      onError(new SceneNotReadyError());
      return;
    }
    // A createRenderer that throws is the host's failure, reported like any other and no piece mounts
    const sceneRenderer = getResult(() => createRenderer(element))
      .orTee(onError)
      .unwrapOr(undefined);
    if (!sceneRenderer) return;

    applySceneRendererOptions(sceneRenderer, options);
    renderer = sceneRenderer;
    if (sceneRenderer.isWebGPURenderer) {
      isInitializing = true;
      const isInitialized = await getResultAsync(() => sceneRenderer.init()).match(
        () => true,
        (error) => {
          if (!registry.isDisposed) onError(error);
          return false;
        },
      );
      isInitializing = false;
      if (!isInitialized || registry.isDisposed) {
        // Cleared before the dispose, so the teardown that follows does not dispose the same renderer a second time
        renderer = undefined;
        await getResultAsync(() => sceneRenderer.dispose()).match(noop, onError);
        return;
      }
    }
    isReady.value = true;
    await nextTick();
    if (registry.isDisposed) return;

    const sceneLoop = createSceneLoop(sceneRenderer, scene, registry, size, { ...options, onError }, readRenderMode());
    loop = sceneLoop;
    // The canvas's parent sets its box. The first size is read now, so the first frame is drawn at it,
    // As the observer reads it
    const container = element.parentElement ?? element;
    sceneLoop.resize(getContentBox(container));
    resizeObserver = new ResizeObserver((entries) => {
      for (const { contentRect } of entries) {
        if (registry.isDisposed) return;
        if (sceneLoop.resize(contentRect)) sceneLoop.redraw();
        else sceneLoop.reportNoArea();
      }
    });
    resizeObserver.observe(container);
    await sceneLoop.begin();
  });

  return context;
};
