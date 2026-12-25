import type { Enemy } from "#src/models/enemy/Enemy";
import type { ActiveKitControls } from "#src/models/kit/ActiveKitControls";
import type { Combatant } from "#src/models/kit/Combatant";
import type { Kit } from "#src/models/kit/Kit";
import type { KitAction } from "#src/models/kit/KitAction";
import type { KitBody } from "#src/models/kit/KitBody";
import type { KitBuff } from "#src/models/kit/KitBuff";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitStatus } from "#src/models/kit/KitStatus";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { AuraType } from "#src/models/combat/AuraType";
import { TransformativeReactionType } from "#src/models/combat/TransformativeReactionType";
import { WorldEffectKind } from "#src/models/effects/WorldEffectKind";
import { EnemyState } from "#src/models/enemy/EnemyState";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { TALENT_START_LEVELS, TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { FLASH_SECONDS } from "#src/services/effects/constants";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { setEnemyState } from "#src/services/enemy/setEnemyState";
import { readOreHit } from "#src/services/gathering/readOreHit";
import { readReactionOreHit } from "#src/services/gathering/readReactionOreHit";
import { BEIDOU_CHARACTER_ID } from "#src/services/kit/characters/beidouKit";
import { FISCHL_CHARACTER_ID } from "#src/services/kit/characters/fischlKit";
import { IDLE_KIT_INPUT } from "#src/services/kit/constants.test";
import { createKitBody } from "#src/services/kit/createKitBody";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitState } from "#src/services/kit/createKitState";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { createKitSummon } from "#src/services/kit/effects/createKitSummon";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { readCharacterKits } from "#src/services/kit/readCharacterKits";
import { stepActiveKit } from "#src/services/kit/stepActiveKit";
import { createParty } from "#src/services/party/createParty";
import { damagePartyMember } from "#src/services/party/damagePartyMember";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { reviveParty } from "#src/services/party/reviveParty";
import { readPuzzleHit } from "#src/services/puzzle/readPuzzleHit";
import { noop, takeOne } from "@esposter/shared";
import {
  createCharacterController,
  createGroundQuery,
  createLandmarkCollider,
  createStamina,
  LocomotionState,
  STAMINA_MAX,
} from "genshin-engine";
import { Vector3 } from "three";
import { describe, expect, test, vi } from "vitest";

const characterIdKitMap = await readCharacterKits(
  GAME_DATA_LOCAL_BASE_URL,
  new Map([[TRAVELER_CHARACTER_ID, TALENT_START_LEVELS]]),
);
const BEIDOU_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, BEIDOU_CHARACTER_ID);
const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
// The combat state the kit on the field steps in, its party the characters given with the first on the field
const createContext = (combatants: Combatant[], kitEffectState: KitEffectState = { effects: [] }): KitContext => ({
  ...createKitTestContext(takeOne(combatants), {
    characterIdCombatantMap: new Map(combatants.map((combatant) => [combatant.characterId, combatant])),
    kitEffectState,
    party: createParty(combatants.map(({ characterId }) => characterId)),
  }),
});

// The combat state the kit on the field steps in with an enemy standing in its strikes' reach
const createStrikeContext = (combatants: Combatant[], kitEffectState?: KitEffectState): KitContext => ({
  ...createContext(combatants, kitEffectState),
  enemyMap: new Map([["", { ...createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""), position: { x: 0, z: -1 } }]]),
  enemyTables,
});

// The controls of a body standing at the origin on flat ground, its camera aiming along no yaw
const createControls = (stamina = createStamina(STAMINA_MAX)): ActiveKitControls => ({
  aimYaw: 0,
  characterController: createCharacterController({
    ground: createGroundQuery(
      () => 0,
      () => -1,
    ),
    landmarkCollider: createLandmarkCollider(),
    position: new Vector3(),
    stamina,
  }),
  isAimHeld: false,
  landedHits: [],
  strikeOre: noop,
  strikePuzzle: noop,
  triggerHealthChange: noop,
  triggerReaction: noop,
});

