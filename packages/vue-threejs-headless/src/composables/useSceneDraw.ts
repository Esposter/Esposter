import { injectSceneRegistry } from "#src/internal/injectSceneRegistry";
import { onScopeDispose } from "vue";

// Replaces the canvas's default draw while the piece is mounted. Returning false says nothing was drawn, so the
// Frame stays owed. Draws stack: when a piece unmounts, the newest draw still mounted stands in, wherever it sits
export const useSceneDraw = (draw: () => boolean): void => {
  const registry = injectSceneRegistry();
  registry.draws = [...registry.draws, draw];
  onScopeDispose(() => {
    const index = registry.draws.indexOf(draw);
    if (index !== -1) registry.draws = registry.draws.toSpliced(index, 1);
  });
};
