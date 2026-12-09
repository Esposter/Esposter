import { injectSceneRegistry } from "#src/internal/services/injectSceneRegistry";
import { onScopeDispose } from "vue";

// Replaces the canvas's default draw while the piece is mounted. Returning false says nothing was drawn, so the
// Frame stays owed. Draws stack: when a piece unmounts, the newest draw still mounted stands in, wherever it sits
export const useSceneDraw = (draw: () => boolean): void => {
  const registry = injectSceneRegistry();
  // Held in its own entry, so a draw registered twice is two entries and each scope removes its own
  const entry = { draw };
  registry.draws = [...registry.draws, entry];
  onScopeDispose(() => {
    const index = registry.draws.indexOf(entry);
    if (index !== -1) registry.draws = registry.draws.toSpliced(index, 1);
  });
};