describe(stepActiveKit, () => {
  const TRAVELER_KIT = takeOne([...characterIdKitMap.values()]);

  test("plays no action while the character on the field has no combatant", () => {
    expect.hasAssertions();

    const kitState = createKitState();
    stepActiveKit(
      kitState,
      { ...IDLE_KIT_INPUT, isAttackPressed: true },
      0.1,
      {
        ...createContext([createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT)]),
        characterIdCombatantMap: new Map(),
      },
      createControls(),
    );

    expect(kitState).toStrictEqual(createKitState());
  });

  test("gives the context the stamina pool the character controller holds", () => {
    expect.hasAssertions();

    const context = createContext([createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT)]);
    const controls = createControls();
    stepActiveKit(createKitState(), IDLE_KIT_INPUT, 0.1, context, controls);

    expect(context.stamina).toBe(controls.characterController.stamina);
  });

  test("keeps a restore the kit makes to the party's stamina into the next step", () => {
    expect.hasAssertions();

    const stamina = createStamina(STAMINA_MAX);
    stamina.value = 50;
    const context = createContext([createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT)]);
    const controls = createControls(stamina);
    stepActiveKit(createKitState(), IDLE_KIT_INPUT, 0.1, context, controls);
    context.stamina.restore(15);
    stepActiveKit(createKitState(), IDLE_KIT_INPUT, 0.1, context, controls);

    expect([context.stamina.value, stamina.value]).toStrictEqual([65, 65]);
  });

  test("gives the context the locomotion state the input steps in", () => {
    expect.hasAssertions();

    const context = createContext([createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT)]);
    stepActiveKit(
      createKitState(),
      { ...IDLE_KIT_INPUT, locomotionState: LocomotionState.Dash },
      0.1,
      context,
      createControls(),
    );

    expect(context.locomotionState).toBe(LocomotionState.Dash);
  });

  test("sends the team's kits a swap, an effect that runs out and a normal attack that starts and lands", () => {
    expect.hasAssertions();

    const onKitEvent = vi.fn<NonNullable<Kit["onKitEvent"]>>();
    const offFieldCombatant = createKitCombatant(FISCHL_CHARACTER_ID, { ...TRAVELER_KIT, onKitEvent });
    const status: KitStatus = {
      characterId: FISCHL_CHARACTER_ID,
      id: "",
      kind: KitEffectKind.Status,
      secondsRemaining: 0,
    };
    const context = createContext([createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT), offFieldCombatant], {
      effects: [status],
      fieldCharacterId: FISCHL_CHARACTER_ID,
    });
    const kitState = createKitState();
    const controls = createControls();
    stepActiveKit(kitState, { ...IDLE_KIT_INPUT, isAttackPressed: true }, 0.1, context, controls);
    stepActiveKit(kitState, IDLE_KIT_INPUT, 1, context, controls);

    expect(onKitEvent.mock.calls.map(([event]) => event)).toStrictEqual([
      {
        characterId: TRAVELER_CHARACTER_ID,
        kind: KitEventKind.CharacterSwapped,
        previousCharacterId: FISCHL_CHARACTER_ID,
      },
      { effect: status, kind: KitEventKind.EffectExpired },
      { action: takeOne(TRAVELER_KIT.normalAttacks), isFirstStrike: true, kind: KitEventKind.NormalAttackStarted },
      { action: takeOne(TRAVELER_KIT.normalAttacks), kind: KitEventKind.NormalAttackLanded },
    ]);
  });

  test("sends the team's kits a swap with no character before it when the battle opens on one", () => {
    expect.hasAssertions();

    const onKitEvent = vi.fn<NonNullable<Kit["onKitEvent"]>>();
    const context = createContext([createKitCombatant(TRAVELER_CHARACTER_ID, { ...TRAVELER_KIT, onKitEvent })]);
    stepActiveKit(createKitState(), IDLE_KIT_INPUT, 0.1, context, createControls());

    expect(onKitEvent.mock.calls.map(([event]) => event)).toStrictEqual([
      { characterId: TRAVELER_CHARACTER_ID, kind: KitEventKind.CharacterSwapped, previousCharacterId: undefined },
    ]);
  });

  test("sends the team's kits a burst as it starts, with the member that used it and its energy cost", () => {
    expect.hasAssertions();

    const onKitEvent = vi.fn<NonNullable<Kit["onKitEvent"]>>();
    const context = createContext([createKitCombatant(TRAVELER_CHARACTER_ID, { ...TRAVELER_KIT, onKitEvent })]);
    getPartyMember(context.party, TRAVELER_CHARACTER_ID).energy = TRAVELER_KIT.burstEnergyCost;
    const controls = createControls();
    stepActiveKit(createKitState(), { ...IDLE_KIT_INPUT, isBurstPressed: true }, 0.1, context, controls);

    expect(onKitEvent.mock.calls.map(([event]) => event)).toStrictEqual([
      { characterId: TRAVELER_CHARACTER_ID, kind: KitEventKind.CharacterSwapped, previousCharacterId: undefined },
      { characterId: TRAVELER_CHARACTER_ID, energyCost: TRAVELER_KIT.burstEnergyCost, kind: KitEventKind.BurstUsed },
    ]);
  });

  test("sends the team's kits a skill as it starts, with the member that used it", () => {
    expect.hasAssertions();

    const onKitEvent = vi.fn<NonNullable<Kit["onKitEvent"]>>();
    const context = createContext([createKitCombatant(TRAVELER_CHARACTER_ID, { ...TRAVELER_KIT, onKitEvent })]);
    stepActiveKit(createKitState(), { ...IDLE_KIT_INPUT, isSkillPressed: true }, 0.1, context, createControls());

    expect(onKitEvent.mock.calls.map(([event]) => event)).toStrictEqual([
      { characterId: TRAVELER_CHARACTER_ID, kind: KitEventKind.CharacterSwapped, previousCharacterId: undefined },
      { characterId: TRAVELER_CHARACTER_ID, kind: KitEventKind.SkillUsed },
    ]);
  });

  test("sends the team's kits a skill as it starts, for a press that ends the state the skill holds", () => {
    expect.hasAssertions();

    const onKitEvent = vi.fn<NonNullable<Kit["onKitEvent"]>>();
    const kit: Kit = {
      ...TRAVELER_KIT,
      elementalSkill: { ...TRAVELER_KIT.elementalSkill, checkIsStateEndingPress: () => true },
      onKitEvent,
    };
    const context = createContext([createKitCombatant(TRAVELER_CHARACTER_ID, kit)]);
    stepActiveKit(createKitState(), { ...IDLE_KIT_INPUT, isSkillPressed: true }, 0.1, context, createControls());

    expect(onKitEvent.mock.calls.map(([event]) => event)).toStrictEqual([
      { characterId: TRAVELER_CHARACTER_ID, kind: KitEventKind.CharacterSwapped, previousCharacterId: undefined },
      { characterId: TRAVELER_CHARACTER_ID, kind: KitEventKind.SkillUsed },
    ]);
  });

  test("sends the team's kits a charged attack that lands, with the action it landed", () => {
    expect.hasAssertions();

    const onKitEvent = vi.fn<NonNullable<Kit["onKitEvent"]>>();
    const context = createContext([createKitCombatant(TRAVELER_CHARACTER_ID, { ...TRAVELER_KIT, onKitEvent })]);
    const kitState = createKitState();
    const controls = createControls();
    // A single press starts a normal attack, and the attack held past the press starts a charged one as that attack
    // Ends
    stepActiveKit(kitState, { ...IDLE_KIT_INPUT, isAttackHeld: true, isAttackPressed: true }, 0.1, context, controls);
    stepActiveKit(kitState, { ...IDLE_KIT_INPUT, isAttackHeld: true }, 2, context, controls);
    stepActiveKit(kitState, IDLE_KIT_INPUT, 1, context, controls);

    expect(
      onKitEvent.mock.calls.map(([event]) => event).filter(({ kind }) => kind === KitEventKind.ChargedAttackLanded),
    ).toStrictEqual([{ action: TRAVELER_KIT.chargedAttack, kind: KitEventKind.ChargedAttackLanded }]);
  });

  test("hands a burst's start a copy of the body, so a field it casts keeps the place it began from", () => {
    expect.hasAssertions();

    const startBodies: KitBody[] = [];
    const kit: Kit = {
      ...TRAVELER_KIT,
      elementalBurst: {
        ...TRAVELER_KIT.elementalBurst,
        onStart: ({ body }) => {
          startBodies.push(body);
        },
      },
    };
    const context = createContext([createKitCombatant(TRAVELER_CHARACTER_ID, kit)]);
    getPartyMember(context.party, TRAVELER_CHARACTER_ID).energy = kit.burstEnergyCost;
    const controls = createControls();
    stepActiveKit(createKitState(), { ...IDLE_KIT_INPUT, isBurstPressed: true }, 0.1, context, controls);
    const { position } = controls.characterController;
    const castX = position.x;
    position.x += 10;

    expect(startBodies.map((body) => body.position.x)).toStrictEqual([castX]);
  });

  test("sends the team's kits each change to a member's HP since the last step, once", () => {
    expect.hasAssertions();

    const onKitEvent = vi.fn<NonNullable<Kit["onKitEvent"]>>();
    const context = createContext([createKitCombatant(TRAVELER_CHARACTER_ID, { ...TRAVELER_KIT, onKitEvent })]);
    damagePartyMember(context.party, TRAVELER_CHARACTER_ID, 0.25);
    const kitState = createKitState();
    const controls = createControls();
    stepActiveKit(kitState, IDLE_KIT_INPUT, 0.1, context, controls);
    stepActiveKit(kitState, IDLE_KIT_INPUT, 0.1, context, controls);

    expect(onKitEvent.mock.calls.map(([event]) => event)).toStrictEqual([
      { characterId: TRAVELER_CHARACTER_ID, kind: KitEventKind.CharacterSwapped, previousCharacterId: undefined },
      {
        bondOfLifeShare: 0,
        characterId: TRAVELER_CHARACTER_ID,
        healthShare: -0.25,
        healthShareBefore: 1,
        isFallRefused: false,
        kind: KitEventKind.HealthChanged,
        overflowHealthShare: 0,
      },
    ]);
  });

  test("ends a summon on its character's fall even when the member is revived before the step", () => {
    expect.hasAssertions();

    const combatant = createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT);
    const summon = createKitSummon(createContext([combatant]).body, combatant, [], {
      isEndedOnFall: true,
      secondsRemaining: 5,
    });
    const context = createContext([combatant], { effects: [summon] });
    damagePartyMember(context.party, TRAVELER_CHARACTER_ID, 1);
    reviveParty(context.party);
    stepActiveKit(createKitState(), IDLE_KIT_INPUT, 0.1, context, createControls());

    expect(summon.secondsRemaining).toBe(0);
  });

  test("sends the team's kits a fall a kit refused just after the change that left its member standing", () => {
    expect.hasAssertions();

    const onKitEvent = vi.fn<NonNullable<Kit["onKitEvent"]>>();
    const context = createContext([createKitCombatant(TRAVELER_CHARACTER_ID, { ...TRAVELER_KIT, onKitEvent })], {
      effects: [],
      fieldCharacterId: TRAVELER_CHARACTER_ID,
    });
    damagePartyMember(context.party, TRAVELER_CHARACTER_ID, 1, {
      fallRefusal: { checkIsFallRefused: () => true, healthShare: 0.1 },
    });
    stepActiveKit(createKitState(), IDLE_KIT_INPUT, 0.1, context, createControls());

    expect(onKitEvent.mock.calls.map(([event]) => event)).toStrictEqual([
      {
        bondOfLifeShare: 0,
        characterId: TRAVELER_CHARACTER_ID,
        healthShare: -0.9,
        healthShareBefore: 1,
        isFallRefused: true,
        kind: KitEventKind.HealthChanged,
        overflowHealthShare: 0,
      },
      { characterId: TRAVELER_CHARACTER_ID, kind: KitEventKind.FallRefused },
    ]);
  });

  test("plays a stance's actions in place of the kit's while the stance holds", () => {
    expect.hasAssertions();

    const stanceAttack: KitAction = { ...takeOne(TRAVELER_KIT.normalAttacks) };
    const combatant = createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT);
    const context = createContext([combatant], {
      effects: [
        {
          characterId: TRAVELER_CHARACTER_ID,
          combatant: { ...combatant, kit: { ...TRAVELER_KIT, normalAttacks: [stanceAttack] } },
          elapsedSeconds: 0,
          kind: KitEffectKind.Stance,
          secondsRemaining: 1,
        },
      ],
    });
    const kitState = createKitState();
    const controls = createControls();
    stepActiveKit(kitState, { ...IDLE_KIT_INPUT, isAttackPressed: true }, 0.1, context, controls);

    expect(kitState.action).toBe(stanceAttack);
  });

  test("a swap ends each effect of the character leaving the field that ends on one", () => {
    expect.hasAssertions();

    const offFieldCombatant = createKitCombatant(FISCHL_CHARACTER_ID, TRAVELER_KIT);
    const keptBuff: KitBuff = {
      amount: 0,
      attribute: Attribute.Attack,
      characterId: FISCHL_CHARACTER_ID,
      kind: KitEffectKind.Buff,
      secondsRemaining: 1,
    };
    const context = createContext([createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT), offFieldCombatant], {
      effects: [
        {
          characterId: FISCHL_CHARACTER_ID,
          combatant: offFieldCombatant,
          elapsedSeconds: 0,
          isEndedOnSwap: true,
          kind: KitEffectKind.Stance,
          secondsRemaining: 1,
        },
        { ...keptBuff, isEndedOnSwap: true },
        {
          characterId: FISCHL_CHARACTER_ID,
          element: Element.Pyro,
          isEndedOnSwap: true,
          kind: KitEffectKind.Infusion,
          secondsRemaining: 1,
        },
        {
          body: createKitBody({ x: 0, z: 0 }),
          combatant: offFieldCombatant,
          elapsedSeconds: 0,
          hits: [takeOne(takeOne(TRAVELER_KIT.normalAttacks).hits)],
          isEndedOnSwap: true,
          kind: KitEffectKind.Summon,
          nextHitIndex: 0,
          secondsRemaining: 1,
        },
        keptBuff,
      ],
      fieldCharacterId: FISCHL_CHARACTER_ID,
    });
    stepActiveKit(createKitState(), IDLE_KIT_INPUT, 0.1, context, createControls());

    expect(context.kitEffectState.effects).toStrictEqual([keptBuff]);
  });

  test("the Targe ends with Beidou's fall", () => {
    expect.hasAssertions();

    const context = createContext([createKitCombatant(BEIDOU_CHARACTER_ID, BEIDOU_KIT)]);
    BEIDOU_KIT.elementalBurst.onStart?.(context);

    expect(context.kitEffectState.effects.map(({ kind }) => kind)).toStrictEqual(["summon"]);

    damagePartyMember(context.party, BEIDOU_CHARACTER_ID, 1);
    const kitState = createKitState();
    const controls = createControls();
    stepActiveKit(kitState, IDLE_KIT_INPUT, 0.1, context, controls);
    stepActiveKit(kitState, IDLE_KIT_INPUT, 0.1, context, controls);

    expect(context.kitEffectState.effects).toStrictEqual([]);
  });

  // A strike whose one hit lands at twice the seconds it plays for
  const lateHit = takeOne(takeOne(TRAVELER_KIT.normalAttacks).hits);
  const lateAttack: KitAction = { ...takeOne(TRAVELER_KIT.normalAttacks), seconds: lateHit.hitmarkSeconds / 2 };

  test("a hit whose hitmark falls past its action's end lands at it, as its kind of attack and infused as it lands", () => {
    expect.hasAssertions();

    const onKitEvent = vi.fn<NonNullable<Kit["onKitEvent"]>>();
    const kit: Kit = { ...TRAVELER_KIT, normalAttacks: [lateAttack], onKitEvent };
    const context = createStrikeContext([createKitCombatant(TRAVELER_CHARACTER_ID, kit)], {
      effects: [
        {
          characterId: TRAVELER_CHARACTER_ID,
          element: Element.Cryo,
          kind: KitEffectKind.Infusion,
          secondsRemaining: 1,
        },
      ],
    });
    // A landing's action or its kind of attack and element, the one its event carries
    const readLandings = () =>
      onKitEvent.mock.calls.flatMap(
        ([event]): {
          action?: KitAction;
          attackTag?: AttackTag | undefined;
          element?: Element | undefined;
          kind: KitEventKind;
        }[] => {
          if (event.kind === KitEventKind.NormalAttackLanded) return [{ action: event.action, kind: event.kind }];
          if (event.kind === KitEventKind.DamageTaken)
            return [{ attackTag: event.attackTag, element: event.hit.element, kind: event.kind }];
          return [];
        },
      );
    const kitState = createKitState();
    const controls = createControls();
    stepActiveKit(kitState, { ...IDLE_KIT_INPUT, isAttackPressed: true }, lateAttack.seconds, context, controls);
    stepActiveKit(kitState, IDLE_KIT_INPUT, lateAttack.seconds, context, controls);

    expect(kitState.action).toBeUndefined();
    expect(readLandings()).toStrictEqual([]);

    stepActiveKit(kitState, IDLE_KIT_INPUT, lateAttack.seconds, context, controls);

    expect(readLandings()).toStrictEqual([
      { action: lateAttack, kind: KitEventKind.NormalAttackLanded },
      { attackTag: AttackTag.NormalAttack, element: Element.Cryo, kind: KitEventKind.DamageTaken },
    ]);
  });

  test("a hit whose hitmark falls past its action's end lands after a swap, priced by the character that played it", () => {
    expect.hasAssertions();

    const onKitEvent = vi.fn<NonNullable<Kit["onKitEvent"]>>();
    const lateCombatant = createKitCombatant(TRAVELER_CHARACTER_ID, {
      ...TRAVELER_KIT,
      normalAttacks: [lateAttack],
      onKitEvent,
    });
    const context = createStrikeContext([lateCombatant, createKitCombatant(FISCHL_CHARACTER_ID, TRAVELER_KIT)]);
    const kitState = createKitState();
    const controls = createControls();
    stepActiveKit(kitState, { ...IDLE_KIT_INPUT, isAttackPressed: true }, lateAttack.seconds, context, controls);
    stepActiveKit(kitState, IDLE_KIT_INPUT, lateAttack.seconds, context, controls);
    context.party.activeIndex = 1;
    stepActiveKit(createKitState(), IDLE_KIT_INPUT, lateAttack.seconds, context, controls);

    expect(
      onKitEvent.mock.calls.flatMap(([event]) =>
        event.kind === KitEventKind.DamageTaken ? [{ hit: event.hit, striker: event.striker }] : [],
      ),
    ).toStrictEqual([{ hit: lateHit, striker: lateCombatant }]);
  });

  test("a skill or burst cast shows its visual at the caster", () => {
    expect.hasAssertions();

    const controls = createControls();
    controls.characterController.position.set(4, 0, -2);
    const skillContext = createContext([createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT)]);
    stepActiveKit(createKitState(), { ...IDLE_KIT_INPUT, isSkillPressed: true }, 0.1, skillContext, controls);
    const burstContext = createContext([createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT)]);
    getPartyMember(burstContext.party, TRAVELER_CHARACTER_ID).energy = TRAVELER_KIT.burstEnergyCost;
    stepActiveKit(createKitState(), { ...IDLE_KIT_INPUT, isBurstPressed: true }, 0.1, burstContext, controls);

    const casterFlash = {
      kind: WorldEffectKind.Flash,
      position: { x: 4, z: -2 },
      seconds: FLASH_SECONDS,
      secondsRemaining: FLASH_SECONDS,
    };

    expect([skillContext.worldEffects, burstContext.worldEffects]).toStrictEqual([[casterFlash], [casterFlash]]);
  });

  test("a reaction flashes at the enemy it strikes", () => {
    expect.hasAssertions();

    const context = createStrikeContext([createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT)]);
    const enemy = takeOne([...context.enemyMap.values()]);
    enemy.elementalState.auraTypeAuraMap.set(AuraType.Pyro, { decayRate: 0, gauge: 4, isImmutable: true });
    const hit = { ...takeOne(TRAVELER_KIT.elementalSkill.hits, 0), element: Element.Electro };
    stepActiveKit(createKitState(), IDLE_KIT_INPUT, 0.1, context, { ...createControls(), landedHits: [hit] });

    expect(context.worldEffects.filter(({ kind }) => kind === WorldEffectKind.Flash)).toStrictEqual([
      {
        kind: WorldEffectKind.Flash,
        position: enemy.position,
        seconds: FLASH_SECONDS,
        secondsRemaining: FLASH_SECONDS,
      },
    ]);
  });

  test("strikes the ores an Overloaded's explosion reaches from the enemy it lands on, after the step's own hits", () => {
    expect.hasAssertions();

    const combatant = createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT);
    const context = createStrikeContext([combatant]);
    const enemy = takeOne([...context.enemyMap.values()]);
    enemy.elementalState.auraTypeAuraMap.set(AuraType.Pyro, { decayRate: 0, gauge: 4, isImmutable: true });
    const hit = { ...takeOne(TRAVELER_KIT.elementalSkill.hits, 0), element: Element.Electro };
    const strikeOre = vi.fn<ActiveKitControls["strikeOre"]>();
    stepActiveKit(createKitState(), IDLE_KIT_INPUT, 0.1, context, {
      ...createControls(),
      landedHits: [hit],
      strikeOre,
    });

    expect(strikeOre.mock.calls).toStrictEqual([
      [context.body, readOreHit(combatant, hit)],
      [
        createKitBody(enemy.position),
        readReactionOreHit(enemyTables.reactionPoiseMap, TransformativeReactionType.Overloaded),
      ],
    ]);
    expect(context.oreStrikes).toStrictEqual([]);
  });

  test("strikes the puzzles a landed hit reaches from the body it lands from", () => {
    expect.hasAssertions();

    const combatant = createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT);
    const context = createStrikeContext([combatant]);
    const hit = takeOne(TRAVELER_KIT.elementalSkill.hits, 0);
    const strikePuzzle = vi.fn<ActiveKitControls["strikePuzzle"]>();
    stepActiveKit(createKitState(), IDLE_KIT_INPUT, 0.1, context, {
      ...createControls(),
      landedHits: [hit],
      strikePuzzle,
    });

    expect(strikePuzzle.mock.calls).toStrictEqual([[context.body, readPuzzleHit(combatant, hit)]]);
  });

  test("an action that starts makes the enemy it turns to the primary target, which outlasts the action", () => {
    expect.hasAssertions();

    const context = createStrikeContext([createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT)]);
    const enemy = takeOne([...context.enemyMap.values()]);
    const kitState = createKitState();
    const controls = createControls();
    stepActiveKit(kitState, { ...IDLE_KIT_INPUT, isAttackPressed: true }, 0.1, context, controls);
    const startedTarget = context.primaryTarget;
    for (let step = 0; step < 30; step++) stepActiveKit(kitState, IDLE_KIT_INPUT, 0.1, context, controls);

    expect([startedTarget, context.primaryTarget]).toStrictEqual([enemy, enemy]);
  });

  test.each<[string, (context: KitContext, enemy: Enemy) => void]>([
    [
      "dies",
      (_context, enemy) => {
        setEnemyState(enemy, EnemyState.Dead);
      },
    ],
    [
      "leaves the world",
      (context) => {
        context.enemyMap.clear();
      },
    ],
  ])("a primary target that %s is let go", (_title, leave) => {
    expect.hasAssertions();

    const context = createStrikeContext([createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT)]);
    const enemy = takeOne([...context.enemyMap.values()]);
    context.primaryTarget = enemy;
    leave(context, enemy);
    stepActiveKit(createKitState(), IDLE_KIT_INPUT, 0.1, context, createControls());

    expect(context.primaryTarget).toBeUndefined();
  });
});
