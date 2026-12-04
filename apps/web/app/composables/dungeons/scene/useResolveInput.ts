import type { AInputResolver } from "#src/models/resolvers/dungeons/AInputResolver";
import type { SceneWithPlugins } from "vue-phaserjs";

import { useControlsStore } from "#src/store/dungeons/controls";
import { getResultAsync, noop } from "@esposter/shared";
import { useInputStore } from "vue-phaserjs";

// Reads this frame's input once, then offers it to each resolver in priority order and stops at the first that
// Claims it — so one keypress never reaches two resolvers. The order is the scene's own, in its
// `getActiveInputResolvers`. A resolver after the first runs after an await, once the frame's update has run, which
// May have paused input with a fade, so the chain ends when input paused after it was read. A frame that read input
// Already paused runs the whole chain, since the world resolver also ticks its NPCs
export const useResolveInput = (inputResolvers: AInputResolver[]) => {
  const controlsStore = useControlsStore();
  const { controls } = storeToRefs(controlsStore);
  const inputStore = useInputStore();
  const { isInputActive } = storeToRefs(inputStore);
  // The scene's update event is the frame loop, which drops whatever its listener returns — so the resolution
  // Reports its own failure rather than leaving one rejection per frame with no handler
  return (scene: SceneWithPlugins) =>
    getResultAsync(async () => {
      const justDownInput = controls.value.getInput(true);
      const input = controls.value.getInput();
      const wasInputActive = isInputActive.value;
      for (const inputResolver of inputResolvers)
        if ((await inputResolver.handleInput(scene, justDownInput, input)) || (wasInputActive && !isInputActive.value))
          return;
    }).match(noop, console.error);
};
