import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitShield } from "#src/models/kit/KitShield";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { OTHER_CHARACTER_ID } from "#src/services/kit/constants.test";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { absorbKitShield } from "#src/services/kit/effects/absorbKitShield";
import { addKitEffect } from "#src/services/kit/effects/addKitEffect";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { describe, expect, test } from "vitest";

const TRAVELER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);

describe(absorbKitShield, () => {
  const CHARACTER_ID = TRAVELER_CHARACTER_ID;
  const combatant = createKitCombatant(CHARACTER_ID, TRAVELER_KIT, { level: 90 });

  test("absorbs damage up to its health and gives back the rest, and is spent when its health runs out", () => {
    expect.hasAssertions();

    const effects: KitShield[] = [
      { characterId: CHARACTER_ID, health: 100, kind: KitEffectKind.Shield, secondsRemaining: 12 },
    ];

    expect(absorbKitShield(effects, combatant, 40, undefined)).toBe(0);
    expect(absorbKitShield(effects, combatant, 80, undefined)).toBe(20);
    expect(effects).toStrictEqual([
      { characterId: CHARACTER_ID, health: 0, kind: KitEffectKind.Shield, secondsRemaining: 0 },
    ]);
  });

  test("takes a strike on the character on the field from a shield another character cast", () => {
    expect.hasAssertions();

    const effects: KitShield[] = [
      { characterId: OTHER_CHARACTER_ID, health: 100, kind: KitEffectKind.Shield, secondsRemaining: 12 },
    ];

    expect(absorbKitShield(effects, combatant, 40, undefined)).toBe(0);
    expect(effects).toStrictEqual([
      { characterId: OTHER_CHARACTER_ID, health: 60, kind: KitEffectKind.Shield, secondsRemaining: 12 },
    ]);
  });

  test("every live shield takes the strike at once, and the character loses the least any of them passes on", () => {
    expect.hasAssertions();

    const effects: KitShield[] = [
      { characterId: OTHER_CHARACTER_ID, health: 30, kind: KitEffectKind.Shield, secondsRemaining: 12 },
      { characterId: CHARACTER_ID, health: 20, kind: KitEffectKind.Shield, secondsRemaining: 12 },
    ];

    expect(absorbKitShield(effects, combatant, 80, undefined)).toBe(50);
    expect(effects).toStrictEqual([
      { characterId: OTHER_CHARACTER_ID, health: 0, kind: KitEffectKind.Shield, secondsRemaining: 0 },
      { characterId: CHARACTER_ID, health: 0, kind: KitEffectKind.Shield, secondsRemaining: 0 },
    ]);
  });

  test("a recast by the caster while another character is on the field replaces only her shield, and the strike still reaches the shields left", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = {
      effects: [
        { characterId: CHARACTER_ID, health: 100, kind: KitEffectKind.Shield, secondsRemaining: 12 },
        { characterId: OTHER_CHARACTER_ID, health: 100, kind: KitEffectKind.Shield, secondsRemaining: 12 },
      ],
    };
    addKitEffect(kitEffectState, {
      characterId: CHARACTER_ID,
      health: 50,
      kind: KitEffectKind.Shield,
      secondsRemaining: 12,
    });
    const otherCombatant = { ...combatant, characterId: OTHER_CHARACTER_ID };

    expect(absorbKitShield(kitEffectState.effects, otherCombatant, 40, undefined)).toBe(0);
    expect(kitEffectState.effects).toStrictEqual([
      { characterId: CHARACTER_ID, health: 100, kind: KitEffectKind.Shield, secondsRemaining: 0 },
      { characterId: OTHER_CHARACTER_ID, health: 60, kind: KitEffectKind.Shield, secondsRemaining: 12 },
      { characterId: CHARACTER_ID, health: 10, kind: KitEffectKind.Shield, secondsRemaining: 12 },
    ]);
  });
});
