import type { KitStrike } from "#src/models/kit/KitStrike";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { createKitBody } from "#src/services/kit/createKitBody";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { stepKitSummon } from "#src/services/kit/effects/stepKitSummon";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { describe, expect, test } from "vitest";

const TRAVELER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);

describe(stepKitSummon, () => {
  const COMBATANT: KitSummon["combatant"] = {
    ascension: 0,
    attributes: computeCharacterAttributes([]),
    characterId: TRAVELER_CHARACTER_ID,
    constellationCount: 0,
    elementalResonances: [],
    kit: TRAVELER_KIT,
    level: 90,
  };
  const HIT_AREA = { angle: 2 * Math.PI, height: 2, radius: 2.5 };
  const CONTEXT = createKitTestContext(COMBATANT);

  test("marks each hit a summon lands as a gadget's", () => {
    expect.hasAssertions();

    const summon: KitSummon = {
      body: { facing: 0, height: 0, position: { x: 0, z: 0 } },
      combatant: COMBATANT,
      elapsedSeconds: 0,
      hits: [{ hitArea: HIT_AREA, hitmarkSeconds: 0, poiseDamage: 0, talentMultiplier: 1 }],
      kind: KitEffectKind.Summon,
      nextHitIndex: 0,
      secondsRemaining: 1,
    };

    const strikes: KitStrike[] = [];
    stepKitSummon(summon, 0.5, { x: 0, z: 0 }, strikes, CONTEXT);

    expect(strikes.map(({ isGadget }) => isGadget)).toStrictEqual([true]);
  });

  test("lands a hit at its cast in its first step, and only then", () => {
    expect.hasAssertions();

    const summon: KitSummon = {
      body: createKitBody({ x: 0, z: 0 }),
      combatant: COMBATANT,
      elapsedSeconds: 0,
      hits: [{ hitArea: HIT_AREA, hitmarkSeconds: 0, poiseDamage: 0, talentMultiplier: 1 }],
      kind: KitEffectKind.Summon,
      nextHitIndex: 0,
      secondsRemaining: 1,
    };

    const firstStrikes: KitStrike[] = [];
    stepKitSummon(summon, 0.5, { x: 0, z: 0 }, firstStrikes, CONTEXT);
    const secondStrikes: KitStrike[] = [];
    stepKitSummon(summon, 0.5, { x: 0, z: 0 }, secondStrikes, CONTEXT);

    expect([firstStrikes.length, secondStrikes.length]).toStrictEqual([1, 0]);
  });

  test("lands a following summon's hits from where the body on the field stands on each step", () => {
    expect.hasAssertions();

    const summon: KitSummon = {
      body: createKitBody({ x: 0, z: 0 }),
      combatant: COMBATANT,
      elapsedSeconds: 0,
      hits: [
        { hitArea: HIT_AREA, hitmarkSeconds: 0.5, poiseDamage: 30, talentMultiplier: 1 },
        { hitArea: HIT_AREA, hitmarkSeconds: 1.5, poiseDamage: 30, talentMultiplier: 1 },
      ],
      isFollowing: true,
      kind: KitEffectKind.Summon,
      nextHitIndex: 0,
      secondsRemaining: 2,
    };
    const firstStrikes: KitStrike[] = [];
    stepKitSummon(summon, 1, { x: 3, z: 4 }, firstStrikes, CONTEXT);

    expect(firstStrikes.map(({ body: { position } }) => position)).toStrictEqual([{ x: 3, z: 4 }]);

    const secondStrikes: KitStrike[] = [];
    stepKitSummon(summon, 1, { x: -2, z: 1 }, secondStrikes, CONTEXT);

    expect(secondStrikes.map(({ body: { position } }) => position)).toStrictEqual([{ x: -2, z: 1 }]);
  });

  test("lands a hit whose hitmark is the cast on the first step only", () => {
    expect.hasAssertions();

    const summon: KitSummon = {
      body: createKitBody({ x: 0, z: 0 }),
      combatant: COMBATANT,
      elapsedSeconds: 0,
      hits: [{ hitArea: HIT_AREA, hitmarkSeconds: 0, poiseDamage: 0, talentMultiplier: 1 }],
      kind: KitEffectKind.Summon,
      nextHitIndex: 0,
      secondsRemaining: 2,
    };
    const firstStrikes: KitStrike[] = [];
    stepKitSummon(summon, 1, { x: 0, z: 0 }, firstStrikes, CONTEXT);

    expect(firstStrikes).toHaveLength(1);

    const secondStrikes: KitStrike[] = [];
    stepKitSummon(summon, 1, { x: 0, z: 0 }, secondStrikes, CONTEXT);

    expect(secondStrikes).toHaveLength(0);
  });
});
