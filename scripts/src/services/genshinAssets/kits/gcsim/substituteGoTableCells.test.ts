import { KitSource } from "#src/models/genshinAssets/kits/KitSource";
import { TALENT_GROUP_ID_MAP } from "#src/services/genshinAssets/kits/constants.test";
import { createGcsimCharacter } from "#src/services/genshinAssets/kits/gcsim/createGcsimCharacter.test";
import { createGcsimDirectory } from "#src/services/genshinAssets/kits/gcsim/createGcsimDirectory.test";
import { overlayFor } from "#src/services/genshinAssets/kits/gcsim/overlayFor.test";
import { readGcsimCitedCandidates } from "#src/services/genshinAssets/kits/gcsim/readGcsimCitedCandidates";
import { describe, expect, test } from "vitest";

describe(readGcsimCitedCandidates, () => {
  // Row 0 is on line 4 and row 1 on line 5; the constructor's own line is 9
  const TABLE_GO = [
    "package aino",
    "",
    "var widths = [][]float64{",
    "\t{2.5},",
    "\t{4, 5},",
    "}",
    "",
    "func attack() {",
    "\tap := combat.NewCircleHitOnTarget(",
    "\t\tc.Core.Combat.Player(),",
    "\t\tnil,",
    "\t\twidths[c.NormalCounter][0],",
    "\t)",
    "}",
    "",
  ].join("\n");
  const UNEVALUABLE_GO = TABLE_GO.replace("widths[c.NormalCounter][0]", "widths[i][0]");

  test("a table cell read at the action's counter is cited by the line of its row", () => {
    expect.hasAssertions();

    const candidates =
      readGcsimCitedCandidates(
        overlayFor("normalAttacks.1.hits.0.area", "attack.go", 9),
        createGcsimDirectory("attack.go", TABLE_GO),
        createGcsimCharacter("attack.go", TABLE_GO),
        TALENT_GROUP_ID_MAP,
      ).get("normalAttacks.1.hits.0.area") ?? [];

    expect(candidates).toStrictEqual([
      {
        provenance: { file: "internal/characters/aino/attack.go", line: 5, source: KitSource.Gcsim },
        value: { angle: 2 * Math.PI, height: 2, radius: 4 },
      },
    ]);
  });

  test("the counter selects the row, so the first action's row is the one cited", () => {
    expect.hasAssertions();

    const candidates =
      readGcsimCitedCandidates(
        overlayFor("normalAttacks.0.hits.0.area", "attack.go", 9),
        createGcsimDirectory("attack.go", TABLE_GO),
        createGcsimCharacter("attack.go", TABLE_GO),
        TALENT_GROUP_ID_MAP,
      ).get("normalAttacks.0.hits.0.area") ?? [];

    expect(candidates).toStrictEqual([
      {
        provenance: { file: "internal/characters/aino/attack.go", line: 4, source: KitSource.Gcsim },
        value: { angle: 2 * Math.PI, height: 2, radius: 2.5 },
      },
    ]);
  });

  test("an index that is neither a literal nor the counter gives no area, so nothing is guessed", () => {
    expect.hasAssertions();

    const candidates =
      readGcsimCitedCandidates(
        overlayFor("normalAttacks.1.hits.0.area", "attack.go", 9),
        createGcsimDirectory("attack.go", UNEVALUABLE_GO),
        createGcsimCharacter("attack.go", UNEVALUABLE_GO),
        TALENT_GROUP_ID_MAP,
      ).get("normalAttacks.1.hits.0.area") ?? [];

    expect(candidates).toStrictEqual([]);
  });
});
