import type { Combatant } from "#src/models/kit/Combatant";
import type { KitStrike } from "#src/models/kit/KitStrike";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { EnemyKindId } from "#src/models/enemy/EnemyKindId";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createParty } from "#src/services/party/createParty";
import { createBaneOfTheSoftPassiveModule } from "#src/services/weapon/passives/createBaneOfTheSoftPassiveModule";
import { createWeaponEnemy } from "#src/services/weapon/passives/createWeaponEnemy.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const TRAVELER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);

describe(createBaneOfTheSoftPassiveModule, () => {
  const wielder: Combatant = createWielderCombatant();
  const strike: KitStrike = {
    body: { facing: 0, height: 0, position: { x: 0, z: 0 } },
    combatant: wielder,
    hit: takeOne(takeOne(TRAVELER_KIT.normalAttacks).hits),
  };
  const party = createParty([TRAVELER_CHARACTER_ID]);
  // Bane of the Soft with a synthetic percentage, which is its only param
  const baneOfTheSoftPassiveModule = createBaneOfTheSoftPassiveModule([0.2]);

  test("a strike on a slime is raised by the rank's percentage", () => {
    expect.hasAssertions();

    const enemy = { ...createWeaponEnemy(), enemyKindId: EnemyKindId.AnemoSlime };

    expect(baneOfTheSoftPassiveModule.getStrikeDamageBonus?.(strike, enemy, party, [])).toBe(0.2);
  });

  test("a strike on another kind of enemy is not raised", () => {
    expect.hasAssertions();

    const enemy = { ...createWeaponEnemy(), enemyKindId: EnemyKindId.HilichurlFighter };

    expect(baneOfTheSoftPassiveModule.getStrikeDamageBonus?.(strike, enemy, party, [])).toBe(0);
  });
});
