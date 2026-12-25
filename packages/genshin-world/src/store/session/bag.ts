import type { WeaponShape } from "#src/models/weapon/WeaponShape";

import { ScreenKind } from "#src/models/screen/ScreenKind";
import { readWeaponShape } from "#src/services/weapon/readWeaponShape";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { getSynchronizedFunction } from "@esposter/shared";
import { defineStore } from "pinia";
import { ref, shallowRef, watch } from "vue";

// The bag entry whose page is open over the bag, with the shape that page hangs. The session starts it as it mounts and
// Stops it as it unmounts
export const useWorldBagStore = defineStore("world/bag", () => {
  const worldScreenStore = useWorldScreenStore();
  const worldSessionStore = useWorldSessionStore();
  const { runInSession } = worldSessionStore;
  const worldTablesStore = useWorldTablesStore();
  // The entry whose page is open, which the bag opens on again as the page closes, and "" once the world is back
  const openEntryId = ref("");
  // Whether the open weapon's shape has been read, which it is too for a weapon that has none
  const isWeaponShapeRead = ref(false);
  const weaponShape = shallowRef<WeaponShape>();
  let stopWatch: (() => void) | undefined;
  // Opens the page of a weapon the bag holds, over the bag. A page opened before this one's shape was read keeps it
  const openWeapon = (entryId: string) => {
    const weaponId = worldSessionStore.inventory.items.find(({ id }) => String(id) === entryId)?.definition.id;
    if (!weaponId) return;
    openEntryId.value = entryId;
    isWeaponShapeRead.value = false;
    weaponShape.value = undefined;
    worldScreenStore.screenKind = ScreenKind.Weapon;
    const holdWeaponShape = (shape?: WeaponShape) => {
      if (openEntryId.value !== entryId) return;
      weaponShape.value = shape;
      isWeaponShapeRead.value = true;
    };
    getSynchronizedFunction(() =>
      runInSession(
        () => readWeaponShape(worldTablesStore.gameDataBaseUrl, weaponId),
        (shape) => {
          holdWeaponShape(shape);
        },
        // A shape that fails to read leaves the page's weapon undrawn, and its actions as they are
        () => {
          holdWeaponShape();
        },
      ),
    )();
  };
  const stop = () => {
    stopWatch?.();
    stopWatch = undefined;
    openEntryId.value = "";
    isWeaponShapeRead.value = false;
    weaponShape.value = undefined;
  };
  const start = () => {
    stopWatch = watch(
      () => worldScreenStore.screenKind,
      (screenKind) => {
        if (screenKind === ScreenKind.World) openEntryId.value = "";
      },
    );
  };

  return { isWeaponShapeRead, openEntryId, openWeapon, start, stop, weaponShape };
});
