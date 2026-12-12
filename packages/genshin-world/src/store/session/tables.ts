import type { WorldStaticTables } from "#src/models/world/WorldStaticTables";

import { NotInitializedError } from "@esposter/shared";
import { defineStore } from "pinia";
import { computed, shallowRef } from "vue";

// The game's tables and the world's own records, which the session root fills before any other store starts. A store
// Reads a table by dot in a computed or a function, and `getTables` throws before the fill, so none is read empty
export const useWorldTablesStore = defineStore("world/tables", () => {
  const tables = shallowRef<WorldStaticTables>();
  const getTables = () => {
    if (!tables.value) throw new NotInitializedError("WorldTablesStore");
    return tables.value;
  };
  const adventureRankTables = computed(() => getTables().adventureRankTables);
  const artifactMainAffixPools = computed(() => getTables().artifactMainAffixPools);
  const artifactRarityDataMap = computed(() => getTables().artifactRarityDataMap);
  const catalogue = computed(() => getTables().catalogue);
  const characterIdPackReaderMap = computed(() => getTables().characterIdPackReaderMap);
  const characterTalentKits = computed(() => getTables().characterTalentKits);
  const craftingBenchPlace = computed(() => getTables().craftingBenchPlace);
  const enemyTables = computed(() => getTables().enemyTables);
  const frostbearingTreeLevels = computed(() => getTables().frostbearingTreeLevels);
  const frostbearingTreePlaces = computed(() => getTables().frostbearingTreePlaces);
  const gameDataBaseUrl = computed(() => getTables().gameDataBaseUrl);
  const gameText = computed(() => getTables().gameText);
  const hudInterfaceRects = computed(() => getTables().hudInterfaceRects);
  const itemRooms = computed(() => getTables().itemRooms);
  const language = computed(() => getTables().language);
  const loadTipTables = computed(() => getTables().loadTipTables);
  const materialDataMap = computed(() => getTables().materialDataMap);
  const monumentPlaces = computed(() => getTables().monumentPlaces);
  const nameText = computed(() => getTables().nameText);
  const regionCityIds = computed(() => getTables().regionCityIds);
  const reliquaryPieceEntryMap = computed(() => getTables().reliquaryPieceEntryMap);
  const reliquarySets = computed(() => getTables().reliquarySets);
  const resinParam = computed(() => getTables().resinParam);
  const seelies = computed(() => getTables().seelies);
  const shrineKeySources = computed(() => getTables().shrineKeySources);
  const shrinePlaces = computed(() => getTables().shrinePlaces);
  const startingCharacterIdKitMap = computed(() => getTables().startingCharacterIdKitMap);
  const statTables = computed(() => getTables().statTables);
  const timeTrialPlaces = computed(() => getTables().timeTrialPlaces);
  const weaponDataMap = computed(() => getTables().statTables.weaponDataMap);
  const wildlifePlaces = computed(() => getTables().wildlifePlaces);
  const windriseData = computed(() => getTables().windriseData);
  const setTables = (nextTables: WorldStaticTables) => {
    tables.value = nextTables;
  };
  const stop = () => {
    tables.value = undefined;
  };
  return {
    adventureRankTables,
    artifactMainAffixPools,
    artifactRarityDataMap,
    catalogue,
    characterIdPackReaderMap,
    characterTalentKits,
    craftingBenchPlace,
    enemyTables,
    frostbearingTreeLevels,
    frostbearingTreePlaces,
    gameDataBaseUrl,
    gameText,
    getTables,
    hudInterfaceRects,
    itemRooms,
    language,
    loadTipTables,
    materialDataMap,
    monumentPlaces,
    nameText,
    regionCityIds,
    reliquaryPieceEntryMap,
    reliquarySets,
    resinParam,
    seelies,
    setTables,
    shrineKeySources,
    shrinePlaces,
    startingCharacterIdKitMap,
    statTables,
    stop,
    timeTrialPlaces,
    weaponDataMap,
    wildlifePlaces,
    windriseData,
  };
});
