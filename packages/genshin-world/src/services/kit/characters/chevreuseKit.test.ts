import type { Combatant } from "#src/models/kit/Combatant";
import type { KitBuff } from "#src/models/kit/KitBuff";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitStrike } from "#src/models/kit/KitStrike";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { ReactionType } from "#src/models/combat/ReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { FIXED_STEP_SECONDS } from "#src/services/constants";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { CHEVREUSE_CHARACTER_ID, createChevreuseKitBehaviour } from "#src/services/kit/characters/chevreuseKit";
import { KUKI_CHARACTER_ID } from "#src/services/kit/characters/kukiKit";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { stepKitEffects } from "#src/services/kit/effects/stepKitEffects";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { readCharacterKitRecord } from "#src/services/kit/readCharacterKitRecord.test";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { createParty } from "#src/services/party/createParty";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const CHEVREUSE_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, CHEVREUSE_CHARACTER_ID);
const KUKI_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, KUKI_CHARACTER_ID);
const { record: chevreuseRecord } = await readCharacterKitRecord(CHEVREUSE_CHARACTER_ID);
const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const createChevreuseCombatant = (): Combatant =>
  createKitCombatant(CHEVREUSE_CHARACTER_ID, CHEVREUSE_KIT, {
    attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: 10_000 }]),
    level: 90,
  });

// The Attack buff a Pyro or Electro member of the party holds, from when the Overcharged Ball is fired
const getAttackBuff = (kitEffectState: KitEffectState): number =>
  kitEffectState.effects.find(
    (effect): effect is KitBuff => effect.kind === KitEffectKind.Buff && effect.attribute === Attribute.AttackPercent,
  )?.amount ?? 0;

// Chevreuse, a Pyro character with 10,000 Max HP, fires the Overcharged Ball from a hold with the Overloaded reaction
// Set
const fireOverchargedBall = (ascension: number): KitEffectState => {
  const kitEffectState: KitEffectState = { effects: [] };
  const pyroCombatant = { ...createChevreuseCombatant(), ascension, element: Element.Pyro };
  const context = createKitTestContext(pyroCombatant, { kitEffectState });
  CHEVREUSE_KIT.onKitEvent?.(
    {
      enemy: createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""),
      kind: KitEventKind.ReactionTriggered,
      reactions: [{ reactionType: ReactionType.Overloaded }],
      striker: pyroCombatant,
    },
    context,
    pyroCombatant,
  );
  takeOne(CHEVREUSE_KIT.elementalSkillHolds ?? []).variant?.action.onStart?.(context);
  return kitEffectState;
};

describe(createChevreuseKitBehaviour, () => {
  const combatant = createChevreuseCombatant();
  const holdLevel = takeOne(CHEVREUSE_KIT.elementalSkillHolds ?? []);

  test("reads the burst's cooldown and energy cost, and each strike's multiplier, from her proud skill groups", () => {
    expect.hasAssertions();

    expect(CHEVREUSE_KIT.burstCooldownSeconds).toBe(15);
    expect(CHEVREUSE_KIT.burstEnergyCost).toBe(60);
    expect(
      CHEVREUSE_KIT.normalAttacks.map(({ hits }) => hits.map(({ talentMultiplier }) => talentMultiplier)),
    ).toStrictEqual(
      [[0.5313], [0.4931], [0.2764, 0.3245], [0.7726]].map((row) => row.map((value) => expect.closeTo(value, 3))),
    );
  });

  test("an Overloaded reaction sets the Overcharged Ball going, and the hold that spends it casts the ball", () => {
    expect.hasAssertions();

    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(combatant, { kitEffectState });
    const checkIsOvercharged = (): boolean => holdLevel.variant?.checkIsActive(context) ?? false;
    const triggerReaction = (reactionType: ReactionType): void =>
      CHEVREUSE_KIT.onKitEvent?.(
        { enemy, kind: KitEventKind.ReactionTriggered, reactions: [{ reactionType }], striker: combatant },
        context,
        combatant,
      );

    triggerReaction(ReactionType.Melt);
    const meltOnly = checkIsOvercharged();
    triggerReaction(ReactionType.Overloaded);
    const afterOverload = checkIsOvercharged();
    holdLevel.variant?.action.onStart?.(context);

    expect({ afterOverload, afterSpend: checkIsOvercharged(), meltOnly }).toStrictEqual({
      afterOverload: true,
      afterSpend: false,
      meltOnly: false,
    });
  });

  test("the burst's eight shells land after its animation ends, at their gcsim hitmarks", () => {
    expect.hasAssertions();

    const shellHitmarks = CHEVREUSE_KIT.elementalBurst.hits.slice(1).map(({ hitmarkSeconds }) => hitmarkSeconds);

    expect(shellHitmarks.map((seconds) => Math.round(seconds * 60))).toStrictEqual(
      chevreuseRecord.burst.hits.slice(1).map(({ hitmarkFrames }) => hitmarkFrames),
    );
    expect(Math.max(...shellHitmarks)).toBeGreaterThan(CHEVREUSE_KIT.elementalBurst.seconds);
  });

  test("the Ascension 4 passive, Vertical Force Coordination, takes effect at its ascension phase", () => {
    expect.hasAssertions();

    // 1% for every 1,000 of 10,000 Max HP
    expect(getAttackBuff(fireOverchargedBall(4))).toBeCloseTo(0.1, 5);
  });

  test("the Ascension 4 passive, Vertical Force Coordination, does not take effect below its ascension phase", () => {
    expect.hasAssertions();

    expect(getAttackBuff(fireOverchargedBall(3))).toBe(0);
  });
});

