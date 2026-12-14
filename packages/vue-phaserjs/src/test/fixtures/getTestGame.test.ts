import type { Game } from "phaser";

import { testGameState } from "#src/test/fixtures/testGameState.test";
import { describe } from "vitest";

// oxlint-disable-next-line import/no-unassigned-import -- runtime: the import registers the game hooks it needs
import "#src/test/fixtures/headlessGame.test";

export const getTestGame = (): Game => testGameState.game;

describe.todo("getTestGame");
