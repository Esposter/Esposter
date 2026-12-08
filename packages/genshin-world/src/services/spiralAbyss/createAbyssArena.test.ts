import type { AbyssChamber } from "#src/models/spiralAbyss/AbyssChamber";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { EnemyKindId } from "#src/models/enemy/EnemyKindId";
import { checkIsAbyssCorridorFloor } from "#src/services/spiralAbyss/checkIsAbyssCorridorFloor";
import {
  AREA_ID,
  CENTER,
  CHAMBER,
  DESCRIBE_ID,
  ENEMY_KIND_IDS,
  FLOOR,
  STARTED_AT,
  TEAMS,
} from "#src/services/spiralAbyss/constants.test";
import { createAbyssArena } from "#src/services/spiralAbyss/createAbyssArena";
import { defeatAbyssArenaEnemy } from "#src/services/spiralAbyss/defeatAbyssArenaEnemy";
import { getAbyssChamberSeconds } from "#src/services/spiralAbyss/getAbyssChamberSeconds";
import { readAbyssTables } from "#src/services/spiralAbyss/readAbyssTables";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { describe, expect, test } from "vitest";

describe(createAbyssArena, () => {
  test("a chamber is entered with the party set, and the party fights its first half", () => {
    expect.hasAssertions();

    const arena = createAbyssArena(FLOOR, CHAMBER, TEAMS, ENEMY_KIND_IDS, AREA_ID, CENTER, STARTED_AT);

    expect(arena?.camp?.members.map(({ enemyKindId }) => enemyKindId)).toStrictEqual([EnemyKindId.HilichurlFighter]);
    expect(arena?.challenge).toStrictEqual({
      defeatedHalfCount: 0,
      halfCount: FLOOR.teamCount,
      monolithPercent: undefined,
      secondsLeft: getAbyssChamberSeconds(FLOOR.index),
    });
  });

  test("a chamber cannot be entered without a party", () => {
    expect.hasAssertions();

    expect(createAbyssArena(FLOOR, CHAMBER, [], ENEMY_KIND_IDS, AREA_ID, CENTER, STARTED_AT)).toBeUndefined();
  });

  test("a chamber with a half that lists no enemies is not entered", () => {
    expect.hasAssertions();

    const sceneChamber: AbyssChamber = { ...CHAMBER, halfMonsterDescribeIds: [[DESCRIBE_ID], []] };

    expect(createAbyssArena(FLOOR, sceneChamber, TEAMS, ENEMY_KIND_IDS, AREA_ID, CENTER, STARTED_AT)).toBeUndefined();
  });

  test("every Corridor chamber starts with its party set, and each half is fought from its own list", async () => {
    expect.hasAssertions();

    const { enemyKinds, floors } = await readAbyssTables(GAME_DATA_LOCAL_BASE_URL);
    for (const floor of floors.filter((floorItem) => checkIsAbyssCorridorFloor(floorItem)))
      for (const chamber of floor.chambers) {
        const teams = Array.from({ length: floor.teamCount }, (_value, index) => ({
          characterIds: [index + 1],
          name: "",
        }));
        const started = createAbyssArena(floor, chamber, teams, enemyKinds, AREA_ID, CENTER, STARTED_AT);
        if (!started) throw new InvalidOperationError(Operation.Read, String(chamber.id), "starts no arena");

        let arena = started;
        for (const describeIds of chamber.halfMonsterDescribeIds.slice(0, floor.teamCount)) {
          expect({ chamberId: chamber.id, members: arena.camp?.members.length }).toStrictEqual({
            chamberId: chamber.id,
            members: describeIds.length,
          });

          arena = describeIds.reduce((current) => defeatAbyssArenaEnemy(current, current.camp?.id), arena);
        }

        expect(arena.camp).toBeUndefined();
      }
  });
});
