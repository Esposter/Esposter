import type { Game } from "phaser";
import type { createPinia } from "pinia";

import { describe } from "vitest";

// The game and pinia the hooks of headlessGame.test set before a suite runs, which the helpers read. Typed as set: the
// Hooks assign both before any test reads them
export const testGameState = {
  game: undefined as unknown as Game,
  pinia: undefined as unknown as ReturnType<typeof createPinia>,
};

describe.todo("testGameState");
