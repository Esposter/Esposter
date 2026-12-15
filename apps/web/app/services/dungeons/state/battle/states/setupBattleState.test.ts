import { Save } from "#shared/models/dungeons/data/Save";
import { useDungeonsStore } from "#src/store/dungeons/index";
import { createPinia, setActivePinia, storeToRefs } from "pinia";
import { beforeEach, describe } from "vitest";

// Gives every test of the suite that calls it a fresh Pinia with an empty save, which the dungeons store reads
export const setupBattleState = () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    const dungeonsStore = useDungeonsStore();
    const { save } = storeToRefs(dungeonsStore);
    save.value = new Save();
  });
};

describe.todo("setupBattleState");
