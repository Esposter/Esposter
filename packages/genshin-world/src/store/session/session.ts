import type { Inventory } from "#src/models/inventory/Inventory";
import type { InventoryDestruction } from "#src/models/inventory/InventoryDestruction";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { WorldEvents } from "#src/models/world/WorldEvents";
import type { WorldSessionContext } from "#src/models/world/WorldSessionContext";

import { computeBagObtainEvents } from "#src/services/achievement/computeBagObtainEvents";
import { EMPTY_INVENTORY, EMPTY_WALLET } from "#src/services/inventory/constants";
import { toInventorySave } from "#src/services/save/toInventorySave";
import { toWalletSave } from "#src/services/save/toWalletSave";
import { createWorldEvents } from "#src/services/world/createWorldEvents";
import { useWorldSaveStore } from "#src/store/session/save";
import { NotInitializedError } from "@esposter/shared";
import { defineStore } from "pinia";
import { computed, markRaw, ref, shallowRef } from "vue";

// What every feature of a world session shares and none owns: the context it started with, the one emitter its systems
// React through, and the bag and wallet that pay for and take in nearly every one of them. The session starts it as it
// Mounts and stops it as it unmounts, so a second session starts from nothing
export const useWorldSessionStore = defineStore("world/session", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const events: WorldEvents = markRaw(createWorldEvents());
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
  // Counts the sessions stopped, so a read a session began settles into nothing once that session has stopped, rather
  // Than into the bag, the wallet or the events of the one that replaced it
  let generation = 0;
  const getGeneration = () => generation;
  const onWorldReady = (callback: () => void) => {
    if (isWorldReady.value) callback();
    else readyCallbacks = [...readyCallbacks, callback];
  };
  const markWorldReady = () => {
    isWorldReady.value = true;
    const callbacks = readyCallbacks;
    readyCallbacks = [];
    for (const callback of callbacks) callback();
  };
  const start = (nextContext: WorldSessionContext, savedBag: { inventory: Inventory; wallet: Wallet }) => {
    events.clear();
    context.value = nextContext;
    inventory.value = savedBag.inventory;
    wallet.value = savedBag.wallet;
  };
  const stop = () => {
    generation++;
    events.clear();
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
  register(toSave);
  return {
    applyDestruction,
    events,
    getGeneration,
    getWorldNow,
    inventory,
    markWorldReady,
    onWorldReady,
    qualityTier,
    setInventory,
    setWallet,
    start,
    stop,
    wallet,
    worldNow,
  };
});
