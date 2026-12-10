import { buildEnemyCamps } from "#src/services/genshinAssets/camps/buildEnemyCamps";
import { EnemyKindId } from "genshin-world/definitions";
import { describe, expect, test } from "vitest";

// A stand-in for findAreaAt: the west of x = 50 is one area, the east another, and past z = 100 no area holds the point
const areaIdAt = (x: number, z: number): string | undefined => {
  if (z > 100) return undefined;
  return x < 50 ? "a" : "b";
};

describe(buildEnemyCamps, () => {
  const firstKind = EnemyKindId.HilichurlFighter;
  const secondKind = EnemyKindId.HilichurlShooter;

  test("a camp's enemies take their family's kind", () => {
    expect.hasAssertions();

    const camps = buildEnemyCamps(
      "mondstadt",
      [
        { id: "a", kind: firstKind, position: { x: 0, z: 0 } },
        { id: "b", kind: firstKind, position: { x: 2, z: 0 } },
        { id: "c", kind: secondKind, position: { x: 1, z: 1 } },
      ],
      areaIdAt,
    );

    expect(camps.map(({ members }) => members.map(({ enemyKindId }) => enemyKindId))).toStrictEqual([
      [firstKind, firstKind],
      [secondKind],
    ]);
  });

  test("a camp takes the area its enemies stand in", () => {
    expect.hasAssertions();

    const camps = buildEnemyCamps(
      "mondstadt",
      [
        { id: "a", kind: firstKind, position: { x: 0, z: 0 } },
        { id: "b", kind: firstKind, position: { x: 80, z: 0 } },
      ],
      areaIdAt,
    );

    expect(camps.map(({ areaId, id }) => ({ areaId, id }))).toStrictEqual([
      { areaId: "a", id: "mondstadt-camp-a" },
      { areaId: "b", id: "mondstadt-camp-b" },
    ]);
  });

  test("an enemy in no area is left out of the camps", () => {
    expect.hasAssertions();

    const camps = buildEnemyCamps(
      "mondstadt",
      [
        { id: "a", kind: firstKind, position: { x: 0, z: 200 } },
        { id: "b", kind: firstKind, position: { x: 0, z: 0 } },
      ],
      areaIdAt,
    );

    expect(camps.flatMap(({ members }) => members.map(({ id }) => id))).toStrictEqual(["b"]);
  });
});
