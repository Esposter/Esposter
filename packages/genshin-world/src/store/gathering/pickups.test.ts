import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { QuestEvent } from "#src/models/quest/QuestEvent";
import type { MaterialSourcePlace } from "#src/models/wildlife/MaterialSourcePlace";
import type { WorldSessionContext } from "#src/models/world/WorldSessionContext";
import type { WorldStaticTables } from "#src/models/world/WorldStaticTables";

import { GatheringRespawn } from "#src/models/gathering/GatheringRespawn";
import { Currency } from "#src/models/inventory/Currency";
import { MaterialType } from "#src/models/inventory/MaterialType";
import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";
import { RegionId } from "#src/models/shared/RegionId";
import { readGatheringItems } from "#src/services/gathering/readGatheringItems";
import { readMondstadtGatheringPlaces } from "#src/services/gathering/readMondstadtGatheringPlaces";
import { MORA_ITEM_ID } from "#src/services/inventory/constants";
import { flushReads } from "#src/services/shared/flushReads.test";
import { useWorldPickupsStore } from "#src/store/gathering/pickups";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { startTestWorldGround } from "#src/store/world/ground.fixture";
import { ID_SEPARATOR } from "@esposter/shared";
import { InteractionKind } from "genshin-interface";
import { assert, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/gathering/readGatheringItems"));
vi.mock(import("#src/services/gathering/readMondstadtGatheringPlaces"));

describe(useWorldPickupsStore, () => {
  const SOURCE = { id: "a", position: { x: 1, z: 2 } };
  const MORA_COUNT = 1;
  const GROUND_HEIGHT = 1;
  const material: MaterialData = {
    id: 1,
    materialType: MaterialType.Exchange,
    nameTextId: "1",
    rank: 1,
    rarity: 1,
    stackLimit: 99,
  };

  const setUpPickups = (
    regionMaterialSourceMap = new Map<RegionId, MaterialSourcePlace[]>(),
    overrides: Partial<WorldSessionContext & WorldStaticTables> = {},
  ) => {
    const worldSessionStore = startTestWorldSession(overrides);
    startTestWorldGround(GROUND_HEIGHT);
    const worldPickupsStore = useWorldPickupsStore();
    worldPickupsStore.start({ getRegionMaterialSourceMap: () => regionMaterialSourceMap });
    return { worldPickupsStore, worldSessionStore };
  };

  test("the drops a source leaves are numbered from the drops placed before them and lie on the ground", () => {
    expect.hasAssertions();

    const { worldPickupsStore } = setUpPickups();
    worldPickupsStore.placeWorldDrops(SOURCE, [{ count: MORA_COUNT, itemId: MORA_ITEM_ID }]);
    worldPickupsStore.placeWorldDrops(SOURCE, [{ count: 1, itemId: MORA_ITEM_ID }]);

    expect({
      ids: worldPickupsStore.worldDrops.map(({ id }) => id),
      positions: worldPickupsStore.pickUpInteractables.map(({ kind, position }) => [kind, position.y]),
    }).toStrictEqual({
      ids: [`${SOURCE.id}${ID_SEPARATOR}0`, `${SOURCE.id}${ID_SEPARATOR}1`],
      positions: [
        [InteractionKind.PickUp, GROUND_HEIGHT],
        [InteractionKind.PickUp, GROUND_HEIGHT],
      ],
    });
  });

  test("a Mora drop picked up goes into the wallet, leaves the ground and is told to the kits", () => {
    expect.hasAssertions();

    const { worldPickupsStore, worldSessionStore } = setUpPickups();
    const onPickUpMora = vi.fn<() => void>();
    worldSessionStore.events.on("pickUpMora", onPickUpMora);
    worldPickupsStore.placeWorldDrops(SOURCE, [{ count: MORA_COUNT, itemId: MORA_ITEM_ID }]);
    const [worldDrop] = worldPickupsStore.worldDrops;
    assert(worldDrop);
    worldPickupsStore.pickUpWorldDrop(worldDrop);
    worldPickupsStore.pickUpWorldDrop(worldDrop);

    expect({
      drops: worldPickupsStore.worldDrops,
      mora: worldSessionStore.wallet[Currency.Mora],
      told: onPickUpMora.mock.calls.length,
    }).toStrictEqual({ drops: [], mora: MORA_COUNT, told: 1 });
  });

  test("a stale gathering prompt cannot give a second item or advance a quest twice", async () => {
    expect.hasAssertions();

    vi.mocked(readGatheringItems).mockResolvedValue([{ ...material, respawn: GatheringRespawn.Daily }]);
    vi.mocked(readMondstadtGatheringPlaces).mockResolvedValue([{ ...SOURCE, kind: material.id }]);
    let now = Temporal.Instant.fromEpochMilliseconds(0);
    const { worldPickupsStore, worldSessionStore } = setUpPickups(undefined, {
      getWorldNow: () => now,
      nameText: { "1": "Mint" },
    });
    const onQuestEvent = vi.fn<(event: QuestEvent) => void>();
    worldSessionStore.events.on("questEvent", onQuestEvent);
    worldSessionStore.markWorldReady();
    await flushReads();
    worldPickupsStore.pickUpGatheringPlace(SOURCE.id);
    worldPickupsStore.pickUpGatheringPlace(SOURCE.id);

    expect(worldSessionStore.inventory.items[0]?.quantity).toBe(1);
    expect(onQuestEvent).toHaveBeenCalledExactlyOnceWith({
      kind: QuestObjectiveKind.Collect,
      quantity: 1,
      targetId: String(material.id),
    });

    now = now.add({ hours: 24 });
    worldPickupsStore.pickUpGatheringPlace(SOURCE.id);
    expect(worldSessionStore.inventory.items[0]?.quantity).toBe(2);
  });

  test("a partial pickup credits only what fits and leaves the rest available once", () => {
    expect.hasAssertions();

    const room = 2;
    const { worldPickupsStore, worldSessionStore } = setUpPickups(undefined, {
      materialDataMap: new Map([[material.id, { ...material, stackLimit: room }]]),
      nameText: { "1": "Mint" },
    });
    const onQuestEvent = vi.fn<(event: QuestEvent) => void>();
    worldSessionStore.events.on("questEvent", onQuestEvent);
    worldPickupsStore.placeWorldDrops(SOURCE, [{ count: room + 1, itemId: material.id }]);
    const [drop] = worldPickupsStore.worldDrops;
    assert(drop);
    worldPickupsStore.pickUpWorldDrop(drop);
    worldPickupsStore.pickUpWorldDrop(drop);

    expect(worldPickupsStore.worldDrops).toStrictEqual([{ ...drop, count: 1 }]);
    expect(onQuestEvent).toHaveBeenCalledExactlyOnceWith({
      kind: QuestObjectiveKind.Collect,
      quantity: room,
      targetId: String(material.id),
    });
  });

  test("a material source picked up goes into the bag and leaves the world, in whichever region it lies", () => {
    expect.hasAssertions();

    const CRAB = { id: "crab", kind: { hasStandIn: true, itemId: material.id }, position: { x: 1, z: 2 } };
    const materialDataMap = new Map([[material.id, material]]);
    // The source lies in the second region, so a pick up that reads only the first region would miss it
    const { worldPickupsStore, worldSessionStore } = setUpPickups(
      new Map([
        [RegionId.Liyue, []],
        [RegionId.Mondstadt, [CRAB]],
      ]),
      { materialDataMap, nameText: { "1": "Crab" } },
    );
    const sourceIdsBefore = worldPickupsStore.materialSources.map(({ id }) => id);
    const onQuestEvent = vi.fn<(event: QuestEvent) => void>();
    worldSessionStore.events.on("questEvent", onQuestEvent);
    worldPickupsStore.pickUpMaterialSourcePlace(CRAB.id);
    worldPickupsStore.pickUpMaterialSourcePlace(CRAB.id);

    expect(onQuestEvent).toHaveBeenCalledExactlyOnceWith({
      kind: QuestObjectiveKind.Collect,
      quantity: 1,
      targetId: String(material.id),
    });
    expect({
      after: worldPickupsStore.materialSources,
      before: sourceIdsBefore,
      items: worldSessionStore.inventory.items.map(({ definition, quantity }) => [definition.name, quantity]),
    }).toStrictEqual({ after: [], before: [CRAB.id], items: [["Crab", 1]] });
  });

  test("stopping the store takes the drops off the ground and numbers the next ones from the start", () => {
    expect.hasAssertions();

    const { worldPickupsStore } = setUpPickups();
    worldPickupsStore.placeWorldDrops(SOURCE, [{ count: 1, itemId: MORA_ITEM_ID }]);
    worldPickupsStore.stop();
    worldPickupsStore.placeWorldDrops(SOURCE, [{ count: 1, itemId: MORA_ITEM_ID }]);

    expect(worldPickupsStore.worldDrops.map(({ id }) => id)).toStrictEqual([`${SOURCE.id}${ID_SEPARATOR}0`]);
  });
});
