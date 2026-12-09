import { injectSceneRegistry } from "#src/internal/injectSceneRegistry";
import { onScopeDispose } from "vue";

// Replaces the canvas's default draw while the piece is mounted. Returning false says nothing was drawn, so the
// Frame stays owed
export const useSceneDraw = (draw: () => boolean): void => {
  const registry = injectSceneRegistry();
  const previous = registry.draw;
  registry.draw = draw;
  onScopeDispose(() => {
    if (registry.draw === draw) registry.draw = previous;
  });
};
