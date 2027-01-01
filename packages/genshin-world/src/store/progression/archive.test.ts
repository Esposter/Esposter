import type { Enemy } from "#src/models/enemy/Enemy";
import type { EnemyKind } from "#src/models/enemy/EnemyKind";

import { ArchiveSection } from "#src/models/archive/ArchiveSection";
import { ArchiveTextLoaderMap } from "#src/services/archive/ArchiveTextLoaderMap";
import { ARCHIVE_UNLOCK_QUEST_ID } from "#src/services/archive/constants";
import { readArchiveEntries } from "#src/services/archive/readArchiveEntries";
import { readSceneGroups } from "#src/services/sceneGroup/readSceneGroups";
import { useWorldArchiveStore } from "#src/store/progression/archive";
import { finishTestMainQuests } from "#src/store/progression/quests.fixture";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { worldTables } from "#src/store/session/worldTables.fixture";
import { waitForSynchronizedFunctions } from "@esposter/shared";
import { GameLanguage } from "genshin-text";
import { afterEach, describe, expect, test, vi } from "vitest";
import { nextTick } from "vue";

vi.mock(import("#src/services/archive/readArchiveEntries"));
vi.mock(import("#src/services/sceneGroup/readSceneGroups"));

describe(useWorldArchiveStore, () => {
  const ENEMY_KIND_ID = 21_010_101;
  const ENTRY_ID = 5;
  const BOOK = { bodyId: 2, id: 1, materialId: 10, nameTextId: "3" };
  const sectionEntriesMap = {
    [ArchiveSection.Books]: [BOOK],
    [ArchiveSection.Equipment]: [],
    [ArchiveSection.Geography]: [],
    [ArchiveSection.LivingBeings]: [],
    [ArchiveSection.Materials]: [],
    [ArchiveSection.TravelLog]: [
      { id: 10, nameTextId: "1", questId: 7 },
      { id: 20, nameTextId: "2", questId: 8 },
    ],
    [ArchiveSection.Tutorials]: [],
  };
  const enemyKindMap = new Map([[ENEMY_KIND_ID, { archiveEntryId: ENTRY_ID } as EnemyKind]]);

  const setUpArchive = (...finished: number[]) => {
    const worldSessionStore = startTestWorldSession({ enemyTables: { ...worldTables.enemyTables, enemyKindMap } });
    vi.mocked(readArchiveEntries).mockResolvedValue(sectionEntriesMap);
    vi.mocked(readSceneGroups).mockResolvedValue({ buildings: {}, groups: {} });
    vi.spyOn(ArchiveTextLoaderMap, GameLanguage.English).mockResolvedValue({});
    finishTestMainQuests(...finished);
    const worldArchiveStore = useWorldArchiveStore();
    worldArchiveStore.start({ archiveKillsMap: new Map(), archiveProgressMap: new Map() });
    return { worldArchiveStore, worldSessionStore };
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("unlocking the Archive restores missing Travel Log entries without another completion event", async () => {
    expect.hasAssertions();

    const { worldArchiveStore } = setUpArchive(7);

    expect(worldArchiveStore.isArchiveUnlocked).toBe(false);
    expect(worldArchiveStore.archiveData).toBeUndefined();

    finishTestMainQuests(7, ARCHIVE_UNLOCK_QUEST_ID);
    await nextTick();
    await waitForSynchronizedFunctions();

    expect(worldArchiveStore.archiveData).toBeDefined();
    expect(worldArchiveStore.archiveProgressMap.get(ArchiveSection.TravelLog)).toStrictEqual(new Set([10]));
  });

  test("an already unlocked Archive updates the Travel Log as soon as a quest finishes", async () => {
    expect.hasAssertions();

    const { worldArchiveStore, worldSessionStore } = setUpArchive(7, ARCHIVE_UNLOCK_QUEST_ID);
    await waitForSynchronizedFunctions();

    expect(worldArchiveStore.archiveProgressMap.get(ArchiveSection.TravelLog)).toStrictEqual(new Set([10]));

    finishTestMainQuests(7, 8, ARCHIVE_UNLOCK_QUEST_ID);
    worldSessionStore.events.emit("parentQuestFinish", "8");

    expect(worldArchiveStore.archiveProgressMap.get(ArchiveSection.TravelLog)).toStrictEqual(new Set([10, 20]));
  });

  test("a defeated enemy opens its entry and is counted under it", () => {
    expect.hasAssertions();

    const { worldArchiveStore, worldSessionStore } = setUpArchive();
    worldSessionStore.events.emit("defeatEnemy", { enemyKindId: ENEMY_KIND_ID } as Enemy);
    worldSessionStore.events.emit("defeatEnemy", { enemyKindId: ENEMY_KIND_ID } as Enemy);

    expect({ kills: worldArchiveStore.archiveKillsMap, progress: worldArchiveStore.archiveProgressMap }).toStrictEqual({
      kills: new Map([[ENTRY_ID, 2]]),
      progress: new Map([[ArchiveSection.LivingBeings, new Set([ENTRY_ID])]]),
    });
  });

  test("a volume picked up opens its entry once the Archive is read, and any other item is left for the bag", () => {
    expect.hasAssertions();

    const { worldArchiveStore } = setUpArchive();

    expect(worldArchiveStore.takeBook(BOOK.materialId)).toBe(false);

    worldArchiveStore.archiveData = { sectionEntriesMap, textMap: {} };

    expect(worldArchiveStore.takeBook(BOOK.materialId + 1)).toBe(false);
    expect(worldArchiveStore.takeBook(BOOK.materialId)).toBe(true);
    expect(worldArchiveStore.archiveProgressMap).toStrictEqual(new Map([[ArchiveSection.Books, new Set([BOOK.id])]]));
  });

  test("stopping the store forgets the progress, the defeats and the entries", () => {
    expect.hasAssertions();

    const { worldArchiveStore, worldSessionStore } = setUpArchive();
    worldSessionStore.events.emit("defeatEnemy", { enemyKindId: ENEMY_KIND_ID } as Enemy);
    worldArchiveStore.stop();

    expect({
      archiveData: worldArchiveStore.archiveData,
      kills: worldArchiveStore.archiveKillsMap.size,
      progress: worldArchiveStore.archiveProgressMap.size,
    }).toStrictEqual({ archiveData: undefined, kills: 0, progress: 0 });
  });
});