describe("constellation 2", () => {
  test("a hold's hit on an enemy sets off two Pyro explosions 1.5 metres either side of the facing, once every 10 seconds", () => {
    expect.hasAssertions();

    const combatant = { ...createChevreuseCombatant(), constellationCount: 2 };
    const context = createKitTestContext(combatant);
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const hold = takeOne(CHEVREUSE_KIT.elementalSkillHolds ?? []);
    const strike: KitStrike = { body: context.body, combatant, hit: takeOne(hold.action.hits) };
    takeOne(hold.action.hits).onStrike?.(context, strike, enemy);
    takeOne(hold.action.hits).onStrike?.(context, strike, enemy);

    const strikes: KitStrike[] = [];
    for (let frame = 0; frame < 40; frame++) {
      stepKitEffects(FIXED_STEP_SECONDS, context);
      strikes.push(...context.strikes);
    }

    expect(
      strikes.map((landed) => [
        landed.hit.element,
        landed.hit.talentMultiplier,
        landed.target === enemy,
        landed.hitbox?.offset.x,
      ]),
    ).toStrictEqual([
      [Element.Pyro, 1.2, true, -1.5],
      [Element.Pyro, 1.2, true, 1.5],
    ]);
  });
});

describe("constellation 1", () => {
  test("the active Electro character gains 6 Energy from its Overloaded on a Pyro and Electro team, once every 10 seconds", () => {
    expect.hasAssertions();

    const chevreuse = { ...createChevreuseCombatant(), ascension: 1, constellationCount: 1, element: Element.Pyro };
    const kuki = createKitCombatant(KUKI_CHARACTER_ID, KUKI_KIT, { element: Element.Electro });
    const party = createParty([CHEVREUSE_CHARACTER_ID, KUKI_CHARACTER_ID]);
    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(chevreuse, {
      activeCombatant: kuki,
      characterIdCombatantMap: new Map([
        [chevreuse.characterId, chevreuse],
        [kuki.characterId, kuki],
      ]),
      kitEffectState,
      party,
    });
    const overloadByKuki = (): void =>
      CHEVREUSE_KIT.onKitEvent?.(
        {
          enemy: createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""),
          kind: KitEventKind.ReactionTriggered,
          reactions: [{ reactionType: ReactionType.Overloaded }],
          striker: kuki,
        },
        context,
        chevreuse,
      );
    const readKukiEnergy = (): number => getPartyMember(party, KUKI_CHARACTER_ID).energy;

    overloadByKuki();
    const afterFirst = readKukiEnergy();
    overloadByKuki();
    const withinIcd = readKukiEnergy();
    stepKitSeconds(context, 10);
    overloadByKuki();
    const afterIcd = readKukiEnergy();

    expect([afterFirst, withinIcd, afterIcd]).toStrictEqual([6, 6, 12]);
  });

  test("her own Overloaded, as the active character, gives Chevreuse 6 Energy on a Pyro and Electro team", () => {
    expect.hasAssertions();

    const chevreuse = { ...createChevreuseCombatant(), ascension: 1, constellationCount: 1, element: Element.Pyro };
    const kuki = createKitCombatant(KUKI_CHARACTER_ID, KUKI_KIT, { element: Element.Electro });
    const party = createParty([CHEVREUSE_CHARACTER_ID, KUKI_CHARACTER_ID]);
    const context = createKitTestContext(chevreuse, {
      activeCombatant: chevreuse,
      characterIdCombatantMap: new Map([
        [chevreuse.characterId, chevreuse],
        [kuki.characterId, kuki],
      ]),
      kitEffectState: { effects: [] },
      party,
    });
    CHEVREUSE_KIT.onKitEvent?.(
      {
        enemy: createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""),
        kind: KitEventKind.ReactionTriggered,
        reactions: [{ reactionType: ReactionType.Overloaded }],
        striker: chevreuse,
      },
      context,
      chevreuse,
    );

    expect(getPartyMember(party, CHEVREUSE_CHARACTER_ID).energy).toBe(6);
  });
});
