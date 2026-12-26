import type { ExcelDungeonEntryRow } from "#src/models/genshinAssets/domains/ExcelDungeonEntryRow";
import type { DumpedScenePoint } from "#src/models/genshinAssets/world/DumpedScenePoint";

import { EFFECT_ENTRANCE_GADGET_ID } from "#src/services/genshinAssets/domains/constants";
import { toDomainEntrance } from "#src/services/genshinAssets/domains/toDomainEntrance";
import { GameTextKey } from "genshin-text";
import { DomainKind, LandmarkKind, LandmarkModelId } from "genshin-world/definitions";
import { describe, expect, test } from "vitest";

const createEntry = (overrides: Partial<ExcelDungeonEntryRow>): ExcelDungeonEntryRow => ({
  cooldownTipsDungeonId: [],
  descriptionCycleRewardList: [],
  dungeonEntryId: 7,
  id: 1,
  sceneId: 3,
  type: "DUNGEN_ENTRY_TYPE_RELIQUARY",
  ...overrides,
});

describe(toDomainEntrance, () => {
  test("a domain entrance takes its kind from its entry type, stands at its point's own place, is landed at by its transport place, and takes its game area from its point", () => {
    expect.hasAssertions();

    const point: DumpedScenePoint = {
      $type: "Point",
      areaId: 5,
      gadgetId: 70120001,
      pos: { x: 140, y: 31, z: 290 },
      rot: { y: 45 },
      titleTextID: GameTextKey.DomainEntrance24,
      tranPos: { x: 150, y: 30, z: 300 },
      tranRot: { y: 90 },
    };

    expect(toDomainEntrance(createEntry({}), point)).toStrictEqual({
      arrival: { height: 30, position: { x: 150, z: 300 }, turnDegrees: 90 },
      domainKind: DomainKind.Blessing,
      entryId: 1,
      gameAreaId: 5,
      id: "domain-entrance-1",
      kind: LandmarkKind.DomainEntrance,
      modelId: LandmarkModelId.DomainDoor,
      stand: { height: 31, position: { x: 140, z: 290 }, turnDegrees: 45 },
      titleTextKey: GameTextKey.DomainEntrance24,
    });
  });

  test("a weekly boss's entry is a Trounce domain whatever its type, named by its own title", () => {
    expect.hasAssertions();

    const point: DumpedScenePoint = {
      $type: "Point",
      gadgetId: 70120001,
      pos: { x: 150, y: 30, z: 300 },
      titleTextID: GameTextKey.DomainEntrance24,
      tranPos: { x: 150, y: 30, z: 300 },
    };

    expect(toDomainEntrance(createEntry({ id: 1006, type: "DUNGEON_ENTRY_TYPE_TRIAL" }), point)).toStrictEqual({
      arrival: { height: 30, position: { x: 150, z: 300 }, turnDegrees: 0 },
      domainKind: DomainKind.Trounce,
      entryId: 1006,
      gameAreaId: 0,
      id: "domain-entrance-1006",
      kind: LandmarkKind.DomainEntrance,
      modelId: LandmarkModelId.DomainDoor,
      stand: { height: 30, position: { x: 150, z: 300 }, turnDegrees: 0 },
      titleTextKey: GameTextKey.DomainEntrance24,
    });
  });

  test("a zero component left out of a position reads as zero, a point with no area names none, and an entrance drawn as an effect alone has no model", () => {
    expect.hasAssertions();

    const point: DumpedScenePoint = {
      $type: "Point",
      gadgetId: EFFECT_ENTRANCE_GADGET_ID,
      pos: { y: 30, z: 300 },
      titleTextID: GameTextKey.DomainEntrance24,
      tranPos: { y: 30, z: 300 },
    };

    expect(toDomainEntrance(createEntry({ type: "DUNGEN_ENTRY_TYPE_WEAPON_PROMOTE" }), point)).toStrictEqual({
      arrival: { height: 30, position: { x: 0, z: 300 }, turnDegrees: 0 },
      domainKind: DomainKind.Forgery,
      entryId: 1,
      gameAreaId: 0,
      id: "domain-entrance-1",
      kind: LandmarkKind.DomainEntrance,
      stand: { height: 30, position: { x: 0, z: 300 }, turnDegrees: 0 },
      titleTextKey: GameTextKey.DomainEntrance24,
    });
  });

  test("a normal entry gives no domain entrance", () => {
    expect.hasAssertions();

    const point: DumpedScenePoint = {
      $type: "Point",
      titleTextID: GameTextKey.DomainEntrance24,
      tranPos: { x: 150, y: 30, z: 300 },
    };

    expect(toDomainEntrance(createEntry({ type: "DUNGEON_ENTRY_TYPE_NORMAL" }), point)).toBeUndefined();
  });

  test("an entry whose point is missing gives no domain entrance", () => {
    expect.hasAssertions();

    expect(toDomainEntrance(createEntry({}), undefined)).toBeUndefined();
  });

  test("an entry whose point holds no transport position gives no domain entrance", () => {
    expect.hasAssertions();

    expect(toDomainEntrance(createEntry({}), { $type: "Point" })).toBeUndefined();
  });
});
