import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { MaterialSourcePlace } from "#src/models/wildlife/MaterialSourcePlace";
import type { WorldSessionContext } from "#src/models/world/WorldSessionContext";
import type { WorldStaticTables } from "#src/models/world/WorldStaticTables";

import { Currency } from "#src/models/inventory/Currency";
import { MaterialType } from "#src/models/inventory/MaterialType";
import { RegionId } from "#src/models/shared/RegionId";
import { MORA_ITEM_ID } from "#src/services/inventory/constants";
import { useWorldPickupsStore } from "#src/store/gathering/pickups";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { startTestWorldGround } from "#src/store/world/ground.fixture";
import { ID_SEPARATOR } from "@esposter/shared";
import { InteractionKind } from "genshin-interface";
import { describe, expect, test, vi } from "vitest";

describe(useWorldPickupsStore, () => {
  const SOURCE = { id: "a", position: { x: 1, z: 2 } };
  const MORA_COUNT = 1;
  const GROUND_HEIGHT = 1;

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
    if (!worldDrop) throw new Error(" ");
    worldPickupsStore.pickUpWorldDrop(worldDrop);

    expect({
      drops: worldPickupsStore.worldDrops,
      mora: worldSessionStore.wallet[Currency.Mora],
      told: onPickUpMora.mock.calls.length,
    }).toStrictEqual({ drops: [], mora: MORA_COUNT, told: 1 });
  });

  test("a material source picked up goes into the bag and leaves the world, in whichever region it lies", () => {
    expect.hasAssertions();

    const MATERIAL_ITEM_ID = 1;
    const CRAB = { id: "", kind: { hasStandIn: true, itemId: MATERIAL_ITEM_ID }, position: { x: 1, z: 2 } };
    const materialDataMap = new Map<number, MaterialData>([
      [
        MATERIAL_ITEM_ID,
        {
          id: MATERIAL_ITEM_ID,
          materialType: MaterialType.Exchange,
          nameTextId: "1",
          rank: 1,
          rarity: 1,
          stackLimit: 1,
        },
      ],
    ]);
    // The source lies in the second region, so a pick up that reads only the first region would miss it
    const { worldPickupsStore, worldSessionStore } = setUpPickups(
      new Map([
        [RegionId.Liyue, []],
        [RegionId.Mondstadt, [CRAB]],
      ]),
      { materialDataMap, nameText: { "1": "Crab" } },
    );
    const sourceIdsBefore = worldPickupsStore.materialSources.map(({ id }) => id);
    worldPickupsStore.pickUpMaterialSourcePlace(CRAB.id);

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
