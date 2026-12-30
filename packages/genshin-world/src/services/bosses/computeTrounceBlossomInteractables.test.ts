import type { NormalBossTrounceBlossom } from "#src/models/bosses/NormalBossTrounceBlossom";

import { BlossomKind } from "#src/models/originalResin/BlossomKind";
import { computeTrounceBlossomInteractables } from "#src/services/bosses/computeTrounceBlossomInteractables";
import { InteractionKind } from "genshin-interface";
import { GameTextKey } from "genshin-text";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe(computeTrounceBlossomInteractables, () => {
  const place = { x: 3, z: 4 };
  const gameText = { [GameTextKey.TrounceBlossom]: "Test Blossom" };
  const now = Temporal.Instant.fromEpochMilliseconds(0);
  const SPAWN_KEY = v7();

  test("a defeated normal boss's blossom is claimable at its place until it is claimed", () => {
    expect.hasAssertions();

    const unclaimed: NormalBossTrounceBlossom = {
      claimedAts: [],
      kind: BlossomKind.NormalBoss,
      place,
      uniqueDropId: 1,
    };

    expect(computeTrounceBlossomInteractables(new Map([[SPAWN_KEY, unclaimed]]), gameText, now)).toStrictEqual([
      { id: SPAWN_KEY, kind: InteractionKind.Claim, name: "Test Blossom", position: place },
    ]);
    expect(
      computeTrounceBlossomInteractables(new Map([[SPAWN_KEY, { ...unclaimed, claimedAts: [now] }]]), gameText, now),
    ).toStrictEqual([]);
  });
});
