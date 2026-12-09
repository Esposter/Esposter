import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitShieldAbsorbedEvent } from "#src/models/kit/KitShieldAbsorbedEvent";
import type { KitStrike } from "#src/models/kit/KitStrike";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import {
  CONSTELLATION_4_ENERGY_STATUS_ID,
  createThomaKitBehaviour,
  THOMA_CHARACTER_ID,
} from "#src/services/kit/characters/thomaKit";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const THOMA_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, THOMA_CHARACTER_ID);
const createThomaCombatant = (): Combatant => ({
  ascension: 0,
  attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: 10_000 }]),
  characterId: THOMA_CHARACTER_ID,
  constellationCount: 0,
  elementalResonances: [],
  kit: THOMA_KIT,
  level: 90,
  weaponType: WeaponType.Polearm,
});

// Starts a normal attack on the field: each summon that answers one is set off
const startNormalAttack = (context: KitContext): void => {
  for (const effect of context.kitEffectState.effects)
    if (effect.kind === KitEffectKind.Summon) effect.onNormalAttackStart?.(context);
};

// Casts the burst on the context, and returns it
const startBurst = (context: KitContext): KitContext => {
  THOMA_KIT.elementalBurst.onStart?.(context);
  return context;
};

// Sets off a Fiery Collapse over the shield standing, if any, strikes with it the given times, and reads the shield
const readShieldHealth = (
  standingShieldHealth: number | undefined,
  strikeCount: number,
  buffs: readonly KitEffect[] = [],
): number[] => {
  const context = createKitTestContext(createThomaCombatant());
  context.kitEffectState.effects.push(...buffs);
  if (standingShieldHealth !== undefined)
    context.kitEffectState.effects.push({
      characterId: THOMA_CHARACTER_ID,
      element: Element.Pyro,
      health: standingShieldHealth,
      kind: KitEffectKind.Shield,
      secondsRemaining: 8,
    });
  startBurst(context);
  startNormalAttack(context);
  const fieryCollapse = context.kitEffectState.effects.find(
    (effect) => effect.kind === KitEffectKind.Summon && effect.hits.length > 0,
  );
  const hit = fieryCollapse?.kind === KitEffectKind.Summon ? fieryCollapse.hits[0] : undefined;
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
  if (hit)
    for (let index = 0; index < strikeCount; index++)
      hit.onStrike?.(context, { body: context.body, combatant: context.activeCombatant, hit }, enemy);
  return context.kitEffectState.effects.flatMap((effect) =>
    effect.kind === KitEffectKind.Shield && effect.secondsRemaining > 0 ? [effect.health] : [],
  );
};

// The flat DMG a Fiery Collapse set off under the burst of Thoma at the ascension adds to its base DMG
const readFieryCollapseAdditiveBaseDamage = (ascension: number): number | undefined => {
  const combatant: Combatant = { ...createThomaCombatant(), ascension };
  const context = startBurst(createKitTestContext(combatant));
  startNormalAttack(context);
  const fieryCollapse = context.kitEffectState.effects.find(
    (effect) => effect.kind === KitEffectKind.Summon && effect.hits.length > 0,
  );
  return fieryCollapse?.kind === KitEffectKind.Summon
    ? fieryCollapse.hits[0]?.additiveBaseDamageBonus?.(combatant)
    : undefined;
};

// The shield absorb Thoma's shield takes from a strike on the character it struck
const absorbed = (struckCharacterId: number): KitShieldAbsorbedEvent => ({
  amount: 100,
  characterId: THOMA_CHARACTER_ID,
  health: 500,
  kind: KitEventKind.ShieldAbsorbed,
  struckCharacterId,
});

const readOoyoroiSeconds = (constellationCount: number): number | undefined => {
  const combatant = { ...createThomaCombatant(), constellationCount };
  const context = startBurst(createKitTestContext(combatant));
  return context.kitEffectState.effects.find((effect) => effect.kind === KitEffectKind.Summon)?.secondsRemaining;
};

