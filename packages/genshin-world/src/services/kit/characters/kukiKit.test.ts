import type { Combatant } from "#src/models/kit/Combatant";
import type { KitAction } from "#src/models/kit/KitAction";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitEvent } from "#src/models/kit/KitEvent";
import type { KitField } from "#src/models/kit/KitField";
import type { KitStrike } from "#src/models/kit/KitStrike";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { FIXED_STEP_SECONDS } from "#src/services/constants";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { castEffects } from "#src/services/kit/castEffects.test";
import { createKukiKitBehaviour, KUKI_CHARACTER_ID } from "#src/services/kit/characters/kukiKit";
import { LINGER_SECONDS } from "#src/services/kit/constants";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { stepKitEffects } from "#src/services/kit/effects/stepKitEffects";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const KUKI_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, KUKI_CHARACTER_ID);
const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const createKukiCombatant = (ascension = 0, constellationCount = 0, elementalMastery = 0): Combatant => ({
  ascension,
  attributes: computeCharacterAttributes([
    { attribute: Attribute.BaseHealth, value: 10_000 },
    { attribute: Attribute.ElementalMastery, value: elementalMastery },
  ]),
  characterId: KUKI_CHARACTER_ID,
  constellationCount,
  elementalResonances: [],
  kit: KUKI_KIT,
  level: 90,
  weaponType: WeaponType.Catalyst,
});

const healthChange = (healthShareBefore: number, healthShare: number): KitEvent => ({
  bondOfLifeShare: 0,
  characterId: KUKI_CHARACTER_ID,
  healthShare,
  healthShareBefore,
  isFallRefused: false,
  kind: KitEventKind.HealthChanged,
  overflowHealthShare: 0,
});

const castSummon = (action: KitAction): KitSummon | undefined =>
  castEffects(action, createKukiCombatant()).find(
    (effect): effect is KitSummon => effect.kind === KitEffectKind.Summon,
  );

const ringsOf = (effects: readonly KitEffect[]): KitField[] =>
  effects.filter(
    (effect): effect is KitField => effect.kind === KitEffectKind.Field && Number.isFinite(effect.tickIntervalSeconds),
  );

const ringSeconds = (constellationCount: number): number =>
  castEffects(KUKI_KIT.elementalSkill, createKukiCombatant(0, constellationCount))
    .filter((effect): effect is KitField => effect.kind === KitEffectKind.Field)
    .find((field) => Number.isFinite(field.tickIntervalSeconds))?.secondsRemaining ?? 0;

