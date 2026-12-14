import { usePhaserStore } from "#src/store/index";
import { testGameState } from "#src/test/fixtures/testGameState.test";
import { NotInitializedError } from "@esposter/shared";
import { Core, Game, HEADLESS } from "phaser";
import { createPinia, setActivePinia, storeToRefs } from "pinia";
import { afterAll, beforeAll, describe } from "vitest";
import { createApp } from "vue";

// The hooks every helper of this fixture loads: a suite that imports one of them gets its game and pinia set up for it
beforeAll(async () => {
  const app = createApp({});
  const pinia = createPinia();
  testGameState.pinia = pinia;
  app.use(pinia);
  setActivePinia(pinia);
  const testGame = new Game({ audio: { noAudio: true }, scene: [], type: HEADLESS });
  testGameState.game = testGame;
  if (!testGame.isBooted) throw new NotInitializedError(Game.name);
  // Boot is synchronous, but the base textures load after the constructor, as in a browser, so the scene manager's
  // First boot and the loop's start follow READY: wait for it before the loop is stopped below
  await new Promise((resolve) => {
    testGame.events.once(Core.Events.READY, resolve);
  });
  // Stop the automatic Request Animation Frame (RAF) loop — the browser API that drives
  // Phaser's game loop — so it never fires testGame.step() unexpectedly during tests.
  testGame.loop.sleep();

  const phaserStore = usePhaserStore();
  const { game } = storeToRefs(phaserStore);
  game.value = testGame;
});

afterAll(() => {
  testGameState.game.destroy(true);
});

describe.todo("headlessGame");
