import type { PhaserEvents } from "#src/models/phaser/PhaserEvents";

import { Save } from "#shared/models/dungeons/data/Save";
import { phaserEventEmitter } from "#src/services/phaser/phaserEventEmitter";
import { useDungeonsStore } from "#src/store/dungeons/index";
import { createPinia, setActivePinia, storeToRefs } from "pinia";
import { afterEach, beforeEach, describe, vi } from "vitest";

// The player component is not mounted by a world suite, so a handler stands in for it and records the teleport it is
// Sent. Each test gets a fresh Pinia with an empty save, and the handler is removed after it
export const setupPlayerTeleport = () => {
  const teleport = vi.fn<PhaserEvents["playerTeleport"]>();

  beforeEach(() => {
    phaserEventEmitter.on("playerTeleport", teleport);
    setActivePinia(createPinia());
    const dungeonsStore = useDungeonsStore();
    const { save } = storeToRefs(dungeonsStore);
    save.value = new Save();
  });

  afterEach(() => {
    phaserEventEmitter.off("playerTeleport", teleport);
  });

  return teleport;
};

describe.todo("setupPlayerTeleport");
