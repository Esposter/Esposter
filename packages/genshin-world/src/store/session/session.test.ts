import type { Inventory } from "#src/models/inventory/Inventory";

import { Currency } from "#src/models/inventory/Currency";
import { EMPTY_INVENTORY, EMPTY_WALLET } from "#src/services/inventory/constants";
import { flushReads } from "#src/services/shared/flushReads.test";
import { getServerNow } from "#src/services/time/getServerNow";
import { useWorldSessionStore } from "#src/store/session/session";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { useWorldTablesStore } from "#src/store/session/tables";
import { QualityTier } from "genshin-engine";
import { createPinia, setActivePinia } from "pinia";
import { describe, expect, test, vi } from "vitest";
import { shallowRef } from "vue";

describe(useWorldSessionStore, () => {
  test("reads the context it started with", () => {
    expect.hasAssertions();

    startTestWorldSession({ gameDataBaseUrl: " ", nameText: { 0: " " } });
    const worldTablesStore = useWorldTablesStore();

    expect(worldTablesStore.gameDataBaseUrl).toBe(" ");
    expect(worldTablesStore.nameText).toStrictEqual({ 0: " " });
  });

  test("refuses a read of the context before the session has started", () => {
    expect.hasAssertions();

    setActivePinia(createPinia());
    const worldTablesStore = useWorldTablesStore();

    expect(() => worldTablesStore.gameDataBaseUrl).toThrowErrorMatchingInlineSnapshot(
      `[NotInitializedError: WorldTablesStore is not initialized]`,
    );
  });

  test("starts from the saved bag and wallet", () => {
    expect.hasAssertions();

    const inventory: Inventory = { ...EMPTY_INVENTORY, nextId: 1 };
    const wallet = { ...EMPTY_WALLET, [Currency.Primogem]: 1 };
    const worldSessionStore = startTestWorldSession({}, { inventory, wallet });

    expect(worldSessionStore.inventory).toStrictEqual(inventory);
    expect(worldSessionStore.wallet).toStrictEqual(wallet);
  });

  test("announces a bag change to the systems that react to it", () => {
    expect.hasAssertions();

    const worldSessionStore = startTestWorldSession();
    const onBagChange = vi.fn<(inventory: Inventory) => void>();
    worldSessionStore.events.on("bagChange", onBagChange);
    const nextInventory: Inventory = { ...EMPTY_INVENTORY, nextId: 1 };

    worldSessionStore.setInventory(nextInventory);

    expect(worldSessionStore.inventory).toStrictEqual(nextInventory);
    expect(onBagChange).toHaveBeenCalledExactlyOnceWith(nextInventory);
  });

  test("applies a destruction's bag and wallet together", () => {
    expect.hasAssertions();

    const worldSessionStore = startTestWorldSession();
    const inventory: Inventory = { ...EMPTY_INVENTORY, nextId: 1 };
    const wallet = { ...EMPTY_WALLET, [Currency.Primogem]: 1 };
    const { applyDestruction } = worldSessionStore;

    applyDestruction({ inventory, wallet });

    expect(worldSessionStore.inventory).toStrictEqual(inventory);
    expect(worldSessionStore.wallet).toStrictEqual(wallet);
  });

  test("stops clean, so a second session starts from nothing", () => {
    expect.hasAssertions();

    const worldSessionStore = startTestWorldSession(
      {},
      { inventory: { ...EMPTY_INVENTORY, nextId: 1 }, wallet: EMPTY_WALLET },
    );
    const worldTablesStore = useWorldTablesStore();
    const onBagChange = vi.fn<(inventory: Inventory) => void>();
    worldSessionStore.events.on("bagChange", onBagChange);

    worldSessionStore.stop();
    worldTablesStore.stop();

    expect(worldSessionStore.inventory).toStrictEqual(EMPTY_INVENTORY);
    expect(() => worldTablesStore.language).toThrowErrorMatchingInlineSnapshot(
      `[NotInitializedError: WorldTablesStore is not initialized]`,
    );

    worldSessionStore.events.emit("bagChange", EMPTY_INVENTORY);

    expect(onBagChange).not.toHaveBeenCalled();
  });

  test("drops a read's result that settles after its session has stopped", async () => {
    expect.hasAssertions();

    const worldSessionStore = startTestWorldSession();
    const pendingRead = Promise.withResolvers<number>();
    const onResult = vi.fn<(result: number) => void>();
    worldSessionStore.runInSession(() => pendingRead.promise, onResult);

    worldSessionStore.stop();
    pendingRead.resolve(1);
    await flushReads();

    expect(onResult).not.toHaveBeenCalled();
  });

  test("drops a read issued before a restart and applies one issued after it", async () => {
    expect.hasAssertions();

    const getWorldNow = () => getServerNow(0);
    const worldSessionStore = startTestWorldSession();
    const staleRead = Promise.withResolvers<number>();
    const freshRead = Promise.withResolvers<number>();
    const onStale = vi.fn<(result: number) => void>();
    const onFresh = vi.fn<(result: number) => void>();
    worldSessionStore.runInSession(() => staleRead.promise, onStale);

    worldSessionStore.stop();
    worldSessionStore.start(
      { getWorldNow, qualityTier: QualityTier.High, worldNow: shallowRef(getWorldNow()) },
      { inventory: structuredClone(EMPTY_INVENTORY), wallet: { ...EMPTY_WALLET } },
    );
    worldSessionStore.runInSession(() => freshRead.promise, onFresh);
    staleRead.resolve(1);
    freshRead.resolve(2);
    await flushReads();

    expect(onStale).not.toHaveBeenCalled();
    expect(onFresh).toHaveBeenCalledExactlyOnceWith(2);
  });
});
