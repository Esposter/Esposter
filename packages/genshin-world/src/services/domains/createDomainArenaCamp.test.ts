import { EnemyKindId } from "#src/models/enemy/EnemyKindId";
import { createDomainArenaCamp } from "#src/services/domains/createDomainArenaCamp";
import { OUTCROP_CAMP_ENEMY_KIND_IDS } from "#src/services/leyLine/constants";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

describe(createDomainArenaCamp, () => {
  test("the arena camp holds every enemy of the wave it spawns", () => {
    expect.hasAssertions();

    const wave = [
      { count: 2, name: "" },
      { count: 1, name: "" },
    ];
    const camp = createDomainArenaCamp("-1", "-1", { x: 0, z: 0 }, wave, 60, () => 0);

    expect(
      camp.members.map(({ enemyKindId, id, level: memberLevel }) => ({ enemyKindId, id, level: memberLevel })),
    ).toStrictEqual(
      Array.from({ length: 3 }, (_value, index) => ({
        enemyKindId: takeOne(OUTCROP_CAMP_ENEMY_KIND_IDS, 0),
        id: String(index),
        level: 60,
      })),
    );
  });

  test("a wave that names its boss kind spawns that kind rather than a stand-in", () => {
    expect.hasAssertions();

    const camp = createDomainArenaCamp(
      "-1",
      "-1",
      { x: 0, z: 0 },
      [{ count: 1, enemyKindId: EnemyKindId.StormterrorDvalin }],
      60,
      () => 0,
    );

    expect(camp.members.map(({ enemyKindId }) => enemyKindId)).toStrictEqual([EnemyKindId.StormterrorDvalin]);
  });
});
