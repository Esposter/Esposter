import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitField } from "#src/models/kit/KitField";
import type { KitInput } from "#src/models/kit/KitInput";
import type { KitSummon } from "#src/models/kit/KitSummon";
import type { KitTaunt } from "#src/models/kit/KitTaunt";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { castKitAction } from "#src/services/kit/castKitAction.test";
import { createGanyuKitBehaviour, GANYU_CHARACTER_ID } from "#src/services/kit/characters/ganyuKit";
import { CHARGED_ATTACK_HOLD_SECONDS } from "#src/services/kit/constants";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitState } from "#src/services/kit/createKitState";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { startNextKitAction } from "#src/services/kit/startNextKitAction";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { createPartyMember } from "#src/services/party/createPartyMember";
import { KIT_FRAMES_PER_SECOND } from "#src/services/shared/constants";
import { takeOne } from "@esposter/shared";
import { createStamina, LocomotionState, STAMINA_MAX } from "genshin-engine";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const GANYU_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, GANYU_CHARACTER_ID);
const createGanyuCombatant = (ascension = 0, constellationCount = 0): Combatant =>
  createKitCombatant(GANYU_CHARACTER_ID, GANYU_KIT, {
    ascension,
    attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: 10_000 }]),
    constellationCount,
    level: 90,
    weaponType: WeaponType.Bow,
  });

// The buffs a field's tick gives the active character, from the field its caster of the given ascension cast
const getTickBuffs = (ascension: number): KitEffect[] => {
  const field = castKitAction(GANYU_KIT.elementalBurst, createGanyuCombatant(ascension)).effects.find(
    (effect): effect is KitField => effect.kind === KitEffectKind.Field,
  );
  const kitEffectState: KitEffectState = { effects: [] };
  field?.onTick(
    createKitTestContext(createGanyuCombatant(), { characterIdCombatantMap: new Map(), kitEffectState }),
    0,
  );
  return kitEffectState.effects.filter((effect) => effect.kind === KitEffectKind.Buff);
};

