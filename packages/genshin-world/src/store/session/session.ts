import type { Inventory } from "#src/models/inventory/Inventory";
import type { InventoryDestruction } from "#src/models/inventory/InventoryDestruction";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { WorldEventMap } from "#src/models/world/WorldEventMap";
import type { WorldSessionContext } from "#src/models/world/WorldSessionContext";

import { computeBagObtainEvents } from "#src/services/achievement/computeBagObtainEvents";
import { DATA_FETCH_RETRY_MS } from "#src/services/constants";
import { EMPTY_INVENTORY, EMPTY_WALLET } from "#src/services/inventory/constants";
import { toInventorySave } from "#src/services/save/toInventorySave";
import { toWalletSave } from "#src/services/save/toWalletSave";
import { runLoggedRead } from "#src/services/shared/runLoggedRead";
import { useWorldSaveStore } from "#src/store/session/save";
import {
  createEvictingPromiseCache,
  getSynchronizedFunction,
  noop,
  NotInitializedError,
  TypedEventEmitter,
} from "@esposter/shared";
import { useTimeoutFn } from "@vueuse/core";
import { defineStore } from "pinia";
import { computed, markRaw, ref, shallowRef } from "vue";

// What every feature of a world session shares and none owns: the context it started with, the one emitter its systems
// React through, and the bag and wallet that pay for and take in nearly every one of them. The session starts it as it
// Mounts and stops it as it unmounts, so a second session starts from nothing
export const useWorldSessionStore = defineStore("world/session", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const events = markRaw(new TypedEventEmitter<WorldEventMap>());
  const context = shallowRef<WorldSessionContext>();
  const inventory = ref<Inventory>(structuredClone(EMPTY_INVENTORY));
  const wallet = ref<Wallet>({ ...EMPTY_WALLET });
  const getContext = () => {
    if (!context.value) throw new NotInitializedError("WorldSessionStore");
    return context.value;
  };
  const worldNow = computed(() => getContext().worldNow.value);
  const qualityTier = computed(() => getContext().qualityTier);
  const getWorldNow = () => getContext().getWorldNow();
  // Set once the world's first frame is drawn, from which the reads a first frame does not need are made
  const isWorldReady = ref(false);
  let readyCallbacks: (() => void)[] = [];
  // The signal of the session running now. Stop aborts it and a new session takes a fresh one, so a read holds the
  // Signal of the session that asked, and a read that settles after that session has stopped applies nothing
  let sessionController = new AbortController();
  // Runs a read for the session running now and applies its result only while that session still runs, so a read that
  // Settles after its session has stopped writes into nothing rather than into the bag, the wallet or the events of the
  // Session that replaced it. An error of a stopped session is silent, as a read nothing is waiting on
  const runInSession = <TResult>(
    read: () => Promise<TResult>,
    onResult: (result: TResult) => void,
    onError: () => void = noop,
  ): Promise<void> => {
    const { signal } = sessionController;
    return runLoggedRead(read, onResult, { checkLive: () => !signal.aborted, onError });
  };
  // Background data may have no next screen visit to retry it. A delayed attempt belongs to the session
  // That scheduled it, even when the same store is reused by the next session.
  const createRetryingRead = <TResult>(read: () => Promise<TResult>, apply: (result: TResult) => void) => {
    const {
      isPending: isRetryScheduled,
      start: retry,
      stop,
    } = useTimeoutFn(
      (signal: AbortSignal) => {
        if (!signal.aborted) load();
      },
      DATA_FETCH_RETRY_MS,
      { immediate: false },
    );
    const load = getSynchronizedFunction(() => {
      stop();
      return runInSession(read, apply, () => {
        retry(sessionController.signal);
      });
    });
    return { isRetryScheduled, load, stop };
  };
  // Create in start for one session's immutable tables. A screen can join the same read. The first
  // Success takes the pending events before handing them to a consumer that may itself emit events.
  const createEventRead = <TResult, TEvent>(
    loadTables: () => Promise<TResult>,
    consume: (tables: TResult, batch: readonly TEvent[]) => void,
  ) => {
    const read = createEvictingPromiseCache(() => "session", loadTables);
    let pending: TEvent[] = [];
    const apply = (tables: TResult) => {
      stop();
      const batch = pending;
      pending = [];
      consume(tables, batch);
    };
    const { isRetryScheduled, load, stop } = createRetryingRead(read, apply);
    const enqueue = (...batch: TEvent[]) => {
      if (batch.length === 0) return;
      const isFirst = pending.length === 0;
      pending.push(...batch);
      if (isFirst || isRetryScheduled.value) load();
    };
    return { apply, enqueue, read };
  };
  const onWorldReady = (callback: () => void) => {
    if (isWorldReady.value) callback();
    else readyCallbacks = [...readyCallbacks, callback];
  };
  // Data needed for the rest of the visit can wait until the first frame. Register in setup so the
  // Retry timer shares the caller's scope, including when the world is already ready.
  const readWhenReady = <TResult>(read: () => Promise<TResult>, apply: (result: TResult) => void) => {
    onWorldReady(createRetryingRead(read, apply).load);
  };
  const markWorldReady = () => {
    isWorldReady.value = true;
    const callbacks = readyCallbacks;
    readyCallbacks = [];
    for (const callback of callbacks) callback();
  };
  const start = (nextContext: WorldSessionContext, savedBag: { inventory: Inventory; wallet: Wallet }) => {
    events.removeAllListeners();
    context.value = nextContext;
    inventory.value = savedBag.inventory;
    wallet.value = savedBag.wallet;
  };
  const stop = () => {
    sessionController.abort();
    sessionController = new AbortController();
    events.removeAllListeners();
    context.value = undefined;
    inventory.value = structuredClone(EMPTY_INVENTORY);
    wallet.value = { ...EMPTY_WALLET };
    isWorldReady.value = false;
    readyCallbacks = [];
  };
  // Every change to the bag goes through here, so the Archive opens the entries of what the bag takes in, and the
  // Achievements count what it takes in as their obtain doings
  const setInventory = (nextInventory: Inventory) => {
    const obtainEvents = computeBagObtainEvents(inventory.value.items, nextInventory.items);
    inventory.value = nextInventory;
    events.emit("bagChange", nextInventory);
    if (obtainEvents.length > 0) events.emit("achievementEvents", obtainEvents);
  };
  const setWallet = (nextWallet: Wallet) => {
    wallet.value = nextWallet;
  };
  // A destroy's bag and wallet are applied together, since what it returns may be currency
  const applyDestruction = ({ inventory: nextInventory, wallet: nextWallet }: InventoryDestruction) => {
    setInventory(nextInventory);
    setWallet(nextWallet);
  };
  // The bag and the wallet as the save holds them
  const toSave = (): Pick<GenshinSave, "inventory" | "wallet"> => ({
    inventory: toInventorySave(inventory.value),
    wallet: toWalletSave(wallet.value),
  });
  register(toSave, inventory, wallet);
  return {
    applyDestruction,
    createEventRead,
    createRetryingRead,
    events,
    getWorldNow,
    inventory,
    markWorldReady,
    onWorldReady,
    qualityTier,
    readWhenReady,
    runInSession,
    setInventory,
    setWallet,
    start,
    stop,
    wallet,
    worldNow,
  };
});
