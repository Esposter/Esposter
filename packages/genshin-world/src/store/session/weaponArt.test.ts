import type { WeaponIcon } from "#src/models/weapon/WeaponIcon";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { ArchiveSection } from "#src/models/archive/ArchiveSection";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { readStatTables } from "#src/services/character/readStatTables";
import { EMPTY_INVENTORY } from "#src/services/inventory/constants";
import { toWeaponDefinition } from "#src/services/inventory/toWeaponDefinition";
import { flushReads } from "#src/services/shared/flushReads.test";
import { readPaimonsBargainsRotation } from "#src/services/shop/readPaimonsBargainsRotation";
import { readWeaponIcon } from "#src/services/weapon/readWeaponIcon";
import { toWeaponArt } from "#src/services/weapon/toWeaponArt";
import { useWorldArchiveStore } from "#src/store/progression/archive";
import { useWorldRecordsStore } from "#src/store/session/records";
import { useWorldScreenStore } from "#src/store/session/screen";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { useWorldTablesStore } from "#src/store/session/tables";
import { useWorldWeaponArtStore } from "#src/store/session/weaponArt";
import { takeOne } from "@esposter/shared";
import { describe, expect, onTestFinished, test, vi } from "vitest";

vi.mock(import("#src/services/weapon/readWeaponIcon"), () => ({
  readWeaponIcon: vi.fn<typeof readWeaponIcon>(() => Promise.resolve(undefined)),
}));

const startWeaponArt = async () => {
  const statTables = await readStatTables(GAME_DATA_LOCAL_BASE_URL);
  const worldSessionStore = startTestWorldSession({ statTables });
  const worldWeaponArtStore = useWorldWeaponArtStore();
  worldWeaponArtStore.start();
  onTestFinished(() => {
    worldWeaponArtStore.stop();
    vi.mocked(readWeaponIcon).mockClear();
  });
  return { statTables, worldSessionStore, worldWeaponArtStore };
};

describe(useWorldWeaponArtStore, () => {
  const icon: WeaponIcon = {
    regions: [
      {
        color: 0,
        loops: [
          [
            [0, 0],
            [1, 0],
            [1, 1],
          ],
        ],
      },
    ],
  };

  test("reads the art of the weapons the bag holds as the bag opens, each once", async () => {
    expect.hasAssertions();

    const { statTables, worldSessionStore, worldWeaponArtStore } = await startWeaponArt();
    const weaponData = takeOne([...statTables.weaponDataMap.values()]);
    const definition = toWeaponDefinition(weaponData, "");
    // Two of one weapon, picked up in the world
    worldSessionStore.setInventory({
      ...EMPTY_INVENTORY,
      items: [0, 1].map((id) => ({ definition, id, quantity: 1 })),
    });
    vi.mocked(readWeaponIcon).mockResolvedValueOnce(icon);
    await flushReads();

    expect(readWeaponIcon).not.toHaveBeenCalled();

    const worldScreenStore = useWorldScreenStore();
    const worldTablesStore = useWorldTablesStore();
    worldScreenStore.screenKind = ScreenKind.Inventory;
    await flushReads();

    expect(readWeaponIcon).toHaveBeenCalledExactlyOnceWith(worldTablesStore.gameDataBaseUrl, weaponData.id);
    expect(worldWeaponArtStore.weaponIdArtMap).toStrictEqual(
      new Map([[weaponData.id, toWeaponArt(icon, weaponData.weaponType)]]),
    );
  });

  test("reads the art of the weapons whose Archive entries are open as the Archive opens", async () => {
    expect.hasAssertions();

    const { statTables } = await startWeaponArt();
    const weaponId = takeOne([...statTables.weaponDataMap.keys()]);
    const worldArchiveStore = useWorldArchiveStore();
    // An open entry that is an artifact set's, which is no weapon, beside the weapon's
    worldArchiveStore.archiveProgressMap = new Map([[ArchiveSection.Equipment, new Set([0, weaponId])]]);
    const worldScreenStore = useWorldScreenStore();
    worldScreenStore.screenKind = ScreenKind.Archive;
    await flushReads();

    expect(vi.mocked(readWeaponIcon).mock.calls.map(([, readWeaponId]) => readWeaponId)).toStrictEqual([weaponId]);
  });

  test("reads the art of the weapons Paimon's Bargains turns through as its screen opens", async () => {
    expect.hasAssertions();

    await startWeaponArt();
    const rotation = await readPaimonsBargainsRotation(GAME_DATA_LOCAL_BASE_URL);
    const worldRecordsStore = useWorldRecordsStore();
    worldRecordsStore.records.paimonsBargainsRotation = rotation;
    const worldScreenStore = useWorldScreenStore();
    worldScreenStore.screenKind = ScreenKind.PaimonsBargains;
    await flushReads();

    expect(vi.mocked(readWeaponIcon).mock.calls.map(([, weaponId]) => weaponId)).toStrictEqual([
      ...rotation.blackcliffWeaponIds,
      ...rotation.royalWeaponIds,
    ]);
  });
});
