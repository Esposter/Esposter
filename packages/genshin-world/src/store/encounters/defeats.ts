import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { GenshinSaveState } from "#src/models/save/GenshinSaveState";

import { withoutMapEntry } from "#src/services/shared/withoutMapEntry";
import { useWorldSaveStore } from "#src/store/session/save";
import { defineStore } from "pinia";
import { shallowRef } from "vue";

// The moments the defeated enemies and bosses come back, by spawn key, on the server's clock, kept with the save. An
// Enemy's moment is the save's, so a defeat in a camp with no boss adds it. A boss's moment is the save's too,
// Since its Return waits on a claim or a teleport the save keeps. The save collects them as they change
export const useWorldDefeatsStore = defineStore("world/defeats", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const bossDefeatMap = shallowRef<ReadonlyMap<string, string>>(new Map());
  const enemyRespawnMap = shallowRef<ReadonlyMap<string, string>>(new Map());
  const start = (savedState: Pick<GenshinSaveState, "bossDefeatMap" | "enemyRespawnMap">) => {
    bossDefeatMap.value = savedState.bossDefeatMap;
    enemyRespawnMap.value = savedState.enemyRespawnMap;
  };
  const stop = () => {
    bossDefeatMap.value = new Map();
    enemyRespawnMap.value = new Map();
  };
  const setEnemyRespawnAt = (spawnKey: string, respawnAt: string) => {
    enemyRespawnMap.value = new Map([...enemyRespawnMap.value, [spawnKey, respawnAt]]);
  };
  const setBossDefeatAt = (spawnKey: string, defeatedAt: string) => {
    bossDefeatMap.value = new Map([...bossDefeatMap.value, [spawnKey, defeatedAt]]);
  };
  // A boss that comes back has no defeat left in the save, its blossom having been claimed or left behind by a teleport
  const forgetBossDefeat = (spawnKey: string) => {
    bossDefeatMap.value = withoutMapEntry(bossDefeatMap.value, spawnKey);
  };
  const toSave = (): Pick<GenshinSave, "bossDefeats" | "enemyRespawns"> => ({
    ...(bossDefeatMap.value.size > 0 && { bossDefeats: Object.fromEntries(bossDefeatMap.value) }),
    enemyRespawns: Object.fromEntries(enemyRespawnMap.value),
  });
  register(toSave, bossDefeatMap, enemyRespawnMap);
  return { bossDefeatMap, enemyRespawnMap, forgetBossDefeat, setBossDefeatAt, setEnemyRespawnAt, start, stop };
});
