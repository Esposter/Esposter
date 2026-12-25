import type { InventoryItem } from "#src/models/inventory/InventoryItem";
import type { WeaponShape } from "#src/models/weapon/WeaponShape";

import { ScreenKind } from "#src/models/screen/ScreenKind";
import { EMPTY_INVENTORY, EMPTY_WALLET } from "#src/services/inventory/constants";
import { flushReads } from "#src/services/shared/flushReads.test";
import { readWeaponShape } from "#src/services/weapon/readWeaponShape";
import { useWorldBagStore } from "#src/store/session/bag";
import { useWorldScreenStore } from "#src/store/session/screen";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { ItemCategory } from "genshin-interface";
import { describe, expect, test, vi } from "vitest";
import { nextTick } from "vue";

vi.mock(import("#src/services/weapon/readWeaponShape"), () => ({
  readWeaponShape: vi.fn<typeof readWeaponShape>(() => Promise.resolve(undefined)),
}));

const createWeaponEntry = (id: number): InventoryItem => ({
  definition: { category: ItemCategory.Weapon, id: id + 1, name: "", rank: 0, rarity: 1, stackLimit: 1 },
  id,
  quantity: 1,
});

describe(useWorldBagStore, () => {
  const firstEntry = createWeaponEntry(0);
  const secondEntry = createWeaponEntry(1);
  const startBag = () => {
    startTestWorldSession(
      {},
      { inventory: { ...EMPTY_INVENTORY, items: [firstEntry, secondEntry] }, wallet: { ...EMPTY_WALLET } },
    );
    const worldBagStore = useWorldBagStore();
    worldBagStore.start();
    return worldBagStore;
  };

  test("a weapon's page opens over the bag with its shape and closes back to it", async () => {
    expect.hasAssertions();

    const shape: WeaponShape = { stacks: [] };
    vi.mocked(readWeaponShape).mockResolvedValueOnce(shape);
    const worldBagStore = startBag();
    const worldScreenStore = useWorldScreenStore();
    worldBagStore.openWeapon(String(firstEntry.id));

    expect(worldScreenStore.screenKind).toBe(ScreenKind.Weapon);
    expect(worldBagStore.isWeaponShapeRead).toBe(false);

    await flushReads();

    expect(worldBagStore.isWeaponShapeRead).toBe(true);
    expect(worldBagStore.weaponShape).toBe(shape);

    worldScreenStore.closeScreen();
    await nextTick();

    expect(worldScreenStore.screenKind).toBe(ScreenKind.Inventory);
    expect(worldBagStore.openEntryId).toBe(String(firstEntry.id));

    worldScreenStore.closeScreen();
    await nextTick();

    expect(worldScreenStore.screenKind).toBe(ScreenKind.World);
    expect(worldBagStore.openEntryId).toBe("");
  });

  test("a shape read after another weapon's page opened is not hung on it", async () => {
    expect.hasAssertions();

    const pendingRead = Promise.withResolvers<undefined | WeaponShape>();
    vi.mocked(readWeaponShape).mockReturnValueOnce(pendingRead.promise);
    const worldBagStore = startBag();
    worldBagStore.openWeapon(String(firstEntry.id));
    worldBagStore.openWeapon(String(secondEntry.id));
    pendingRead.resolve({ stacks: [] });
    await flushReads();

    expect(worldBagStore.isWeaponShapeRead).toBe(true);
    expect(worldBagStore.weaponShape).toBeUndefined();
  });
});
