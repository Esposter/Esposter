import type { SceneWithPlugins } from "#src/models/scene/SceneWithPlugins";

import { Lifecycle } from "#src/models/lifecycle/Lifecycle";
import { runLifecycleListeners } from "#src/services/hooks/runLifecycleListeners";
import { describe } from "vitest";

// oxlint-disable-next-line import/no-unassigned-import -- runtime: the import registers the game hooks it needs
import "#src/test/fixtures/headlessGame.test";

// Advances the scene by firing its onUpdate and onNextTick listeners directly: the HEADLESS renderer is null, so
// Game.step() would fall over in renderer.preRender()
export const stepScene = (scene: SceneWithPlugins, steps = 1): void => {
  for (let step = 0; step < steps; step++) {
    runLifecycleListeners(scene, Lifecycle.Update, false);
    runLifecycleListeners(scene, Lifecycle.NextTick);
  }
};

describe.todo("stepScene");
