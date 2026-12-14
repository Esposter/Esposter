import type { createPinia } from "pinia";

import { testGameState } from "#src/test/fixtures/testGameState.test";
import { describe } from "vitest";

// oxlint-disable-next-line import/no-unassigned-import -- runtime: the import registers the game hooks it needs
import "#src/test/fixtures/headlessGame.test";

export const getTestPinia = (): ReturnType<typeof createPinia> => testGameState.pinia;

describe.todo("getTestPinia");
