import type { CharacterSave } from "#src/models/character/CharacterSave";
import type { GenshinSave } from "#src/models/save/GenshinSave";

import { useWorldSaveSync } from "#src/composables/useWorldSaveSync";
import { CombatTalent } from "#src/models/character/CombatTalent";
import { Currency } from "#src/models/inventory/Currency";
import { EMPTY_GENSHIN_SAVE } from "#src/services/save/constants";
import { readGenshinSave } from "#src/services/save/readGenshinSave";
import { useWorldWishStore } from "#src/store/economy/wish";
import { startTestWorldCombat } from "#src/store/encounters/combat.fixture";
import { useWorldAchievementsStore } from "#src/store/progression/achievements";
import { useWorldProfileStore } from "#src/store/progression/profile";
import { useWorldSessionStore } from "#src/store/session/session";
import { BannerKind } from "genshin-interface/save";
import { storeToRefs } from "pinia";
import { assert, describe, expect, test, vi } from "vitest";
import { effectScope, nextTick, shallowRef } from "vue";

describe(useWorldSaveSync, () => {
  const CHARACTER_ID = 6;
  const PRIMOGEMS = 1;
  const COPY_COUNT = 2;
  const LEVEL = 5;
  const HELD_CHARACTER: CharacterSave = {
    artifacts: [],
    ascension: 0,
    constellationCount: 0,
    copyCount: COPY_COUNT,
    id: CHARACTER_ID,
    level: LEVEL,
    stellaFortunaCount: 0,
    talentLevels: {
      [CombatTalent.ElementalBurst]: 1,
      [CombatTalent.ElementalSkill]: 1,
      [CombatTalent.NormalAttack]: 1,
    },
    weapon: { ascension: 0, experience: 0, id: 1, level: 1, refinement: 1 },
  };
  const HELD_SAVE: GenshinSave = {
    ...EMPTY_GENSHIN_SAVE,
    characters: [HELD_CHARACTER],
    companionshipExp: { [CHARACTER_ID]: 0 },
  };
  const EMPTY_SAVED_STATE = readGenshinSave(EMPTY_GENSHIN_SAVE, {}, new Map(), new Map(), new Map());

  test("a held character survives a reload", () => {
    expect.hasAssertions();

    const savedState = readGenshinSave(HELD_SAVE, {}, new Map(), new Map(), new Map());
    const characters = shallowRef(savedState.characters);
    const characterCopyCountMap = shallowRef(savedState.characterCopyCountMap);
    const emitSave = vi.fn<(save: GenshinSave) => void>();
    startTestWorldCombat();
    const scope = effectScope();
    scope.run(() => {
      useWorldSaveSync({
        emitGrant: vi.fn<() => void>(),
        emitSave,
        getSaveState: () => ({
          ...savedState,
          characterCopyCountMap: characterCopyCountMap.value,
          characters: characters.value,
        }),
      });
    });
    // The session hands its roster back as the world holds it, which the sync writes on the change
    characters.value = [...characters.value];
    scope.stop();

    assert.exists(emitSave.mock.lastCall);
    const [emittedSave] = emitSave.mock.lastCall;

    expect(readGenshinSave(emittedSave, {}, new Map(), new Map(), new Map())).toStrictEqual(savedState);
  });

  test("one grant sees all the changes made in the same tick", async () => {
    expect.hasAssertions();

    startTestWorldCombat();
    const worldSessionStore = useWorldSessionStore();
    let latestSave = EMPTY_GENSHIN_SAVE;
    const grants: GenshinSave[] = [];
    const scope = effectScope();
    scope.run(() => {
      useWorldSaveSync({
        emitGrant: () => {
          grants.push(latestSave);
        },
        emitSave: (save) => {
          latestSave = save;
        },
        getSaveState: () => EMPTY_SAVED_STATE,
      });
    });
    const worldWishStore = useWorldWishStore();
    const { wishPityMap } = storeToRefs(worldWishStore);

    worldSessionStore.setWallet({ ...worldSessionStore.wallet, [Currency.Primogem]: PRIMOGEMS });
    const nextId = worldSessionStore.inventory.nextId + 1;
    worldSessionStore.setInventory({ ...worldSessionStore.inventory, nextId });
    wishPityMap.value = {
      ...wishPityMap.value,
      [BannerKind.Standard]: { ...wishPityMap.value[BannerKind.Standard], wishCount: 1 },
    };
    await nextTick();
    scope.stop();

    const [grant] = grants;
    assert.exists(grant);

    expect(grants).toHaveLength(1);
    expect(grant.wallet.currencies[Currency.Primogem]).toBe(PRIMOGEMS);
    expect(grant.inventory.nextId).toBe(nextId);
    expect(grant.wishPity[BannerKind.Standard].wishCount).toBe(1);
  });

  test("emits a grant for an achievement's progress, which carries no bag or wallet change", async () => {
    expect.hasAssertions();

    startTestWorldCombat();
    const emitGrant = vi.fn<() => void>();
    const scope = effectScope();
    scope.run(() => {
      useWorldSaveSync({
        emitGrant,
        emitSave: vi.fn<(save: GenshinSave) => void>(),
        getSaveState: () => EMPTY_SAVED_STATE,
      });
    });

    const worldAchievementsStore = useWorldAchievementsStore();
    worldAchievementsStore.achievementProgressMap = new Map();
    await nextTick();

    expect(emitGrant).toHaveBeenCalledExactlyOnceWith();

    scope.stop();
  });

  test("a profile opened after sync saves the namecard and grants only for the birthday", async () => {
    expect.hasAssertions();

    startTestWorldCombat();
    const NAMECARD_ITEM_ID = 1;
    const emitGrant = vi.fn<() => void>();
    const emitSave = vi.fn<(save: GenshinSave) => void>();
    const scope = effectScope();
    scope.run(() => {
      useWorldSaveSync({ emitGrant, emitSave, getSaveState: () => EMPTY_SAVED_STATE });
    });
    const worldProfileStore = useWorldProfileStore();
    worldProfileStore.setNamecardItemId(NAMECARD_ITEM_ID);
    await nextTick();

    expect(emitGrant).not.toHaveBeenCalled();
    expect(emitSave.mock.lastCall?.[0].namecardItemId).toBe(NAMECARD_ITEM_ID);

    worldProfileStore.chooseTravelerBirthday({ day: 1, month: 1 });
    await nextTick();

    expect(emitGrant).toHaveBeenCalledExactlyOnceWith();

    scope.stop();
  });
});
