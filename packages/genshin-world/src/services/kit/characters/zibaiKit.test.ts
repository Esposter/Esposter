import type { Combatant } from "#src/models/kit/Combatant";
import type { Kit } from "#src/models/kit/Kit";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitHit } from "#src/models/kit/KitHit";
import type { KitInput } from "#src/models/kit/KitInput";
import type { KitNormalAttackLandedEvent } from "#src/models/kit/KitNormalAttackLandedEvent";
import type { KitReaction } from "#src/models/kit/KitReaction";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { LunarReactionType } from "#src/models/combat/LunarReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import {
  createZibaiKitBehaviour,
  PHASE_SHIFT_RADIANCE_STATUS_ID,
  ZIBAI_CHARACTER_ID,
} from "#src/services/kit/characters/zibaiKit";
import { createKitState } from "#src/services/kit/createKitState";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { countKitResource } from "#src/services/kit/effects/countKitResource";
import { findKitStance } from "#src/services/kit/effects/findKitStance";
import { landKitHits } from "#src/services/kit/landKitHits";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { startNextKitAction } from "#src/services/kit/startNextKitAction";
import { withMoonsignBenediction } from "#src/services/kit/withMoonsignBenediction.test";
import { createParty } from "#src/services/party/createParty";
import { createPartyMember } from "#src/services/party/createPartyMember";
import { takeOne } from "@esposter/shared";
import { createStamina, LocomotionState, STAMINA_MAX } from "genshin-engine";
import { describe, expect, test } from "vitest";

const ZIBAI_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, ZIBAI_CHARACTER_ID);
const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

