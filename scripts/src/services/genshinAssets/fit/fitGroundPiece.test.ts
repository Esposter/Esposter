import type { GroundPiece } from "#src/models/genshinAssets/fit/GroundPiece";
import type { GroundSource } from "#src/models/genshinAssets/fit/GroundSource";
import type { DomainEntranceLandmark } from "genshin-world";

import { fitGroundPiece } from "#src/services/genshinAssets/fit/fitGroundPiece";
import { GameTextKey } from "genshin-text";
import { DomainKind, LandmarkKind } from "genshin-world/definitions";
import { beforeAll, describe, expect, test } from "vitest";

const createDomainEntrance = (entryId: number, x: number): DomainEntranceLandmark => ({
  areaId: "test-area",
  arrival: { heightOffset: 0, position: { x, z: 0 }, rotation: 0 },
  domainKind: DomainKind.Blessing,
  entryId,
  heightOffset: 0,
  id: `domain-entrance-${entryId}`,
  kind: LandmarkKind.DomainEntrance,
  position: { x, z: 0 },
  rotation: 0,
  titleTextKey: GameTextKey.DomainEntrance24,
});

describe(fitGroundPiece, () => {
  // One fit serves both reports: a piece is the half of its square west of x = 0, as a neighbouring area's ground lies
  // East of it, over terrain missing within 150 metres of its centre, as an export that misses the tile under it leaves
  // It, with a place on each side of the outline. The ground is fitted once, since the fit is what the suite costs
  let notes = "";

  beforeAll(async () => {
    const piece: GroundPiece = {
      centre: { x: 0, z: 0 },
      checkIsInside: (x) => x <= 0,
      half: 210,
      key: "ground/test/outline",
    };
    const source: GroundSource = {
      getGameHeight: (x, z) => (Math.hypot(x, z) < 150 ? Number.NaN : Math.sin(x / 90) * 3 + Math.cos(z / 70) * 2 + 50),
      landmarks: [createDomainEntrance(1, -180), createDomainEntrance(2, 180)],
      origin: [0, 0, 0],
      readCityAreas: () => Promise.resolve([]),
    };
    const { build } = await fitGroundPiece(piece, source);
    notes = build.notes.join("\n");
  });

  test("reads a place outside its piece's outline as outside its ground, never against the tiles under it", () => {
    expect.hasAssertions();

    const clearedNote = notes.split("\n").find((note) => note.includes("places cleared of the residual, "));

    // Each entry's fitted residual is left out of these matches, so they name the words that entry takes
    expect(clearedNote).toContain("domain-entrance-1 60 metres from the bar's radius, its residual ");
    expect(clearedNote).toContain("domain-entrance-2 60 metres from the bar's radius, outside its ground");
  });

  test("reports a band with no sample in words, never as NaN, where no terrain lies under the centre", () => {
    expect.hasAssertions();

    expect(notes).not.toContain("NaN");
    expect(notes).toContain("hills, no samples within 60, no samples within 150, ");
    expect(notes).toContain("its mean weight no samples within 60, no samples within 150, ");
  });
});
