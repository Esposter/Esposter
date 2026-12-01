import type { ExcelProudSkillRow } from "#src/models/genshinAssets/stats/ExcelProudSkillRow";

import { toTalentUpgradeMap } from "#src/services/genshinAssets/stats/toTalentUpgradeMap";
import { describe, expect, test } from "vitest";

describe(toTalentUpgradeMap, () => {
  const GROUP_ID = 231;
  const OTHER_GROUP_ID = 999;
  const MATERIAL_ID = 104_323;
  const ROWS: ExcelProudSkillRow[] = [
    {
      breakLevel: 0,
      coinCost: 0,
      costItems: [],
      descTextMapHash: 0,
      level: 1,
      lifeEffectParams: [],
      nameTextMapHash: 0,
      paramDescList: [],
      paramList: [],
      proudSkillGroupId: GROUP_ID,
    },
    {
      breakLevel: 2,
      coinCost: 12_500,
      costItems: [
        { count: 3, id: MATERIAL_ID },
        { count: 0, id: 0 },
      ],
      descTextMapHash: 0,
      level: 2,
      lifeEffectParams: [],
      nameTextMapHash: 0,
      paramDescList: [],
      paramList: [],
      proudSkillGroupId: GROUP_ID,
    },
    {
      breakLevel: 6,
      coinCost: 0,
      costItems: [],
      descTextMapHash: 0,
      level: 11,
      lifeEffectParams: [],
      nameTextMapHash: 0,
      paramDescList: [],
      paramList: [],
      proudSkillGroupId: GROUP_ID,
    },
    {
      breakLevel: 2,
      coinCost: 12_500,
      costItems: [],
      descTextMapHash: 0,
      level: 2,
      lifeEffectParams: [],
      nameTextMapHash: 0,
      paramDescList: [],
      paramList: [],
      proudSkillGroupId: OTHER_GROUP_ID,
    },
  ];

  test("keeps each named group's levels from the second up to the materials' last, with its filled cost slots", () => {
    expect.hasAssertions();
    expect(toTalentUpgradeMap(ROWS, new Set([GROUP_ID]))).toStrictEqual({
      [GROUP_ID]: [{ coinCost: 12_500, costItems: [{ count: 3, id: MATERIAL_ID }], level: 2, phase: 2 }],
    });
  });
});
