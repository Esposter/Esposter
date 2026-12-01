import type { Combatant } from "#src/models/kit/Combatant";

import { AttackTag } from "#src/models/combat/AttackTag";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { createKitStrike } from "#src/services/kit/createKitStrike.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { createParty } from "#src/services/party/createParty";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { createSamuraiConductPassiveModule } from "#src/services/weapon/passives/createSamuraiConductPassiveModule";
import { createWeaponDamageTaken } from "#src/services/weapon/passives/createWeaponDamageTaken.test";
import { createWeaponEnemy } from "#src/services/weapon/passives/createWeaponEnemy.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { describe, expect, test } from "vitest";

describe(createSamuraiConductPassiveModule, () => {
  // Synthetic params: half Elemental Skill DMG, two energy spent, three regenerated on each
  // Two-second tick for four seconds, and a five-second cooldown
  const samuraiConductPassiveModule = createSamuraiConductPassiveModule([0.5, 2, 3, 4, 5]);
  const enemy = createWeaponEnemy();
  const wielder: Combatant = createWielderCombatant();

  test("an Elemental Skill is raised by the rank's percentage of DMG and a normal attack is not", () => {
    expect.hasAssertions();

    const party = createParty([TRAVELER_CHARACTER_ID]);

    expect(
      samuraiConductPassiveModule.getStrikeDamageBonus?.(
        createKitStrike(wielder, AttackTag.ElementalSkill),
        enemy,
        party,
        [],
      ),
    ).toBe(0.5);
    expect(
      samuraiConductPassiveModule.getStrikeDamageBonus?.(
        createKitStrike(wielder, AttackTag.NormalAttack),
        enemy,
        party,
        [],
      ),
    ).toBe(0);
  });

  test("an Elemental Skill hit spends the rank's energy and regenerates the rank's energy on each two-second tick", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    getPartyMember(context.party, TRAVELER_CHARACTER_ID).energy = 10;
    samuraiConductPassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.ElementalSkill, enemy),
      context,
      wielder,
    );

    expect(getPartyMember(context.party, TRAVELER_CHARACTER_ID).energy).toBe(8);

    stepKitSeconds(context, 4.1);

    expect(getPartyMember(context.party, TRAVELER_CHARACTER_ID).energy).toBe(14);
  });

  test("a second Elemental Skill hit inside the cooldown spends and regenerates nothing", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    getPartyMember(context.party, TRAVELER_CHARACTER_ID).energy = 10;
    samuraiConductPassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.ElementalSkill, enemy),
      context,
      wielder,
    );
    samuraiConductPassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.ElementalSkill, enemy),
      context,
      wielder,
    );

    stepKitSeconds(context, 4.1);

    expect(getPartyMember(context.party, TRAVELER_CHARACTER_ID).energy).toBe(14);
  });

  test("a normal attack hit spends and regenerates nothing", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    getPartyMember(context.party, TRAVELER_CHARACTER_ID).energy = 10;
    samuraiConductPassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.NormalAttack, enemy),
      context,
      wielder,
    );

    stepKitSeconds(context, 4.1);

    expect(getPartyMember(context.party, TRAVELER_CHARACTER_ID).energy).toBe(10);
  });
});
