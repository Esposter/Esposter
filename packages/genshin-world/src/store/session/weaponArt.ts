import type { ItemArtRegion } from "genshin-interface";

import { ArchiveSection } from "#src/models/archive/ArchiveSection";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { readWeaponIcon } from "#src/services/weapon/readWeaponIcon";
import { toWeaponArt } from "#src/services/weapon/toWeaponArt";
import { useWorldArchiveStore } from "#src/store/progression/archive";
import { useWorldRecordsStore } from "#src/store/session/records";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { getSynchronizedFunction } from "@esposter/shared";
import { ItemCategory } from "genshin-interface";
import { defineStore } from "pinia";
import { computed, shallowReactive, watch } from "vue";

// The art of the weapons the open screen lists, by the weapon's id: the bag's own, the ones Paimon's Bargains turns
// Through and the ones whose Archive entries are open. Each is read the first time a screen lists it and held after, so
// A tile shows its rarity's face alone until its art is read. The session starts it as it mounts and stops it as it
// Unmounts, so a second session reads its own
export const useWorldWeaponArtStore = defineStore("world/weaponArt", () => {
  const worldArchiveStore = useWorldArchiveStore();
  const worldRecordsStore = useWorldRecordsStore();
  const worldScreenStore = useWorldScreenStore();
  const worldSessionStore = useWorldSessionStore();
  const { runInSession } = worldSessionStore;
  const worldTablesStore = useWorldTablesStore();
  const weaponIdArtMap = shallowReactive(new Map<number, ItemArtRegion[]>());
  const readWeaponIds = new Set<number>();
  let stopWatch: (() => void) | undefined;
  const listedWeaponIds = computed((): number[] => {
    if (worldScreenStore.screenKind === ScreenKind.Inventory)
      return worldSessionStore.inventory.items
        .filter(({ definition }) => definition.category === ItemCategory.Weapon)
        .map(({ definition }) => definition.id);
    else if (worldScreenStore.screenKind === ScreenKind.PaimonsBargains) {
      const { blackcliffWeaponIds = [], royalWeaponIds = [] } = worldRecordsStore.records.paimonsBargainsRotation ?? {};
      return [...blackcliffWeaponIds, ...royalWeaponIds];
    } else if (worldScreenStore.screenKind === ScreenKind.Archive)
      return [...(worldArchiveStore.archiveProgressMap.get(ArchiveSection.Equipment) ?? [])];
    return [];
  });
  const readWeaponArt = (weaponId: number) => {
    const weaponType = worldTablesStore.statTables.weaponDataMap.get(weaponId)?.weaponType;
    if (!weaponType || readWeaponIds.has(weaponId)) return;
    readWeaponIds.add(weaponId);
    getSynchronizedFunction(() =>
      runInSession(
        () => readWeaponIcon(worldTablesStore.gameDataBaseUrl, weaponId),
        (icon) => {
          if (icon) weaponIdArtMap.set(weaponId, toWeaponArt(icon, weaponType));
        },
        // An icon that fails to read leaves its tile bare, and the next screen to list it reads it again
        () => {
          readWeaponIds.delete(weaponId);
        },
      ),
    )();
  };
  const stop = () => {
    stopWatch?.();
    stopWatch = undefined;
    weaponIdArtMap.clear();
    readWeaponIds.clear();
  };
  const start = () => {
    stopWatch = watch(listedWeaponIds, (weaponIds) => {
      for (const weaponId of weaponIds) readWeaponArt(weaponId);
    });
  };

  return { start, stop, weaponIdArtMap };
});