describe(createGanyuKitBehaviour, () => {
  const IDLE_INPUT: KitInput = {
    height: 0,
    isAttackHeld: false,
    isAttackPressed: false,
    isBurstPressed: false,
    isSkillHeld: false,
    isSkillPressed: false,
    locomotionState: LocomotionState.Idle,
  };

  // Starts a fully charged shot from a held attack whose strike has ended, as the charge holds it, and returns it
  // With its state
  const startChargedShot = (context: KitContext) => {
    const kitState = createKitState();
    kitState.attackHeldSeconds = CHARGED_ATTACK_HOLD_SECONDS;
    const action = startNextKitAction(
      kitState,
      GANYU_KIT,
      IDLE_INPUT,
      createPartyMember(),
      createStamina(STAMINA_MAX),
      true,
      [],
      context,
    );
    return { action, kitState };
  };

  test("reads each talent multiplier from its proud skill groups", () => {
    expect.hasAssertions();

    const multipliers = [
      ...GANYU_KIT.normalAttacks.map((action) => takeOne(action.hits).talentMultiplier),
      ...GANYU_KIT.chargedAttack.hits.map(({ talentMultiplier }) => talentMultiplier),
      GANYU_KIT.plungeCollision.talentMultiplier,
      takeOne(GANYU_KIT.lowPlunge.hits).talentMultiplier,
      takeOne(GANYU_KIT.highPlunge.hits).talentMultiplier,
      takeOne(GANYU_KIT.elementalSkill.hits).talentMultiplier,
    ];
    const expectedMultipliers = [
      0.31734, 0.35604, 0.45494, 0.45494, 0.48246, 0.5762, 1.28, 2.176, 0.568288, 1.136335, 1.419344, 1.2,
    ];

    expect(multipliers).toStrictEqual(expectedMultipliers);
  });

  test("the fully charged Frostflake Arrow lands at 113 frames and its Bloom 18 frames after the arrow's travel", () => {
    expect.hasAssertions();
    expect(
      GANYU_KIT.chargedAttack.hits.map(({ hitmarkSeconds }) => Math.round(hitmarkSeconds * KIT_FRAMES_PER_SECOND)),
    ).toStrictEqual([113, 131]);
    expect(Math.round(GANYU_KIT.chargedAttack.seconds * KIT_FRAMES_PER_SECOND)).toBe(113);
  });

  test("the Ascension 1 passive, Undivided Heart, takes effect at its ascension phase", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const hit = takeOne(GANYU_KIT.chargedAttack.hits);
    const combatant = createGanyuCombatant(1);
    const context = createKitTestContext(combatant, { kitEffectState });
    hit.onStrike?.(
      context,
      { body: context.body, combatant, hit },
      createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""),
    );

    expect(kitEffectState.effects).toStrictEqual([
      {
        amount: 0.2,
        attribute: Attribute.CriticalRate,
        characterId: GANYU_CHARACTER_ID,
        kind: KitEffectKind.Buff,
        secondsRemaining: 5,
        source: "ganyu-undivided-heart",
      },
    ]);
  });

  test("the Ascension 1 passive, Undivided Heart, does not take effect below its ascension phase", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const hit = takeOne(GANYU_KIT.chargedAttack.hits);
    const combatant = createGanyuCombatant(0);
    const context = createKitTestContext(combatant, { kitEffectState });
    hit.onStrike?.(
      context,
      { body: context.body, combatant, hit },
      createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""),
    );

    expect(kitEffectState.effects).toStrictEqual([]);
  });

  test("the Ice Lotus explodes 373 frames after it is cast, when its taunt runs out", () => {
    expect.hasAssertions();

    const taunt = castKitAction(GANYU_KIT.elementalSkill, createGanyuCombatant()).effects.find(
      (effect): effect is KitTaunt => effect.kind === KitEffectKind.Taunt,
    );

    expect(taunt?.secondsRemaining).toBeCloseTo(373 / KIT_FRAMES_PER_SECOND);
    expect(taunt?.explosion?.hitmarkSeconds).toBe(0);
  });

  test("the Celestial Shower's field ticks every 18 frames, and each tick's hit lands 8 frames after it", () => {
    expect.hasAssertions();

    const field = castKitAction(GANYU_KIT.elementalBurst, createGanyuCombatant()).effects.find(
      (effect): effect is KitField => effect.kind === KitEffectKind.Field,
    );
    const kitEffectState: KitEffectState = { effects: [] };
    field?.onTick(
      createKitTestContext(createGanyuCombatant(), { characterIdCombatantMap: new Map(), kitEffectState }),
      0,
    );

    expect(field?.tickIntervalSeconds).toBeCloseTo(18 / KIT_FRAMES_PER_SECOND);
    expect(field?.radius).toBe(10);

    const tickSummon = kitEffectState.effects.find(
      (effect): effect is KitSummon => effect.kind === KitEffectKind.Summon,
    );

    expect(tickSummon?.hits[0]?.hitmarkSeconds).toBeCloseTo(8 / KIT_FRAMES_PER_SECOND);
  });

  test("the Ascension 4 passive, Harmony between Heaven and Earth, takes effect at its ascension phase", () => {
    expect.hasAssertions();

    expect(getTickBuffs(4)).toStrictEqual([
      {
        amount: 0.2,
        attribute: Attribute.CryoDamageBonus,
        characterId: GANYU_CHARACTER_ID,
        kind: KitEffectKind.Buff,
        secondsRemaining: 1,
        source: "ganyu-harmony",
      },
    ]);
  });

  test("the Ascension 4 passive, Harmony between Heaven and Earth, does not take effect below its ascension phase", () => {
    expect.hasAssertions();

    expect(getTickBuffs(3)).toStrictEqual([]);
  });

  test("each Celestial Shower tick's hit lands from where it was cast, whatever the body does after", () => {
    expect.hasAssertions();

    const context = createKitTestContext(createGanyuCombatant());
    GANYU_KIT.elementalBurst.onStart?.(context);
    const field = context.kitEffectState.effects.find(
      (effect): effect is KitField => effect.kind === KitEffectKind.Field,
    );
    context.body.position.x = 0.1;
    field?.onTick(context, 0);
    const tickSummon = context.kitEffectState.effects.find(
      (effect): effect is KitSummon => effect.kind === KitEffectKind.Summon,
    );

    expect(tickSummon?.body.position).toStrictEqual({ x: 0, z: 0 });
  });

  test("constellation 6's Ice Lotus gives the next fully charged shot a charge skip, which starts it 83 frames in", () => {
    expect.hasAssertions();

    const context = createKitTestContext(createGanyuCombatant(0, 6));
    GANYU_KIT.elementalSkill.onStart?.(context);

    const { action, kitState } = startChargedShot(context);

    expect(action).toBe(GANYU_KIT.chargedAttack);
    expect(Math.round(kitState.actionSeconds * KIT_FRAMES_PER_SECOND)).toBe(83);
  });

  test("a charge skip is spent by the shot it starts, so the shot after it is charged in full", () => {
    expect.hasAssertions();

    const context = createKitTestContext(createGanyuCombatant(0, 6));
    GANYU_KIT.elementalSkill.onStart?.(context);
    startChargedShot(context);

    const { kitState } = startChargedShot(context);

    expect(kitState.actionSeconds).toBe(0);
  });

  test("constellation 5's Ice Lotus gives no charge skip", () => {
    expect.hasAssertions();

    const context = createKitTestContext(createGanyuCombatant(0, 5));
    GANYU_KIT.elementalSkill.onStart?.(context);

    const { kitState } = startChargedShot(context);

    expect(kitState.actionSeconds).toBe(0);
  });

  test("a charge skip runs out 30 seconds after the Ice Lotus is cast", () => {
    expect.hasAssertions();

    const standing = createKitTestContext(createGanyuCombatant(0, 6));
    GANYU_KIT.elementalSkill.onStart?.(standing);
    stepKitSeconds(standing, 29);

    const { kitState: standingKitState } = startChargedShot(standing);

    expect(Math.round(standingKitState.actionSeconds * KIT_FRAMES_PER_SECOND)).toBe(83);

    const runOut = createKitTestContext(createGanyuCombatant(0, 6));
    GANYU_KIT.elementalSkill.onStart?.(runOut);
    stepKitSeconds(runOut, 30);

    const { kitState: runOutKitState } = startChargedShot(runOut);

    expect(runOutKitState.actionSeconds).toBe(0);
  });

  test("constellation 2 adds one skill charge", () => {
    expect.hasAssertions();

    expect(GANYU_KIT.getSkillChargeBonus?.(createGanyuCombatant(0, 2))).toBe(1);
  });

  test("an inactive constellation changes nothing", () => {
    expect.hasAssertions();

    expect(GANYU_KIT.getSkillChargeBonus?.(createGanyuCombatant(0, 1))).toBe(0);
  });
});