describe(createZibaiKitBehaviour, () => {
  const MAX_HEALTH = 10_000;
  const SKILL_PRESS: KitInput = {
    height: 0,
    isAttackHeld: false,
    isAttackPressed: false,
    isBurstPressed: false,
    isSkillHeld: false,
    isSkillPressed: true,
    locomotionState: LocomotionState.Idle,
  };

  const createZibaiCombatant = (): Combatant => ({
    ascension: 0,
    attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: MAX_HEALTH }]),
    characterId: ZIBAI_CHARACTER_ID,
    constellationCount: 0,
    elementalResonances: [],
    kit: ZIBAI_KIT,
    level: 90,
    weaponType: WeaponType.Sword,
  });

  test("reads each talent multiplier from its proud skill groups", () => {
    expect.hasAssertions();
    expect([
      ...ZIBAI_KIT.normalAttacks.flatMap(({ hits }) => hits.map(({ talentMultiplier }) => talentMultiplier)),
      ...ZIBAI_KIT.chargedAttack.hits.map(({ talentMultiplier }) => talentMultiplier),
      ZIBAI_KIT.plungeCollision.talentMultiplier,
      ...ZIBAI_KIT.lowPlunge.hits.map(({ talentMultiplier }) => talentMultiplier),
      ...ZIBAI_KIT.highPlunge.hits.map(({ talentMultiplier }) => talentMultiplier),
    ]).toStrictEqual([
      0.505542, 0.465527, 0.308882, 0.308882, 0.778954, 0.73659, 0.73659, 0.639324, 1.278377, 1.596762,
    ]);
  });

  test("costs 60 energy for its burst, cooling for 15 seconds, and 20 stamina for its charged attack, its skill cooling for 18 seconds", () => {
    expect.hasAssertions();
    expect({
      burstCooldownSeconds: ZIBAI_KIT.burstCooldownSeconds,
      burstEnergyCost: ZIBAI_KIT.burstEnergyCost,
      chargedAttackStamina: ZIBAI_KIT.chargedAttackStamina,
      skillCooldownSeconds: ZIBAI_KIT.skillCooldownSeconds,
    }).toStrictEqual({
      burstCooldownSeconds: 15,
      burstEnergyCost: 60,
      chargedAttackStamina: 20,
      skillCooldownSeconds: 18,
    });
  });

  test("her skill enters Lunar Phase Shift, where her normal attacks and charged attack are Geo, for a stance with its own four normal attacks", () => {
    expect.hasAssertions();

    const context = createKitTestContext(createZibaiCombatant());

    ZIBAI_KIT.elementalSkill.onStart?.(context);
    const stance = findKitStance(context.kitEffectState.effects, ZIBAI_CHARACTER_ID);
    const normalAttackHits = stance?.combatant.kit.normalAttacks.flatMap((action) => action.hits) ?? [];
    const chargedAttackHits = stance?.combatant.kit.chargedAttack.hits ?? [];

    expect(stance?.combatant.kit.normalAttacks).toHaveLength(4);
    expect(new Set(normalAttackHits.map(({ element }) => element))).toStrictEqual(new Set<Element>([Element.Geo]));
    expect(new Set(chargedAttackHits.map(({ element }) => element))).toStrictEqual(new Set<Element>([Element.Geo]));
    expect(stance?.secondsRemaining).toBe(15);
  });

  test("her fourth normal attack's extra instance of Geo DMG lands only at Ascendant Gleam", () => {
    expect.hasAssertions();

    const zibai = createZibaiCombatant();
    const context = createKitTestContext(zibai);
    ZIBAI_KIT.elementalSkill.onStart?.(context);
    const fourthStrikeHits =
      findKitStance(context.kitEffectState.effects, ZIBAI_CHARACTER_ID)?.combatant.kit.normalAttacks[3]?.hits ?? [];
    const countLandedHits = (landingContext: KitContext): number => {
      const landedHits: KitHit[] = [];
      landKitHits(fourthStrikeHits, 0, Number.POSITIVE_INFINITY, landedHits, landingContext);
      return landedHits.length;
    };

    // Zibai alone is no Moonsign, so only the strike's first hit lands
    expect(countLandedHits(context)).toBe(1);

    // Two Moonsign benedictions deployed make Ascendant Gleam, which lands the extra instance too
    const gleamZibai = withMoonsignBenediction(zibai);
    const gleamContext = createKitTestContext(gleamZibai, {
      characterIdCombatantMap: new Map([
        [TRAVELER_CHARACTER_ID, withMoonsignBenediction({ ...zibai, characterId: TRAVELER_CHARACTER_ID })],
        [ZIBAI_CHARACTER_ID, gleamZibai],
      ]),
      party: createParty([ZIBAI_CHARACTER_ID, TRAVELER_CHARACTER_ID]),
    });

    expect(countLandedHits(gleamContext)).toBe(2);
  });

  test("from Constellation 2 her Lunar Phase Shift raises the party's Lunar-Crystallize DMG 30%, and no other reaction's", () => {
    expect.hasAssertions();

    const combatant = { ...createZibaiCombatant(), constellationCount: 2 };
    const context = createKitTestContext(combatant);
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const createReaction = (reactionType: KitReaction["reactionType"]): KitReaction => ({
      combatant,
      enemy,
      reactionType,
    });
    const readReactionBonus = (reactionType: KitReaction["reactionType"]) =>
      ZIBAI_KIT.getPartyReactionBonus?.(combatant, createReaction(reactionType), context);
    const outsideShift = readReactionBonus(LunarReactionType.LunarCrystallize);

    ZIBAI_KIT.elementalSkill.onStart?.(context);

    expect({
      inShift: readReactionBonus(LunarReactionType.LunarCrystallize),
      inShiftOtherReaction: readReactionBonus(LunarReactionType.LunarBloom),
      outsideShift,
    }).toStrictEqual({ inShift: { damageBonus: 0.3 }, inShiftOtherReaction: {}, outsideShift: {} });
  });

  test("her Lunar Phase Shift gains 10 Radiance a second, and 5 for a normal attack's hit once every half second, up to 100", () => {
    expect.hasAssertions();

    const combatant = createZibaiCombatant();
    const context = createKitTestContext(combatant);
    const radiance = () =>
      countKitResource(context.kitEffectState.effects, ZIBAI_CHARACTER_ID, PHASE_SHIFT_RADIANCE_STATUS_ID);
    const normalAttackLanded: KitNormalAttackLandedEvent = {
      action: takeOne(ZIBAI_KIT.normalAttacks),
      kind: KitEventKind.NormalAttackLanded,
    };

    ZIBAI_KIT.elementalSkill.onStart?.(context);
    ZIBAI_KIT.onStep?.(context, combatant, 2);

    expect(radiance()).toBe(20);

    ZIBAI_KIT.onKitEvent?.(normalAttackLanded, context, combatant);

    expect(radiance()).toBe(25);

    ZIBAI_KIT.onKitEvent?.(normalAttackLanded, context, combatant);

    expect(radiance()).toBe(25);

    ZIBAI_KIT.onStep?.(context, combatant, 10);

    expect(radiance()).toBe(100);
  });

  test("spirit steed's stride spends 70 radiance, and the fourth stride ends lunar phase shift", () => {
    expect.hasAssertions();

    const combatant = createZibaiCombatant();
    const context = createKitTestContext(combatant);
    const checkIsShiftActive = (): boolean =>
      findKitStance(context.kitEffectState.effects, ZIBAI_CHARACTER_ID) !== undefined;
    const playStride = () =>
      findKitStance(context.kitEffectState.effects, ZIBAI_CHARACTER_ID)?.combatant.kit.elementalSkill.onStart?.(
        context,
      );

    ZIBAI_KIT.elementalSkill.onStart?.(context);
    ZIBAI_KIT.onStep?.(context, combatant, 8);
    playStride();

    expect(countKitResource(context.kitEffectState.effects, ZIBAI_CHARACTER_ID, PHASE_SHIFT_RADIANCE_STATUS_ID)).toBe(
      10,
    );

    playStride();
    playStride();

    expect(checkIsShiftActive()).toBe(true);

    playStride();

    expect(checkIsShiftActive()).toBe(false);
  });

  test("spirit steed's stride starts only with 70 radiance held", () => {
    expect.hasAssertions();

    const combatant = createZibaiCombatant();
    const context = createKitTestContext(combatant);
    const stride = () =>
      findKitStance(context.kitEffectState.effects, ZIBAI_CHARACTER_ID)?.combatant.kit.elementalSkill;

    ZIBAI_KIT.elementalSkill.onStart?.(context);
    ZIBAI_KIT.onStep?.(context, combatant, 6);

    expect(stride()?.canStart?.(context)).toBe(false);

    ZIBAI_KIT.onStep?.(context, combatant, 2);

    expect(stride()?.canStart?.(context)).toBe(true);
  });

  test("spirit steed's stride starts 8 seconds into a shift, the cooldown its cast left running notwithstanding", () => {
    expect.hasAssertions();

    const combatant = createZibaiCombatant();
    const context = createKitTestContext(combatant);
    const partyMember = createPartyMember();
    const stamina = createStamina(STAMINA_MAX);
    const press = (kit: Kit) =>
      startNextKitAction(createKitState(), kit, SKILL_PRESS, partyMember, stamina, true, [], context);
    const stanceKit = () => findKitStance(context.kitEffectState.effects, ZIBAI_CHARACTER_ID)?.combatant.kit;

    expect(press(ZIBAI_KIT)).toBe(ZIBAI_KIT.elementalSkill);

    ZIBAI_KIT.elementalSkill.onStart?.(context);
    ZIBAI_KIT.onStep?.(context, combatant, 8);

    expect(stanceKit()).toBeDefined();
    expect(press(stanceKit() ?? ZIBAI_KIT)).toBe(stanceKit()?.elementalSkill);
    expect(partyMember.skillCooldownSeconds).toBe(ZIBAI_KIT.skillCooldownSeconds);
  });
});
