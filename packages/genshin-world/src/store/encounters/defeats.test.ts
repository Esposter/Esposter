import { useWorldDefeatsStore } from "#src/store/encounters/defeats";
import { useWorldSaveStore } from "#src/store/session/save";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { storeToRefs } from "pinia";
import { describe, expect, test } from "vitest";

describe(useWorldDefeatsStore, () => {
  const SPAWN_KEY = "spawnKey";
  const DEFEATED_AT = "2026-12-12T00:00:00Z";

  test("forgets a boss defeat once its boss comes back", () => {
    expect.hasAssertions();

    startTestWorldSession();
    const worldDefeatsStore = useWorldDefeatsStore();
    const { bossDefeatMap } = storeToRefs(worldDefeatsStore);
    const { forgetBossDefeat, setBossDefeatAt, start } = worldDefeatsStore;
    start({ bossDefeatMap: new Map(), enemyRespawnMap: new Map() });
    setBossDefeatAt(SPAWN_KEY, DEFEATED_AT);
    forgetBossDefeat(SPAWN_KEY);

    expect(bossDefeatMap.value).toStrictEqual(new Map());
  });

  test("collects a boss defeat into the save, and no boss defeats while none is held", () => {
    expect.hasAssertions();

    startTestWorldSession();
    const worldDefeatsStore = useWorldDefeatsStore();
    const { setBossDefeatAt, start } = worldDefeatsStore;
    const { toSave } = useWorldSaveStore();
    start({ bossDefeatMap: new Map(), enemyRespawnMap: new Map() });

    expect(toSave()).not.toHaveProperty("bossDefeats");

    setBossDefeatAt(SPAWN_KEY, DEFEATED_AT);

    expect(toSave().bossDefeats).toStrictEqual({ [SPAWN_KEY]: DEFEATED_AT });
  });
});
