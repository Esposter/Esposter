import type { TrounceBlossom } from "#src/models/bosses/TrounceBlossom";
import type { Enemy } from "#src/models/enemy/Enemy";
import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { WorldSessionContext } from "#src/models/world/WorldSessionContext";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { useWorldTrounceBlossoms } from "#src/composables/useWorldTrounceBlossoms";
import { EnemyType } from "#src/models/enemy/EnemyType";
import { Currency } from "#src/models/inventory/Currency";
import { MaterialType } from "#src/models/inventory/MaterialType";
import { BlossomKind } from "#src/models/originalResin/BlossomKind";
import { computeAdventureExpAtRank } from "#src/services/adventureRank/computeAdventureExpAtRank";
import { MAX_ADVENTURE_RANK, MORA_PER_EXCESS_ADVENTURE_EXP } from "#src/services/adventureRank/constants";
import { readAdventureRankTables } from "#src/services/adventureRank/readAdventureRankTables";
import {
  NORMAL_BOSS_ADVENTURE_EXP,
  NORMAL_BOSS_MORA,
  WEEKLY_BOSS_ADVENTURE_EXP,
  WEEKLY_BOSS_BILLET_ITEM_IDS,
  WEEKLY_BOSS_DREAM_SOLVENT_ITEM_ID,
  WEEKLY_BOSS_GEM_ITEM_IDS,
  WEEKLY_BOSS_MORA,
  WEEKLY_BOSS_TALENT_DROPS,
  WEEKLY_BOSS_TALENT_ITEM_IDS,
} from "#src/services/bosses/constants";
import { checkIsEnemyKindId } from "#src/services/enemy/checkIsEnemyKindId";
import { checkIsEnemyRespawned } from "#src/services/enemy/checkIsEnemyRespawned";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { EMPTY_INVENTORY, EMPTY_WALLET } from "#src/services/inventory/constants";
import { countInventoryItem } from "#src/services/inventory/countInventoryItem";
import { BlossomClaimResinMap } from "#src/services/originalResin/BlossomClaimResinMap";
import { computeBlossomClaimOffers } from "#src/services/originalResin/computeBlossomClaimOffers";
import { EMPTY_GENSHIN_SAVE } from "#src/services/save/constants";
import { readGenshinSave } from "#src/services/save/readGenshinSave";
import { flushReads } from "#src/services/shared/flushReads.test";
import { createWorldClock } from "#src/services/time/createWorldClock.test";
import { readCatalogue } from "#src/services/world/readCatalogue";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { startTestWorldFriendship } from "#src/store/progression/friendship.fixture";
import { finishTestMainQuests } from "#src/store/progression/quests.fixture";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { useWorldTablesStore } from "#src/store/session/tables";
import { worldTables } from "#src/store/session/worldTables.fixture";
import { startTestWorldGround } from "#src/store/world/ground.fixture";
import { useWorldMapStore } from "#src/store/world/map";
import { takeOne } from "@esposter/shared";
import { InteractionKind } from "genshin-interface";
import { ENGLISH_GAME_TEXT, GameTextKey } from "genshin-text";
import { storeToRefs } from "pinia";
import { describe, expect, test, vi } from "vitest";
import { ref, shallowRef } from "vue";

const adventureRankTables = await readAdventureRankTables(GAME_DATA_LOCAL_BASE_URL);
const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const catalogue = await readCatalogue(GAME_DATA_LOCAL_BASE_URL);
const createTrounceSave = () => ({ lastTeleportAts: new Map(), trounceBlossoms: new Map() });

