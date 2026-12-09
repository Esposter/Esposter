import type { KitBuff } from "#src/models/kit/KitBuff";
import type { KitShield } from "#src/models/kit/KitShield";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { Element } from "#src/models/shared/Element";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { hitPartyMember } from "#src/services/kit/hitPartyMember";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createParty } from "#src/services/party/createParty";
import { damagePartyMember } from "#src/services/party/damagePartyMember";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { describe, expect, test } from "vitest";

const TRAVELER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);

describe(hitPartyMember, () => {
  const MAX_HEALTH = 1000;
  const CHARACTER_ID = 1;
  const SOURCE_CHARACTER_ID = 2;
  const combatant = createKitCombatant(CHARACTER_ID, TRAVELER_KIT, {
    attributes: computeCharacterAttributes([{ attribute: Attribute.Health, value: MAX_HEALTH }]),
  });
  const characterIdCombatantMap = new Map([[CHARACTER_ID, combatant]]);

  test("should lose the share of max HP the shields do not absorb", () => {
    expect.hasAssertions();

    const party = createParty([CHARACTER_ID]);
    const shield: KitShield = {
      characterId: SOURCE_CHARACTER_ID,
      health: 50,
      kind: KitEffectKind.Shield,
      secondsRemaining: 10,
    };

    hitPartyMember(party, combatant, { effects: [shield] }, characterIdCombatantMap, 100);

    expect(shield.health).toBe(0);
    expect(getPartyMember(party, CHARACTER_ID).healthShare).toBeCloseTo(1 - 50 / MAX_HEALTH);
  });

  test("a Shield Strength buff on the member on the field raises what the team's shields absorb", () => {
    expect.hasAssertions();

    const party = createParty([CHARACTER_ID]);
    const shield: KitShield = {
      characterId: SOURCE_CHARACTER_ID,
      health: 50,
      kind: KitEffectKind.Shield,
      secondsRemaining: 10,
    };
    const buff: KitBuff = {
      amount: 0.25,
      attribute: Attribute.ShieldStrength,
      characterId: CHARACTER_ID,
      kind: KitEffectKind.Buff,
      secondsRemaining: 12,
    };

    hitPartyMember(party, combatant, { effects: [shield, buff] }, characterIdCombatantMap, 100);

    expect(getPartyMember(party, CHARACTER_ID).healthShare).toBeCloseTo(1 - (100 - 50 * 1.25) / MAX_HEALTH);
  });

  test("should lose the whole hit's share of max HP with no shield up", () => {
    expect.hasAssertions();

    const party = createParty([CHARACTER_ID]);

    hitPartyMember(party, combatant, { effects: [] }, characterIdCombatantMap, 100);

    expect(getPartyMember(party, CHARACTER_ID).healthShare).toBeCloseTo(1 - 100 / MAX_HEALTH);
  });

  test("a health change from a hit carries the hit's element, and a drain carries none", () => {
    expect.hasAssertions();

    const party = createParty([CHARACTER_ID]);
    hitPartyMember(party, combatant, { effects: [] }, characterIdCombatantMap, 250, Element.Pyro);
    damagePartyMember(party, CHARACTER_ID, 0.25, { sourceCharacterId: SOURCE_CHARACTER_ID });

    expect(party.step.healthChanges).toStrictEqual([
      {
        bondOfLifeShare: 0,
        characterId: CHARACTER_ID,
        element: Element.Pyro,
        healthShare: -0.25,
        healthShareBefore: 1,
        isFallRefused: false,
        overflowHealthShare: 0,
      },
      {
        bondOfLifeShare: 0,
        characterId: CHARACTER_ID,
        healthShare: -0.25,
        healthShareBefore: 0.75,
        isFallRefused: false,
        overflowHealthShare: 0,
        sourceCharacterId: SOURCE_CHARACTER_ID,
      },
    ]);
  });
});