describe(createKukiKitBehaviour, () => {
  test("reads the strikes', charged slashes' and plunges' multipliers from her proud skill groups", () => {
    expect.hasAssertions();

    const multipliers = [
      ...KUKI_KIT.normalAttacks.flatMap((action) => action.hits.map(({ talentMultiplier }) => talentMultiplier)),
      ...KUKI_KIT.chargedAttack.hits.map(({ talentMultiplier }) => talentMultiplier),
      KUKI_KIT.plungeCollision.talentMultiplier,
      ...KUKI_KIT.lowPlunge.hits.map(({ talentMultiplier }) => talentMultiplier),
      ...KUKI_KIT.highPlunge.hits.map(({ talentMultiplier }) => talentMultiplier),
    ];
    const expectedMultipliers = [0.48762, 0.44548, 0.5934, 0.7611, 0.556334, 0.667652, 0.639324, 1.278377, 1.596762];

    expect(multipliers).toStrictEqual(expectedMultipliers);
  });

  test("the charged attack costs 20 stamina, and her burst costs 60 energy and cools for 15 seconds", () => {
    expect.hasAssertions();
    expect({
      burstCooldownSeconds: KUKI_KIT.burstCooldownSeconds,
      burstEnergyCost: KUKI_KIT.burstEnergyCost,
      chargedAttackStamina: KUKI_KIT.chargedAttackStamina,
      skillCooldownSeconds: KUKI_KIT.skillCooldownSeconds,
    }).toStrictEqual({
      burstCooldownSeconds: 15,
      burstEnergyCost: 60,
      chargedAttackStamina: 20,
      skillCooldownSeconds: 15,
    });
  });

  test("gyoei Narukami Kariyama Rite's seven hits land from 50 frames every 17, each a share of her Max HP", () => {
    expect.hasAssertions();

    const hits = castSummon(KUKI_KIT.elementalBurst)?.hits ?? [];

    expect(hits.map(({ hitmarkSeconds }) => Math.round(hitmarkSeconds * 60))).toStrictEqual([
      50, 67, 84, 101, 118, 135, 152,
    ]);
    expect(takeOne(hits).additiveBaseDamageBonus?.(createKukiCombatant())).toBeCloseTo(360.48);
  });

  test("the Grass Ring lasts 12 seconds from its 23rd frame, and 15 from Constellation 2", () => {
    expect.hasAssertions();

    // The summon linger keeps the ring on the field for the step that lands its last tick
    expect(ringSeconds(1)).toBeCloseTo(23 / 60 + 12 + LINGER_SECONDS);
    expect(ringSeconds(2)).toBeCloseTo(23 / 60 + 15 + LINGER_SECONDS);
  });

  test("a second cast replaces the Grass Ring rather than standing beside it, as gcsim keeps one ring for the skill", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const combatant = createKukiCombatant();
    KUKI_KIT.elementalSkill.onStart?.(createKitTestContext(combatant, { kitEffectState }));
    KUKI_KIT.elementalSkill.onStart?.(createKitTestContext(combatant, { kitEffectState }));

    expect(ringsOf(kitEffectState.effects)).toHaveLength(1);
  });

  test("each Grass Ring tick heals the active character 3% of her Max HP and 288.89, and strikes 2 frames after it at 25.24%, from the 113th frame every 90", () => {
    expect.hasAssertions();

    const ring = ringsOf(castEffects(KUKI_KIT.elementalSkill, createKukiCombatant())).at(0);
    const context = createKitTestContext(createKukiCombatant());
    getPartyMember(context.party, KUKI_CHARACTER_ID).healthShare = 0.5;
    ring?.onTick(context, 0);
    const tickSummon = context.kitEffectState.effects.find(
      (effect): effect is KitSummon => effect.kind === KitEffectKind.Summon,
    );

    expect(ring?.nextTickSeconds).toBeCloseTo(113 / 60);
    expect(ring?.tickIntervalSeconds).toBeCloseTo(90 / 60);
    expect(getPartyMember(context.party, KUKI_CHARACTER_ID).healthShare).toBeCloseTo(0.5 + 0.03 + 288.8908 / 10_000);
    expect(takeOne(tickSummon?.hits ?? []).hitmarkSeconds).toBeCloseTo(2 / 60);
    expect(takeOne(tickSummon?.hits ?? []).talentMultiplier).toBeCloseTo(0.2524);
  });

  test("an Ascension 4 Grass Ring tick heals by 75% of the Elemental Mastery on her at that tick, buffs included", () => {
    expect.hasAssertions();

    const combatant = createKukiCombatant(4, 0, 200);
    const ring = ringsOf(castEffects(KUKI_KIT.elementalSkill, combatant)).at(0);
    const context = createKitTestContext(combatant);
    getPartyMember(context.party, KUKI_CHARACTER_ID).healthShare = 0.1;
    // The share of her health a tick raises her by
    const healFromTick = (tickIndex: number): number => {
      const healthShare = getPartyMember(context.party, KUKI_CHARACTER_ID).healthShare;
      ring?.onTick(context, tickIndex);
      return getPartyMember(context.party, KUKI_CHARACTER_ID).healthShare - healthShare;
    };
    const firstHeal = healFromTick(0);
    buffKitMember(context.kitEffectState, KUKI_CHARACTER_ID, {
      amount: 200,
      attribute: Attribute.ElementalMastery,
      secondsRemaining: 100,
      source: "",
    });
    const secondHeal = healFromTick(1);

    expect(firstHeal).toBeCloseTo(0.084972442, 10);
    expect(secondHeal).toBeCloseTo(0.102222442, 10);
  });

  test("the cast drains 30% of her health share, and no further than 20%", () => {
    expect.hasAssertions();

    const drain = castEffects(KUKI_KIT.elementalSkill, createKukiCombatant()).find(
      (effect): effect is KitField =>
        effect.kind === KitEffectKind.Field && effect.tickIntervalSeconds === Number.POSITIVE_INFINITY,
    );
    const drainTo = (healthShare: number): number => {
      const context = createKitTestContext(createKukiCombatant());
      getPartyMember(context.party, KUKI_CHARACTER_ID).healthShare = healthShare;
      drain?.onTick(context, 0);
      return getPartyMember(context.party, KUKI_CHARACTER_ID).healthShare;
    };

    expect(drainTo(1)).toBeCloseTo(0.7);
    expect(drainTo(0.25)).toBeCloseTo(0.2);
  });

  test("the initial hit adds a quarter of her Elemental Mastery to its base damage", () => {
    expect.hasAssertions();
    expect(takeOne(KUKI_KIT.elementalSkill.hits).additiveBaseDamageBonus?.(createKukiCombatant(0, 0, 200))).toBeCloseTo(
      50,
    );
  });
});

