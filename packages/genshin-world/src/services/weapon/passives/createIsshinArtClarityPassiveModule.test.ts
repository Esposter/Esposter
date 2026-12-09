import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { SMALL_AOE_AREA } from "#src/services/weapon/passives/constants";
import { createIsshinArtClarityPassiveModule } from "#src/services/weapon/passives/createIsshinArtClarityPassiveModule";
import { createWeaponDamageTaken } from "#src/services/weapon/passives/createWeaponDamageTaken.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { getBuff } from "#src/services/weapon/passives/getBuff.test";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

describe(createIsshinArtClarityPassiveModule, () => {
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
  const wielder: Combatant = createWielderCombatant();
  // Isshin Art Clarity with synthetic params: 180% ATK as the Gale's hit, 15% ATK for eight seconds, once every eight
  // Seconds
  const isshinArtClarityPassiveModule = createIsshinArtClarityPassiveModule([1.8, 0.15, 8, 8]);

  test.each([AttackTag.NormalAttack, AttackTag.ChargedAttack, AttackTag.PlungingAttack])(
    "a %s the wielder lands queues the gale and raises its ATK",
    (attackTag) => {
      expect.hasAssertions();

      const kitEffectState: KitEffectState = { effects: [] };
      const context = createKitTestContext(wielder, { kitEffectState });
      isshinArtClarityPassiveModule.onKitEvent?.(createWeaponDamageTaken(wielder, attackTag, enemy), context, wielder);

      expect(context.strikes).toStrictEqual([
        {
          body: context.body,
          combatant: wielder,
          hit: { hitArea: SMALL_AOE_AREA, hitmarkSeconds: 0, poiseDamage: 0, talentMultiplier: 1.8 },
        },
      ]);
      expect(getBuff(kitEffectState, Attribute.AttackPercent)).toStrictEqual({
        amount: 0.15,
        attribute: Attribute.AttackPercent,
        characterId: wielder.characterId,
        kind: KitEffectKind.Buff,
        secondsRemaining: 8,
        source: "isshinArtClarity",
      });
    },
  );

  test("a hit inside the cooldown queues no second gale and raises no further ATK", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wielder, { kitEffectState });
    isshinArtClarityPassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.NormalAttack, enemy),
      context,
      wielder,
    );
    isshinArtClarityPassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.NormalAttack, enemy),
      context,
      wielder,
    );

    expect(context.strikes).toHaveLength(1);
    expect(kitEffectState.effects.filter((effect) => effect.kind === KitEffectKind.Buff)).toHaveLength(1);
  });

  test("an attack by another character draws no gale", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wielder, { kitEffectState });
    const otherCharacter: Combatant = { ...wielder, characterId: TRAVELER_CHARACTER_ID + 1 };
    isshinArtClarityPassiveModule.onKitEvent?.(
      createWeaponDamageTaken(otherCharacter, AttackTag.NormalAttack, enemy),
      context,
      wielder,
    );

    expect(context.strikes).toHaveLength(0);
    expect(kitEffectState.effects).toHaveLength(0);
  });
});
