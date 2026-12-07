import type { ExcelWeaponPromoteRow } from "#src/models/genshinAssets/stats/ExcelWeaponPromoteRow";
import type { ExcelWeaponRow } from "#src/models/genshinAssets/stats/ExcelWeaponRow";

import { WEAPON_TABLE_NAME } from "#src/services/genshinAssets/archive/constants";
import { getWeaponDatas } from "#src/services/genshinAssets/stats/getWeaponDatas";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinText/readExcelTable"));

const createWeaponRow = (id: number, descTextMapHash?: number): ExcelWeaponRow => ({
  awakenCosts: [],
  awakenMaterial: 0,
  awakenTexture: "",
  ...(descTextMapHash === undefined ? {} : { descTextMapHash }),
  destroyReturnMaterial: [0],
  destroyReturnMaterialCount: [0],
  icon: "",
  id,
  nameTextMapHash: 1,
  rankLevel: 4,
  skillAffix: [0],
  weaponBaseExp: 1800,
  weaponPromoteId: 1,
  weaponProp: [],
  weaponType: "WEAPON_SWORD_ONE_HAND",
});

describe(getWeaponDatas, () => {
  const WEAPON_PROMOTE_TABLE_NAME = "WeaponPromoteExcelConfigData";
  const PROMOTE_ROW: ExcelWeaponPromoteRow = {
    addProps: [],
    coinCost: 0,
    costItems: [],
    promoteLevel: 0,
    requiredPlayerLevel: 0,
    unlockMaxLevel: 20,
    weaponPromoteId: 1,
  };

  test("should carry each weapon's description text hash, and an empty one for a weapon whose row holds none", () => {
    expect.hasAssertions();

    vi.mocked(readExcelTable).mockImplementation((tableName) => {
      if (tableName === WEAPON_TABLE_NAME) return [createWeaponRow(1, 111), createWeaponRow(2, undefined)];
      if (tableName === WEAPON_PROMOTE_TABLE_NAME) return [PROMOTE_ROW];
      return [];
    });

    expect(getWeaponDatas([]).map(({ descriptionTextHash }) => descriptionTextHash)).toStrictEqual(["111", ""]);
  });
});
