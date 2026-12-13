import type { PostPipeline } from "genshin-engine";
import type { Ref } from "vue";

import { measureLoadStep } from "#src/services/loading/measureLoadStep";
import { getResultAsync, noop } from "@esposter/shared";
import { useRafFn, whenever } from "@vueuse/core";
import { onScopeDispose, ref } from "vue";

interface SceneReadyOptions {
  // Asks the canvas for a frame, which a paused world draws only when asked
  advance: () => void;
  // Whether the world is paused under a cover, its canvas drawing only the frames it is asked for
  checkIsPaused: () => boolean;
  // Whether the region the camera stands in has arrived, with its ground
  isRegionDataSettled: Ref<boolean>;
  onReady: () => void;
  postPipeline: Ref<PostPipeline | undefined>;
}
// The world is ready once the ground of its first view and the region the camera stands in have arrived, so what shows
// It never shows the bare water under a ground still streaming in. The settle function is handed back for the terrain's
// Ready event to call
export const useSceneReady = ({
  advance,
  checkIsPaused,
  isRegionDataSettled,
  onReady,
  postPipeline,
}: SceneReadyOptions) => {
  const isTerrainSettled = ref(false);
  // A world left while its view compiles is not ready, which would ready the next session before its ground arrives
  let isDisposed = false;
  onScopeDispose(() => {
    isDisposed = true;
  });
  // The terrain's selection and the regions' reads run in the frame, so a paused world's load moves only on the frames
  // It is asked for. While paused and not yet ready, one is asked for each animation tick, and the pump stops at ready,
  // So a paused world draws only the frames its load needs
  const { pause: stopLoadFrames } = useRafFn(() => {
    if (checkIsPaused()) advance();
  });
  whenever(
    () => isTerrainSettled.value && isRegionDataSettled.value,
    async () => {
      // The view's pipelines, outlines included, compile before the world shows, so its first frame builds none. A
      // Compile that fails is logged and the world shows anyway, drawn without the warm-up, rather than never being
      // Ready
      await getResultAsync(async () => {
        if (!postPipeline.value) return;
        await measureLoadStep("compile", postPipeline.value.compileAsync());
      }).match(noop, (error) => {
        console.error("The Windrise post pipeline failed to compile", error);
      });
      if (isDisposed) return;
      stopLoadFrames();
      onReady();
    },
    { once: true },
  );
  return () => {
    isTerrainSettled.value = true;
  };
};
