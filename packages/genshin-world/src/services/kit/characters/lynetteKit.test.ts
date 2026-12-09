import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitField } from "#src/models/kit/KitField";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { Element } from "#src/models/shared/Element";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { createLynetteKitBehaviour, LYNETTE_CHARACTER_ID } from "#src/services/kit/characters/lynetteKit";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createParty } from "#src/services/party/createParty";
import { describe, expect, test } from "vitest";

const LYNETTE_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, LYNETTE_CHARACTER_ID);

describe(createLynetteKitBehaviour, () => {
  // The effects the burst's start adds to the team's, which its owner holds
  const castBurst = (): KitEffectState => {
    const kitEffectState: KitEffectState = { effects: [] };
    LYNETTE_KIT.elementalBurst.onStart?.(createKitTestContext(createLynetteCombatant(), { kitEffectState }));
    return kitEffectState;
  };

  const createLynetteCombatant = (): Combatant => ({
    ascension: 0,
    attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: MAX_HEALTH }]),
    characterId: LYNETTE_CHARACTER_ID,
    constellationCount: 0,
    elementalResonances: [],
    kit: LYNETTE_KIT,
    level: 90,
    weaponType: WeaponType.Sword,
  });

  const MAX_HEALTH = 10_000;

  test("reads the strikes', charged attack's, plunges' and skill's multipliers from her proud skill groups", () => {
    expect.hasAssertions();

    const multipliers = [
      ...LYNETTE_KIT.normalAttacks.flatMap(({ hits }) => hits.map(({ talentMultiplier }) => talentMultiplier)),
      ...LYNETTE_KIT.chargedAttack.hits.map(({ talentMultiplier }) => talentMultiplier),
      LYNETTE_KIT.plungeCollision.talentMultiplier,
      ...LYNETTE_KIT.lowPlunge.hits.map(({ talentMultiplier }) => talentMultiplier),
      ...LYNETTE_KIT.highPlunge.hits.map(({ talentMultiplier }) => talentMultiplier),
      ...LYNETTE_KIT.elementalSkill.hits.map(({ talentMultiplier }) => talentMultiplier),
    ];

    expect(multipliers).toStrictEqual([
      0.430817, 0.376121, 0.27864, 0.215929, 0.631541, 0.44204, 0.61404, 0.639324, 1.278377, 1.596762, 2.68,
    ]);
  });

  test("the charged attack costs 20 stamina, her burst costs 70 energy and cools for 18 seconds, and her skill cools for 12 seconds", () => {
    expect.hasAssertions();
    expect({
      burstCooldownSeconds: LYNETTE_KIT.burstCooldownSeconds,
      burstEnergyCost: LYNETTE_KIT.burstEnergyCost,
      chargedAttackStamina: LYNETTE_KIT.chargedAttackStamina,
      skillCooldownSeconds: LYNETTE_KIT.skillCooldownSeconds,
    }).toStrictEqual({
      burstCooldownSeconds: 18,
      burstEnergyCost: 70,
      chargedAttackStamina: 20,
      skillCooldownSeconds: 12,
    });
  });

  test("magic trick: astonishing shift's bogglecat box ticks every 59 frames from 122", () => {
    expect.hasAssertions();

    const field = castBurst().effects.find((effect): effect is KitField => effect.kind === KitEffectKind.Field);

    expect({ nextTickSeconds: field?.nextTickSeconds, tickIntervalSeconds: field?.tickIntervalSeconds }).toStrictEqual({
      nextTickSeconds: 122 / 60,
      tickIntervalSeconds: 59 / 60,
    });
  });

  // Magic Trick cast by Lynette at the given ascension, with a Pyro and a Hydro member beside her, and the ATK buffs it
  // Gives the team
  const readSynergyBuffs = (ascension: number): KitEffectState["effects"] => {
    const lynette = { ...createLynetteCombatant(), ascension, element: Element.Anemo };
    const pyro: Combatant = { ...createLynetteCombatant(), characterId: 1, element: Element.Pyro };
    const hydro: Combatant = { ...createLynetteCombatant(), characterId: 2, element: Element.Hydro };
    const kitEffectState: KitEffectState = { effects: [] };
    LYNETTE_KIT.elementalBurst.onStart?.(
      createKitTestContext(lynette, {
        characterIdCombatantMap: new Map([
          [hydro.characterId, hydro],
          [LYNETTE_CHARACTER_ID, lynette],
          [pyro.characterId, pyro],
        ]),
        kitEffectState,
        party: createParty([LYNETTE_CHARACTER_ID, pyro.characterId, hydro.characterId]),
      }),
    );
    return kitEffectState.effects.filter(
      (effect) => effect.kind === KitEffectKind.Buff && effect.attribute === Attribute.AttackPercent,
    );
  };

  test("a passive takes effect at its ascension phase", () => {
    expect.hasAssertions();

    expect(readSynergyBuffs(1)).toStrictEqual(
      [LYNETTE_CHARACTER_ID, 1, 2].map((characterId) => ({
        amount: 0.08 + 2 * 0.04,
        attribute: Attribute.AttackPercent,
        characterId,
        kind: KitEffectKind.Buff,
        secondsRemaining: 10,
        source: "lynette-sophisticated-synergy",
      })),
    );
  });

  test("a passive does not take effect below its ascension phase", () => {
    expect.hasAssertions();

    expect(readSynergyBuffs(0)).toStrictEqual([]);
  });

  test("constellation 4 adds one charge to her skill", () => {
    expect.hasAssertions();
    expect(LYNETTE_KIT.getSkillChargeBonus?.({ ...createLynetteCombatant(), constellationCount: 4 })).toBe(1);
  });

  test("constellation 3 adds no charge to her skill", () => {
    expect.hasAssertions();
    expect(LYNETTE_KIT.getSkillChargeBonus?.({ ...createLynetteCombatant(), constellationCount: 3 })).toBe(0);
  });
});