const readEnergy = (constellationCount: number): number => {
  const combatant = { ...createThomaCombatant(), constellationCount };
  const context = startBurst(createKitTestContext(combatant));
  for (const effect of context.kitEffectState.effects)
    if (effect.kind === KitEffectKind.Status && effect.id === CONSTELLATION_4_ENERGY_STATUS_ID)
      THOMA_KIT.onKitEvent?.({ effect, kind: KitEventKind.EffectExpired }, context, combatant);
  return getPartyMember(context.party, THOMA_CHARACTER_ID).energy;
};

// The status effects Blazing Blessing sets for a Thoma at the constellation count, as its skill starts
const readBlazingBlessingStatuses = (constellationCount: number): KitEffect[] => {
  const kitEffectState: KitEffectState = { effects: [] };
  THOMA_KIT.elementalSkill.onStart?.(
    createKitTestContext({ ...createThomaCombatant(), constellationCount }, { kitEffectState }),
  );
  return kitEffectState.effects.filter(({ kind }) => kind === "status");
};

describe(createThomaKitBehaviour, () => {
  const ALLY_CHARACTER_ID = 10_000_021;

  test("blazing Blessing sets a shield of the table's share of Max HP and flat HP, and infuses Thoma with Pyro", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };

    THOMA_KIT.elementalSkill.onStart?.(createKitTestContext(createThomaCombatant(), { kitEffectState }));

    expect(kitEffectState.effects).toStrictEqual([
      {
        characterId: THOMA_CHARACTER_ID,
        element: Element.Pyro,
        health: 0.072 * 10_000 + 693.33484,
        kind: KitEffectKind.Shield,
        secondsRemaining: 8,
      },
      { characterId: THOMA_CHARACTER_ID, element: Element.Pyro, kind: KitEffectKind.Infusion, secondsRemaining: 0.5 },
    ]);
  });

  test("the burst sets off a Fiery Collapse from a normal attack started on the field, once a second, for its seconds", () => {
    expect.hasAssertions();

    const context = startBurst(createKitTestContext(createThomaCombatant()));
    startNormalAttack(context);
    startNormalAttack(context);

    expect(
      context.kitEffectState.effects.map((effect) =>
        effect.kind === KitEffectKind.Summon
          ? [
              effect.secondsRemaining,
              effect.hits.map(({ element, gauge, hitmarkSeconds, talentMultiplier }) => [
                element,
                gauge,
                hitmarkSeconds,
                talentMultiplier,
              ]),
            ]
          : [effect.kind, effect.secondsRemaining],
      ),
    ).toStrictEqual([
      [15, []],
      ["status", 1],
      [11 / 60 + 0.1, [[Element.Pyro, 1, 11 / 60, 0.58]]],
    ]);
  });

  test("a Fiery Collapse's first strike adds its shield to Thoma's standing one, up to the most his shield may hold", () => {
    expect.hasAssertions();

    const fieryCollapseShieldHealth = 0.01144 * 10_000 + 110.03398;
    const maxShieldHealth = 0.196 * 10_000 + 1887.4199;

    expect(readShieldHealth(undefined, 2)).toStrictEqual([fieryCollapseShieldHealth]);
    expect(readShieldHealth(1000, 1)).toStrictEqual([1000 + fieryCollapseShieldHealth]);
    expect(readShieldHealth(maxShieldHealth - 1, 1)).toStrictEqual([maxShieldHealth]);
  });

  test("a Fiery Collapse's shield is built from Thoma's Max HP with the buffs on it", () => {
    expect.hasAssertions();

    const healthPercentBuff: KitEffect = {
      amount: 0.5,
      attribute: Attribute.HealthPercent,
      characterId: THOMA_CHARACTER_ID,
      kind: KitEffectKind.Buff,
      secondsRemaining: 8,
    };

    expect(readShieldHealth(undefined, 2, [healthPercentBuff])).toStrictEqual([0.01144 * 15_000 + 110.03398]);
  });

  test("constellation 2 holds Crimson Ooyoroi for three seconds longer, and Constellation 1 holds it for the table's seconds", () => {
    expect.hasAssertions();

    expect([readOoyoroiSeconds(1), readOoyoroiSeconds(2)]).toStrictEqual([15, 18]);
  });

  test("constellation 4 restores 15 energy to Thoma as the burst's delay runs out, and Constellation 3 restores none", () => {
    expect.hasAssertions();

    expect([readEnergy(3), readEnergy(4)]).toStrictEqual([0, 15]);
  });

  test("constellation 6 adds a six-second status as Blazing Blessing sets its shield, and Constellation 5 adds none", () => {
    expect.hasAssertions();

    expect([readBlazingBlessingStatuses(5), readBlazingBlessingStatuses(6)]).toStrictEqual([
      [],
      [{ characterId: THOMA_CHARACTER_ID, id: "thoma-c6-damage", kind: KitEffectKind.Status, secondsRemaining: 6 }],
    ]);
  });

  test("constellation 6 raises the normal, charged and plunging attacks of Thoma and of each other member by 15% while it stands", () => {
    expect.hasAssertions();

    const thoma: Combatant = { ...createThomaCombatant(), constellationCount: 6 };
    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(thoma, { kitEffectState });
    THOMA_KIT.elementalSkill.onStart?.(context);
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const hit = takeOne(takeOne(THOMA_KIT.normalAttacks).hits);
    const otherMember: Combatant = { ...thoma, characterId: 10_000_002 };
    const createStrike = (striker: Combatant, attackTag: AttackTag): KitStrike => ({
      attackTag,
      body: context.body,
      combatant: striker,
      hit,
    });
    // The DMG Bonus Thoma's own strikes and another member's strikes get from his constellation
    const getBonuses = (attackTag: AttackTag): number[] => [
      THOMA_KIT.getStrikeDamageBonus?.(createStrike(thoma, attackTag), enemy, context.party, kitEffectState.effects) ??
        0,
      THOMA_KIT.getPartyStrikeBonus?.(
        thoma,
        createStrike(otherMember, attackTag),
        enemy,
        context.party,
        kitEffectState.effects,
        context.characterIdCombatantMap,
      )?.damageBonus ?? 0,
    ];

    expect(
      [
        AttackTag.NormalAttack,
        AttackTag.ChargedAttack,
        AttackTag.PlungingAttack,
        AttackTag.ElementalSkill,
        AttackTag.ElementalBurst,
      ].map((attackTag) => getBonuses(attackTag)),
    ).toStrictEqual([
      [0.15, 0.15],
      [0.15, 0.15],
      [0.15, 0.15],
      [0, 0],
      [0, 0],
    ]);
  });

  test("constellation 1 cuts Blazing Blessing's and Crimson Ooyoroi's cooldowns by 3 seconds when a protected ally is attacked, once every 20 seconds", () => {
    expect.hasAssertions();

    const combatant = { ...createThomaCombatant(), constellationCount: 1 };
    const context = createKitTestContext(combatant);
    const member = getPartyMember(context.party, THOMA_CHARACTER_ID);
    member.skillCooldownSeconds = 10;
    member.burstCooldownSeconds = 10;

    THOMA_KIT.onKitEvent?.(absorbed(THOMA_CHARACTER_ID), context, combatant);

    expect([member.skillCooldownSeconds, member.burstCooldownSeconds]).toStrictEqual([10, 10]);

    THOMA_KIT.onKitEvent?.(absorbed(ALLY_CHARACTER_ID), context, combatant);
    THOMA_KIT.onKitEvent?.(absorbed(ALLY_CHARACTER_ID), context, combatant);

    expect([member.skillCooldownSeconds, member.burstCooldownSeconds]).toStrictEqual([7, 7]);
  });
});

describe("flaming Assault", () => {
  test("a passive takes effect at its ascension phase", () => {
    expect.hasAssertions();

    expect(readFieryCollapseAdditiveBaseDamage(4)).toBeCloseTo(0.022 * createThomaCombatant().attributes.maxHealth);
  });

  test("a passive does not take effect below its ascension phase", () => {
    expect.hasAssertions();

    expect(readFieryCollapseAdditiveBaseDamage(3)).toBe(0);
  });
});
