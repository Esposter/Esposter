import type { Combatant } from "#src/models/kit/Combatant";
import type { KitReactionTriggeredEvent } from "#src/models/kit/KitReactionTriggeredEvent";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { ReactionType } from "#src/models/combat/ReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { ALOY_CHARACTER_ID } from "#src/services/kit/characters/aloyKit";
import { ALYOSHA_CHARACTER_ID, createAlyoshaKitBehaviour } from "#src/services/kit/characters/alyoshaKit";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createParty } from "#src/services/party/createParty";
import { assert, describe, expect, test } from "vitest";

const ALYOSHA_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, ALYOSHA_CHARACTER_ID);
const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const createAlyoshaCombatant = (constellationCount: number): Combatant =>
  createKitCombatant(ALYOSHA_CHARACTER_ID, ALYOSHA_KIT, {
    attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: 10_000 }]),
    constellationCount,
    level: 90,
    weaponType: WeaponType.Bow,
  });

describe(createAlyoshaKitBehaviour, () => {
  const teammate = { ...createAlyoshaCombatant(0), characterId: ALOY_CHARACTER_ID };

  // The energy Alyosha holds after the same Superconduct lands on her party the given number of times, from the striker
  const readEnergyAfterReactions = (constellationCount: number, striker: Combatant, times: number): number => {
    const combatant = createAlyoshaCombatant(constellationCount);
    const party = createParty([ALYOSHA_CHARACTER_ID, ALOY_CHARACTER_ID]);
    const context = createKitTestContext(combatant, { party });
    const event: KitReactionTriggeredEvent = {
      enemy: createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""),
      kind: KitEventKind.ReactionTriggered,
      reactions: [{ element: Element.Electro, reactionType: ReactionType.Superconduct }],
      striker,
    };
    for (let index = 0; index < times; index++) ALYOSHA_KIT.onKitEvent?.(event, context, combatant);
    const alyosha = party.characterIdMemberMap.get(ALYOSHA_CHARACTER_ID);
    assert.exists(alyosha);
    return alyosha.energy;
  };

  test("constellation 1 gives Alyosha 15 energy for a teammate's Electro-related reaction, once within its 18 seconds", () => {
    expect.hasAssertions();

    expect(readEnergyAfterReactions(1, teammate, 3)).toBe(15);
  });

  test("constellation 1 gives Alyosha no energy for her own reaction, or without the constellation", () => {
    expect.hasAssertions();

    expect(readEnergyAfterReactions(1, createAlyoshaCombatant(1), 1)).toBe(0);
    expect(readEnergyAfterReactions(0, teammate, 1)).toBe(0);
  });
});