describe(useWorldTrounceBlossoms, () => {
  const SPAWN_KEY = "id";
  // The map fixture's player stands in the Sea of Clouds, and the far point is past every area's outline
  const SEA_OF_CLOUDS_ID = "sea-of-clouds";
  const OUTSIDE_EVERY_AREA = { x: 1e6, z: 1e6 };
  const UNIQUE_DROP_ID = 9003;
  const UNIQUE_DROP_NAME_TEXT_ID = "9003";
  // The epoch is a Thursday on the server's clock, so four days on at eight in the morning is the Monday after
  // That week's reset
  const epoch = Temporal.Instant.fromEpochMilliseconds(0);
  const nextWeek = epoch.add({ hours: 4 * 24 });
  const materialDataMap = new Map<number, MaterialData>([
    [
      UNIQUE_DROP_ID,
      {
        id: UNIQUE_DROP_ID,
        materialType: MaterialType.Exchange,
        nameTextId: UNIQUE_DROP_NAME_TEXT_ID,
        rank: 0,
        rarity: 0,
        stackLimit: 99,
      },
    ],
  ]);
  const savedState = readGenshinSave(EMPTY_GENSHIN_SAVE, {}, new Map(), new Map(), new Map());
  const maxAdventureExp = computeAdventureExpAtRank(adventureRankTables.levels, MAX_ADVENTURE_RANK);
  const ascensionQuestIds = new Set([25_001, 25_005, 25_009, 25_011]);
  const createNormalBoss = (): TrounceBlossom => ({
    claimedAts: [],
    kind: BlossomKind.NormalBoss,
    place: { x: 1, z: 2 },
    uniqueDropId: UNIQUE_DROP_ID,
  });

  // The session as it stands at the epoch, with the given context and a wallet to pay and spend from
  const startEpochSession = (overrides: Partial<WorldSessionContext> = {}, wallet: Wallet = { ...EMPTY_WALLET }) => {
    const worldSessionStore = startTestWorldSession(
      { getWorldNow: () => epoch, worldNow: shallowRef(epoch), ...overrides },
      { inventory: { ...EMPTY_INVENTORY }, wallet },
    );
    // The Adventure EXP a claim gains is the rank store's to take, and a claim over a store that has not started has
    // None to gain
    const worldAdventureRankStore = useWorldAdventureRankStore();
    vi.spyOn(worldAdventureRankStore, "gainWorldAdventureExp").mockImplementation(() => {});
    return worldSessionStore;
  };

  // A kind only a Spiral Abyss chamber fights is outside the enum, so its traits are its family's defaults, not an
  // Entry of the traits map, and its defeat must still reach the listeners after the blossom's
  test("a defeat of a kind outside the enum reaches the listeners after the trounce blossom's", () => {
    expect.hasAssertions();

    const abyssOnlyKind = takeOne([...enemyTables.enemyKindMap.values()].filter(({ id }) => !checkIsEnemyKindId(id)));
    const { events } = startEpochSession();
    startTestWorldGround();
    startTestWorldFriendship();
    useWorldTrounceBlossoms({
      catalogue,
      emitGrant: () => {},
      enemyKindMap: enemyTables.enemyKindMap,
      savedState: createTrounceSave(),
    });
    const defeatListener = vi.fn<(enemy: Enemy) => void>();
    events.on("defeatEnemy", defeatListener);
    const enemy = createEnemy(
      enemyTables,
      [],
      { enemyKindId: abyssOnlyKind.id, id: "1", level: 1, patrol: [], position: { x: 0, z: 0 } },
      "1",
    );
    events.emit("defeatEnemy", enemy);

    expect(defeatListener).toHaveBeenCalledExactlyOnceWith(enemy);
  });

  test("a teleport is kept under the area it lands in, and a landing outside every area under the empty id", () => {
    expect.hasAssertions();

    const { events } = startEpochSession();
    startTestWorldGround();
    startTestWorldFriendship();
    const { lastTeleportAts } = useWorldTrounceBlossoms({
      catalogue,
      emitGrant: () => {},
      enemyKindMap: new Map(),
      savedState: createTrounceSave(),
    });
    events.emit("teleport", { heightOffset: 0, point: { x: -2390, z: -1560 }, yaw: 0 });
    events.emit("teleport", { heightOffset: 0, point: OUTSIDE_EVERY_AREA, yaw: 0 });

    expect([...lastTeleportAts.value.keys()]).toStrictEqual([SEA_OF_CLOUDS_ID, ""]);
  });

  test("an unclaimed blossom keeps the boss defeated until the player teleports away", () => {
    expect.hasAssertions();

    // The boss is defeated at the epoch in the Sea of Clouds, and the player jumps out of that area a second later
    const teleportedAt = epoch.add({ seconds: 1 });
    startEpochSession({ getWorldNow: () => teleportedAt });
    startTestWorldGround();
    startTestWorldFriendship();
    const { lastTeleportAts, trounceBlossoms } = useWorldTrounceBlossoms({
      catalogue,
      emitGrant: () => {},
      enemyKindMap: new Map(),
      savedState: createTrounceSave(),
    });
    trounceBlossoms.value = new Map<string, TrounceBlossom>([[SPAWN_KEY, createNormalBoss()]]);
    const checkIsBossRespawned = () =>
      checkIsEnemyRespawned(
        [EnemyType.Boss],
        epoch,
        teleportedAt,
        SEA_OF_CLOUDS_ID,
        lastTeleportAts.value,
        trounceBlossoms.value.get(SPAWN_KEY),
      );

    expect(checkIsBossRespawned()).toBe(false);

    const worldMapStore = useWorldMapStore();
    worldMapStore.jumpTo({ heightOffset: 0, point: OUTSIDE_EVERY_AREA, yaw: 0 });

    expect(checkIsBossRespawned()).toBe(true);
  });

  test("a weekly boss's Trounce Blossom is offered again once the weekly reset passes", () => {
    expect.hasAssertions();

    const clock = createWorldClock(epoch.add({ hours: 1 }));
    startTestWorldSession({ getWorldNow: clock.getWorldNow, worldNow: clock.worldNow });
    startTestWorldGround();
    startTestWorldFriendship();
    const { trounceBlossomInteractables, trounceBlossoms } = useWorldTrounceBlossoms({
      catalogue,
      emitGrant: () => {},
      enemyKindMap: new Map(),
      savedState: createTrounceSave(),
    });
    trounceBlossoms.value = new Map<string, TrounceBlossom>([
      [SPAWN_KEY, { claimedAts: [epoch], kind: BlossomKind.WeeklyBoss, place: { x: 1, z: 2 } }],
    ]);

    expect(trounceBlossomInteractables.value).toStrictEqual([]);

    clock.moveTo(nextWeek);

    expect(trounceBlossomInteractables.value).toStrictEqual([
      {
        id: SPAWN_KEY,
        kind: InteractionKind.Claim,
        name: ENGLISH_GAME_TEXT[GameTextKey.TrounceBlossom],
        position: { x: 1, y: 0, z: 2 },
      },
    ]);
  });

  test("a normal boss's claim pays its Adventure EXP once", async () => {
    expect.hasAssertions();

    const adventureExp = ref(0);
    startEpochSession(
      { materialDataMap, nameText: { [UNIQUE_DROP_NAME_TEXT_ID]: "" } },
      { ...EMPTY_WALLET, [Currency.OriginalResin]: BlossomClaimResinMap[BlossomKind.NormalBoss] },
    );
    const worldAdventureRankStore = useWorldAdventureRankStore();
    vi.spyOn(worldAdventureRankStore, "gainWorldAdventureExp").mockImplementation((amount) => {
      adventureExp.value += amount;
    });
    startTestWorldGround();
    startTestWorldFriendship([{ exp: 0, level: 1 }]);
    const { chooseTrounceBlossomClaim, openTrounceBlossomClaim, trounceBlossoms } = useWorldTrounceBlossoms({
      catalogue,
      emitGrant: () => {},
      enemyKindMap: new Map(),
      savedState: createTrounceSave(),
    });
    trounceBlossoms.value = new Map<string, TrounceBlossom>([[SPAWN_KEY, createNormalBoss()]]);
    await flushReads();

    openTrounceBlossomClaim(SPAWN_KEY, epoch);
    chooseTrounceBlossomClaim(epoch, 0, () => 0);

    expect(adventureExp.value).toStrictEqual(NORMAL_BOSS_ADVENTURE_EXP);
  });

  test("a normal boss claim at the Adventure Rank cap pays the boss's EXP overflow once", () => {
    expect.hasAssertions();

    const worldSessionStore = startEpochSession(
      { materialDataMap, nameText: { [UNIQUE_DROP_NAME_TEXT_ID]: "" } },
      { ...EMPTY_WALLET, [Currency.OriginalResin]: BlossomClaimResinMap[BlossomKind.NormalBoss] },
    );
    const { wallet } = storeToRefs(worldSessionStore);
    finishTestMainQuests(...ascensionQuestIds);
    const worldAdventureRankStore = useWorldAdventureRankStore();
    vi.mocked(worldAdventureRankStore.gainWorldAdventureExp).mockRestore();
    useWorldTablesStore().fill({ ...worldTables, adventureRankTables });
    worldAdventureRankStore.start({
      adventureExp: maxAdventureExp,
      adventureRankRewardsClaimed: [],
      worldLevelAdjustment: savedState.worldLevelAdjustment,
    });
    startTestWorldGround();
    startTestWorldFriendship([{ exp: 0, level: 1 }]);
    const { chooseTrounceBlossomClaim, openTrounceBlossomClaim, trounceBlossoms } = useWorldTrounceBlossoms({
      catalogue,
      emitGrant: () => {},
      enemyKindMap: new Map(),
      savedState: createTrounceSave(),
    });
    trounceBlossoms.value = new Map<string, TrounceBlossom>([[SPAWN_KEY, createNormalBoss()]]);
    openTrounceBlossomClaim(SPAWN_KEY, epoch);
    chooseTrounceBlossomClaim(epoch, 0, () => 0);

    expect(wallet.value[Currency.Mora]).toBe(
      takeOne(NORMAL_BOSS_MORA, 0) + NORMAL_BOSS_ADVENTURE_EXP * MORA_PER_EXCESS_ADVENTURE_EXP,
    );
  });

  test("a weekly boss's claim spends its offer's resin and pays its talent materials and Mora", () => {
    expect.hasAssertions();

    // The row a World Level reads, Domain Level VI, is the one of the constants that pays both a talent count and a
    // Chance
    const WORLD_LEVEL = 6;
    const ROW = 5;
    // Every item a draw can pay, since a zero draw hits each chance, so each one needs its material row to be granted
    const itemIds = [
      ...WEEKLY_BOSS_TALENT_ITEM_IDS,
      ...WEEKLY_BOSS_BILLET_ITEM_IDS,
      ...WEEKLY_BOSS_GEM_ITEM_IDS.flat(),
      WEEKLY_BOSS_DREAM_SOLVENT_ITEM_ID,
    ];
    const names: Readonly<Record<string, string>> = Object.fromEntries(itemIds.map((id) => [String(id), ""]));
    const weeklyMaterialDataMap = new Map<number, MaterialData>(
      itemIds.map((id) => [
        id,
        { id, materialType: MaterialType.Exchange, nameTextId: String(id), rank: 0, rarity: 0, stackLimit: 99 },
      ]),
    );
    const offer = takeOne(computeBlossomClaimOffers(BlossomKind.WeeklyBoss, 0), 0);
    const adventureExp = ref(0);
    const worldSessionStore = startEpochSession(
      { materialDataMap: weeklyMaterialDataMap, nameText: names },
      { ...EMPTY_WALLET, [Currency.OriginalResin]: offer.resin + 1 },
    );
    const worldAdventureRankStore = useWorldAdventureRankStore();
    vi.spyOn(worldAdventureRankStore, "gainWorldAdventureExp").mockImplementation((amount) => {
      adventureExp.value += amount;
    });
    const { inventory, wallet } = storeToRefs(worldSessionStore);
    startTestWorldGround();
    startTestWorldFriendship([{ exp: 0, level: 1 }]);
    const { chooseTrounceBlossomClaim, openTrounceBlossomClaim, trounceBlossoms } = useWorldTrounceBlossoms({
      catalogue,
      emitGrant: () => {},
      enemyKindMap: new Map(),
      savedState: createTrounceSave(),
    });
    trounceBlossoms.value = new Map<string, TrounceBlossom>([
      [SPAWN_KEY, { claimedAts: [], kind: BlossomKind.WeeklyBoss, place: { x: 1, z: 2 } }],
    ]);
    openTrounceBlossomClaim(SPAWN_KEY, epoch);
    chooseTrounceBlossomClaim(epoch, WORLD_LEVEL, () => 0);

    expect(wallet.value[Currency.OriginalResin]).toBe(1);
    expect(wallet.value[Currency.Mora]).toBe(takeOne(WEEKLY_BOSS_MORA, ROW));
    expect(countInventoryItem(inventory.value.items, takeOne(WEEKLY_BOSS_TALENT_ITEM_IDS, 0))).toBe(
      takeOne(WEEKLY_BOSS_TALENT_DROPS, ROW).count + 1,
    );
    expect(adventureExp.value).toStrictEqual(WEEKLY_BOSS_ADVENTURE_EXP);
  });
});
