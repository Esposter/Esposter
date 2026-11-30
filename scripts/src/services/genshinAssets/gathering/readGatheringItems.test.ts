import type { InteractiveMapLabel } from "#src/models/genshinAssets/points/InteractiveMapLabel";
import type { GatherRow } from "#src/models/genshinAssets/shared/GatherRow";
import type { MaterialRow } from "#src/models/genshinAssets/shared/MaterialRow";

import {
  GATHER_EXCLUDED_ITEM_IDS,
  GATHER_POINT_LOCATION_GROUND,
  GATHER_TABLE_NAME,
} from "#src/services/genshinAssets/gathering/constants";
import { readGatheringItems } from "#src/services/genshinAssets/gathering/readGatheringItems";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { readTextMap } from "#src/services/genshinText/readTextMap";
import { GatheringRespawn, MaterialType } from "genshin-world/definitions";
import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinText/readExcelTable"), () => ({
  readExcelTable: vi.fn<(name: string) => never[]>(),
}));
vi.mock(import("#src/services/genshinText/readTextMap"), () => ({ readTextMap: vi.fn<() => Map<string, string>>() }));

describe(readGatheringItems, () => {
  const ITEM_ID = 101;

  // A label no respawn rule names, so the inventory category's daily respawn applies
  const ITEM_LABEL_ID = 64;

  const ITEM_NAME = "Test Ore";

  // The inventory category the official map files its labels under, whose labels respawn daily
  const INVENTORY_LABEL_ID = 60;

  // The Electro Crystal's label, which its own respawn rule names, spelled with the no-break space the official map
  // Uses
  const ELECTRO_CRYSTAL_LABEL_ID = 63;

  const ELECTRO_CRYSTAL_NAME = "Electro Crystal";

  const NAME_TEXT_ID = "1000";

  const labels: InteractiveMapLabel[] = [
    {
      children: [{ children: [], id: ITEM_LABEL_ID, name: ITEM_NAME }],
      id: INVENTORY_LABEL_ID,
      name: "Inventory / Materials",
    },
  ];

  const materialRow: MaterialRow = {
    foodQuality: "",
    id: ITEM_ID,
    itemUse: [],
    materialType: MaterialType.Exchange,
    nameTextMapHash: Number(NAME_TEXT_ID),
    rank: 1,
    rankLevel: 1,
    stackLimit: 1,
  };

  const readGatherRows = (gatherRows: GatherRow[]) =>
    vi.mocked(readExcelTable).mockImplementation((name) => (name === GATHER_TABLE_NAME ? gatherRows : [materialRow]));

  beforeEach(() => {
    vi.mocked(readTextMap).mockReturnValue(new Map([[NAME_TEXT_ID, ITEM_NAME]]));
  });

  test("should read a row the dump leaves its point location out of as picked off the ground", () => {
    expect.hasAssertions();

    readGatherRows([{ itemId: ITEM_ID, pointType: 1001, saveType: "GATHER_SAVE_TYPE_OWN" }]);

    expect(readGatheringItems(labels)).toStrictEqual({
      items: [
        {
          id: ITEM_ID,
          materialType: MaterialType.Exchange,
          nameTextId: NAME_TEXT_ID,
          rank: 1,
          rarity: 1,
          respawn: GatheringRespawn.Daily,
          stackLimit: 1,
        },
      ],
      labelItemIdMap: new Map([[ITEM_LABEL_ID, ITEM_ID]]),
    });
  });

  test("should leave out a ground row the dump leaves its save type out of, as it saves nothing", () => {
    expect.hasAssertions();

    readGatherRows([{ itemId: ITEM_ID, pointLocation: GATHER_POINT_LOCATION_GROUND, pointType: 1001 }]);

    expect(readGatheringItems(labels)).toStrictEqual({ items: [], labelItemIdMap: new Map() });
  });

  test("should refuse a ground row no label names and no exclusion lists, rather than drop it", () => {
    expect.hasAssertions();

    readGatherRows([{ itemId: ITEM_ID, pointType: 1001, saveType: "GATHER_SAVE_TYPE_OWN" }]);

    expect(() => readGatheringItems([])).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: 101, is left out and is not in GATHER_EXCLUDED_ITEM_IDS]`,
    );
  });

  test("should leave out a ground row that no label names when the exclusions list its item", () => {
    expect.hasAssertions();

    const [excludedItemId] = GATHER_EXCLUDED_ITEM_IDS;
    vi.mocked(readExcelTable).mockImplementation((name) =>
      name === GATHER_TABLE_NAME
        ? [{ itemId: excludedItemId, pointType: 1001, saveType: "GATHER_SAVE_TYPE_OWN" }]
        : [{ ...materialRow, id: excludedItemId }],
    );

    expect(readGatheringItems([])).toStrictEqual({ items: [], labelItemIdMap: new Map() });
  });

  test("should give an item its label's own respawn over its category's, as an Electro Crystal comes back two days after its pick", () => {
    expect.hasAssertions();

    vi.mocked(readTextMap).mockReturnValue(new Map([[NAME_TEXT_ID, "Electro Crystal"]]));
    readGatherRows([{ itemId: ITEM_ID, pointType: 1001, saveType: "GATHER_SAVE_TYPE_OWN" }]);
    const electroCrystalLabels: InteractiveMapLabel[] = [
      {
        children: [{ children: [], id: ELECTRO_CRYSTAL_LABEL_ID, name: ELECTRO_CRYSTAL_NAME }],
        id: INVENTORY_LABEL_ID,
        name: "Inventory / Materials",
      },
    ];

    expect(readGatheringItems(electroCrystalLabels)).toStrictEqual({
      items: [
        {
          id: ITEM_ID,
          materialType: MaterialType.Exchange,
          nameTextId: NAME_TEXT_ID,
          rank: 1,
          rarity: 1,
          respawn: GatheringRespawn.TwoDays,
          stackLimit: 1,
        },
      ],
      labelItemIdMap: new Map([[ELECTRO_CRYSTAL_LABEL_ID, ITEM_ID]]),
    });
  });
});