describe("breaking Free", () => {
  test("a passive takes effect at its ascension phase", () => {
    expect.hasAssertions();

    expect(KUKI_KIT.getPassiveBonuses?.(createKukiCombatant(1), 0.5, [], [])).toStrictEqual([
      { amount: 0.15, attribute: Attribute.HealingBonus },
    ]);
  });

  test("a passive does not take effect below its ascension phase", () => {
    expect.hasAssertions();

    expect(KUKI_KIT.getPassiveBonuses?.(createKukiCombatant(0), 0.5, [], [])).toStrictEqual([]);
  });

  test("a Constellation 4 Kuki's active character's hit under her ring marks the enemy for 9.7% of her Max HP, once every 5 seconds", () => {
    expect.hasAssertions();

    const combatant = createKukiCombatant(0, 4);
    const kitEffectState: KitEffectState = { effects: castEffects(KUKI_KIT.elementalSkill, combatant) };
    const context = createKitTestContext(combatant, { kitEffectState });
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const plungeHit: KitEvent = {
      attackTag: AttackTag.PlungingAttack,
      enemy,
      hit: takeOne(takeOne(KUKI_KIT.normalAttacks).hits),
      isCritical: false,
      isDefeated: false,
      kind: KitEventKind.DamageTaken,
      striker: combatant,
    };
    KUKI_KIT.onKitEvent?.(plungeHit, context, combatant);
    KUKI_KIT.onKitEvent?.(plungeHit, context, combatant);

    const strikes: KitStrike[] = [];
    for (let frame = 0; frame < 6; frame++) {
      stepKitEffects(FIXED_STEP_SECONDS, context);
      strikes.push(...context.strikes);
    }

    expect({
      flatDamage: strikes.map((strike) => strike.hit.additiveBaseDamageBonus?.(combatant)),
      strikes: strikes.map(({ hit, target }) => [hit.element, hit.talentMultiplier, target === enemy]),
    }).toStrictEqual({
      flatDamage: [expect.closeTo(0.097 * combatant.attributes.maxHealth, 9)],
      strikes: [[Element.Electro, 0, true]],
    });
  });

  test("a Constellation 6 Kuki's fall is refused once every minute", () => {
    expect.hasAssertions();

    const combatant = createKukiCombatant(0, 6);
    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(combatant, { kitEffectState });
    const firstRefusal = KUKI_KIT.refusesFall?.(combatant, kitEffectState);
    const repeatRefusal = KUKI_KIT.refusesFall?.(combatant, kitEffectState);
    stepKitSeconds(context, 60);

    expect([firstRefusal, repeatRefusal, KUKI_KIT.refusesFall?.(combatant, kitEffectState)]).toStrictEqual([
      true,
      false,
      true,
    ]);
  });

  test("a Constellation 6 Kuki's HP falling past 25% gives her 150 Elemental Mastery for 15 seconds, and a rise past it none", () => {
    expect.hasAssertions();

    const combatant = createKukiCombatant(0, 6);
    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(combatant, { kitEffectState });
    KUKI_KIT.onKitEvent?.(healthChange(0.5, -0.2), context, combatant);
    KUKI_KIT.onKitEvent?.(healthChange(0.3, -0.1), context, combatant);
    KUKI_KIT.onKitEvent?.(healthChange(0.2, -0.1), context, combatant);

    expect(kitEffectState.effects.filter((effect) => effect.kind === KitEffectKind.Buff)).toStrictEqual([
      {
        amount: 150,
        attribute: Attribute.ElementalMastery,
        characterId: KUKI_CHARACTER_ID,
        kind: KitEffectKind.Buff,
        secondsRemaining: 15,
      },
    ]);
  });
});
