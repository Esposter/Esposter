import type { Enemy } from "#src/models/enemy/Enemy";
import type { EnemyDrops } from "#src/models/enemy/EnemyDrops";
import type { HudMember } from "#src/models/hud/HudMember";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitTaunt } from "#src/models/kit/KitTaunt";

import { AchievementEventKind } from "#src/models/achievement/AchievementEventKind";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";
import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import { startBossMove } from "#src/services/bosses/startBossMove";
import { getCharacterElement } from "#src/services/character/getCharacterElement";
import { WORLD_RANDOM_SEED } from "#src/services/constants";
import { checkIsEnemyKindId } from "#src/services/enemy/checkIsEnemyKindId";
import { getEnemyDroppedItems } from "#src/services/enemy/getEnemyDroppedItems";
import { getSpawnKey } from "#src/services/enemy/getSpawnKey";
import { computeEnemyStrikeDamage } from "#src/services/kit/computeEnemyStrikeDamage";
import { createCombatant } from "#src/services/kit/createCombatant";
import { damageKitTaunt } from "#src/services/kit/effects/damageKitTaunt";
import { getBuffedCombatant } from "#src/services/kit/effects/getBuffedCombatant";
import { getKitMaxHealth } from "#src/services/kit/effects/getKitMaxHealth";
import { getSkillReadySeconds } from "#src/services/kit/getSkillReadySeconds";
import { hitPartyMember } from "#src/services/kit/hitPartyMember";
import { strikePartyMember } from "#src/services/kit/strikePartyMember";
import { checkIsPartyDown } from "#src/services/party/checkIsPartyDown";
import {
  IMPETUOUS_WINDS_STAMINA_CONSUMPTION_MULTIPLIER,
  PARTY_MEMBER_BURST_INPUT_ACTIONS,
  PARTY_MEMBER_INPUT_ACTIONS,
} from "#src/services/party/constants";
import { getDeployedElements } from "#src/services/party/getDeployedElements";
import { getElementalResonances } from "#src/services/party/getElementalResonances";
import { getImpetuousWindsMultiplier } from "#src/services/party/getImpetuousWindsMultiplier";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { reviveParty } from "#src/services/party/reviveParty";
import { switchPartyMember } from "#src/services/party/switchPartyMember";
import { chargePartyMember } from "#src/services/wildlife/chargePartyMember";
import { createWildlife } from "#src/services/wildlife/createWildlife";
import { getCharacterLocomotion } from "#src/services/world/locomotion/getCharacterLocomotion";
import { useWorldEnemyKindMovesStore } from "#src/store/encounters/enemyKindMoves";
import { useWorldSpiralAbyssStore } from "#src/store/encounters/spiralAbyss";
import { useWorldPickupsStore } from "#src/store/gathering/pickups";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldFrameStore } from "#src/store/session/frame";
import { useWorldPartyDownStore } from "#src/store/session/partyDown";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { useWorldRestorativePowerStore } from "#src/store/world/restorativePower";
import { useWorldStatuesStore } from "#src/store/world/statues";
import { InvalidOperationError, Operation, takeOne } from "@esposter/shared";
import { createSeededRandom, createStamina, LocomotionState } from "genshin-engine";
import { defineStore } from "pinia";
import { computed, markRaw, shallowReactive, watch } from "vue";

// The combat of the party the player fields: the kit context the character on the field steps in, with the enemies
// The World holds and the kit's effects on the team. A defeat places its drops and counts toward the quests, and a team
// That falls is handed to the party-down claims, which the game over screen takes when none does. The store is built
// Once the tables, the party and the statues are read, and its start rebuilds the session's state in place, so a
// Session leaves nothing behind for the next one
export const useWorldCombatStore = defineStore("world/combat", () => {
  const worldTablesStore = useWorldTablesStore();
  const worldPartyStore = useWorldPartyStore();
  const { party } = worldPartyStore;
  const worldFrameStore = useWorldFrameStore();
  const { getInputState, register } = worldFrameStore;
  const worldPartyDownStore = useWorldPartyDownStore();
  const { dispatchPartyDown } = worldPartyDownStore;
  const worldScreenStore = useWorldScreenStore();
  const { checkIsWorldInPlay } = worldScreenStore;
  const worldEnemyKindMovesStore = useWorldEnemyKindMovesStore();
  const worldPickupsStore = useWorldPickupsStore();
  const { placeWorldDrops } = worldPickupsStore;
  const worldSessionStore = useWorldSessionStore();
  const { events } = worldSessionStore;
  const worldStatuesStore = useWorldStatuesStore();
  const worldRestorativePowerStore = useWorldRestorativePowerStore();
  const worldSpiralAbyssStore = useWorldSpiralAbyssStore();
  // How the character on the field moves, its body type's
  const locomotion = computed(() =>
    getCharacterLocomotion(worldPartyStore.activeCharacterId, worldTablesStore.statTables.characterDataMap),
  );
  // Each character's combat once its kit is built, a character whose kit has not arrived having none yet. The character
  // On the field's combat and its party member are what the HUD's Health and skills read
  const characterIdCombatantMap = computed(() => {
    const combatantMap = new Map<number, Combatant>();
    // The deployed team's elements, read off its members' records and the Traveler's element, which the resonances and
    // Each member's combat read, and the resonances hold on every member
    const { characterDataMap } = worldTablesStore.statTables;
    const deployedElements = getDeployedElements(
      worldPartyStore.deployedCharacterIds,
      characterDataMap,
      worldRestorativePowerStore.travelerElement,
    );
    const elementalResonances = getElementalResonances(
      deployedElements.flatMap((element) => (element ? [element] : [])),
    );
    for (const character of worldPartyStore.characters.filter(({ id }) =>
      worldPartyStore.deployedCharacterIds.includes(id),
    )) {
      const kit = worldPartyStore.characterIdKitMap.get(character.id);
      if (kit)
        combatantMap.set(
          character.id,
          createCombatant(
            character,
            kit,
            elementalResonances,
            worldTablesStore.statTables,
            getCharacterElement(character.id, characterDataMap, worldRestorativePowerStore.travelerElement),
            worldRestorativePowerStore.travelerBonusLines,
            worldSpiralAbyssStore.bonusLines,
            deployedElements,
          ),
        );
    }
    return combatantMap;
  });
  const activeCombatant = computed(() => characterIdCombatantMap.value.get(worldPartyStore.activeCharacterId));
  const activePartyMember = computed(() => getPartyMember(party, worldPartyStore.activeCharacterId));
  // The combatant the character on the field starts the session with, which the party has built by the time it starts
  const getStartingCombatant = (): Combatant => {
    const startingCombatant = activeCombatant.value;
    if (!startingCombatant)
      throw new InvalidOperationError(Operation.Read, useWorldCombatStore.name, `${worldPartyStore.activeCharacterId}`);
    return startingCombatant;
  };
  // The party's stamina pool, which the character on the field spends from and the kit restores to, held across swaps.
  // Impetuous Winds cuts every spend from it, the body's and the kit's, read from the field's resonances at each spend
  const createStaminaPool = () =>
    createStamina(worldStatuesStore.staminaMaximum, () =>
      getImpetuousWindsMultiplier(
        activeCombatant.value?.elementalResonances ?? [],
        IMPETUOUS_WINDS_STAMINA_CONSUMPTION_MULTIPLIER,
      ),
    );
  // Reactive as a shallow object, so the HUD's Max HP follows the team's effects as they start and lapse. It is built
  // Once and never replaced, so the HUD's computed reads the object the kit context holds in every session
  const kitEffectState = shallowReactive<KitEffectState>({ effects: [] });
  // The state a session builds as it starts, with the character on the field standing at the origin, its enemies
  // Written in as their camps load and as they die, and its random source the world's one seeded source, so a
  // Session's rolls repeat. The start builds it afresh, so nothing a session left reaches the next
  const createKitSession = (startingCombatant: Combatant) => ({
    activeCombatant: startingCombatant,
    body: { facing: 0, height: 0, position: { x: 0, z: 0 } },
    enemyMap: new Map<string, Enemy>(),
    enemyTables: worldTablesStore.enemyTables,
    expiredEffects: [],
    isSkillHeld: false,
    levelCoefficientTables: worldTablesStore.statTables.levelCoefficientTables,
    locomotionState: LocomotionState.Idle,
    oreStrikes: [],
    outbox: [],
    primaryTarget: undefined,
    random: createSeededRandom(WORLD_RANDOM_SEED),
    reactionTriggers: [],
    stamina: createStaminaPool(),
    strikes: [],
    wildlifeList: worldTablesStore.wildlifePlaces.map((wildlifePlace) => createWildlife(wildlifePlace)),
    worldEffects: [],
  });
  const kitContext: KitContext = markRaw({
    ...createKitSession(getStartingCombatant()),
    get characterIdCombatantMap() {
      return characterIdCombatantMap.value;
    },
    kitEffectState,
    party,
    placeWildlifeDrops: (wildlife, droppedItems) => {
      placeWorldDrops({ id: wildlife.id, position: wildlife.position }, droppedItems);
    },
  });
  // A level reached raises the pool's maximum, and a pool full at the old maximum stays full at the new one
  watch(
    () => worldStatuesStore.staminaMaximum,
    (maximum) => {
      const isFull = kitContext.stamina.value >= kitContext.stamina.maximum;
      kitContext.stamina.maximum = maximum;
      if (isFull) kitContext.stamina.refill();
    },
  );
  // The field member's figures the HUD's health and skill buttons show, none until the character on the field is known.
  // A skill with charges counts down only while none of them stands
  const hudMember = computed<HudMember | undefined>(() => {
    const combatant = activeCombatant.value;
    if (!combatant) return undefined;
    const partyMember = activePartyMember.value;
    const maxHealth = getKitMaxHealth(
      combatant,
      kitContext.kitEffectState.effects,
      party,
      kitContext.characterIdCombatantMap,
    );
    return {
      burstCooldown: partyMember.burstCooldownSeconds,
      burstCooldownSeconds: combatant.kit.burstCooldownSeconds,
      characterId: worldPartyStore.activeCharacterId,
      element: combatant.element,
      energy: partyMember.energy,
      energyCost: combatant.kit.burstEnergyCost,
      health: partyMember.healthShare * maxHealth,
      level: combatant.level,
      maxHealth,
      skillCooldown: getSkillReadySeconds(combatant.kit, combatant, partyMember.skillCooldownSeconds),
      skillCooldownSeconds: combatant.kit.skillCooldownSeconds,
      weaponType: combatant.weaponType,
    };
  });
  const clearKitEffects = () => {
    kitContext.kitEffectState.effects = [];
  };
  // A defeated enemy's drops lie where it fell, numbered on from the drops placed before them, and the defeat is a
  // Doing the quests in progress count
  const defeatEnemy = (enemy: Enemy, enemyDrops: EnemyDrops) => {
    placeWorldDrops(
      { id: getSpawnKey(enemy.campId, enemy.id), position: enemy.position },
      getEnemyDroppedItems(enemyDrops),
    );
    events.emit("defeatEnemy", enemy);
    events.emit("achievementEvents", [
      { kind: AchievementEventKind.MonsterDefeated, quantity: 1, targetId: String(enemy.enemyKindId) },
    ]);
    events.emit("questEvent", { kind: QuestObjectiveKind.Defeat, targetId: String(enemy.enemyKindId) });
  };
  // A team that has all fallen is handed to the party-down claims, and the game over screen takes it when none does
  const respawnParty = () => {
    if (checkIsPartyDown(party)) dispatchPartyDown();
  };
  // The game over screen's revive: the team comes back at the share the game brings it back with, and the session is
  // Told so it can jump the team to where the revive places it
  const reviveFallenParty = () => {
    reviveParty(party);
    events.emit("partyRevived");
  };
  // An enemy's strike lands on the taunt it struck, or on the character on the field through the team's shields, and a
  // Team it fells respawns
  const strikeParty = (enemy: Enemy, taunt?: KitTaunt) => {
    const combatant = activeCombatant.value;
    if (!combatant) return;
    if (taunt) {
      const buffedCombatant = getBuffedCombatant(
        combatant,
        kitContext.kitEffectState.effects,
        party,
        kitContext.characterIdCombatantMap,
      );
      const enemyStrikeDamage = computeEnemyStrikeDamage(worldTablesStore.enemyTables, enemy, buffedCombatant);
      damageKitTaunt(kitContext.outbox, taunt, enemyStrikeDamage);
      return;
    }

    kitContext.outbox.push(
      ...strikePartyMember(
        worldTablesStore.enemyTables,
        party,
        enemy,
        combatant,
        kitContext.kitEffectState,
        kitContext.characterIdCombatantMap,
      ),
    );
    respawnParty();
  };
  // A boar's charge lands on the character on the field through the team's shields, and a team it fells respawns
  const chargeParty = () => {
    const combatant = activeCombatant.value;
    if (!combatant) return;
    chargePartyMember(party, combatant, kitContext.kitEffectState, kitContext.characterIdCombatantMap);
    respawnParty();
  };
  // The sheer cold's damage lands on the character on the field the way a boar's charge does, through the team's
  // Shields, and a team it fells respawns
  const coldDamageParty = (damage: number) => {
    const combatant = activeCombatant.value;
    if (!combatant) return;
    hitPartyMember(party, combatant, kitContext.kitEffectState, kitContext.characterIdCombatantMap, damage);
    respawnParty();
  };
  // A deployed member's Max HP as the buffs on it stand now, none while the member has no combatant built
  const getMemberMaxHealth = (characterId: number): number | undefined => {
    const combatant = kitContext.characterIdCombatantMap.get(characterId);
    return combatant
      ? getKitMaxHealth(combatant, kitContext.kitEffectState.effects, party, kitContext.characterIdCombatantMap)
      : undefined;
  };
  // The boss attacks a challenge names are queued by its step, and started on each enemy that makes them once the
  // Frame's challenges have run
  let pendingBossAttacks: string[] = [];
  const queueBossAttacks = (attacks: string[]) => {
    pendingBossAttacks = [...pendingBossAttacks, ...attacks];
  };
  // Each attack a phase's end names starts on whichever boss makes it, and a name no boss makes starts nothing
  const startBossMoves = (attacks: readonly string[]) => {
    for (const attack of attacks)
      for (const enemy of kitContext.enemyMap.values())
        startBossMove(
          enemy,
          checkIsEnemyKindId(enemy.enemyKindId)
            ? (worldEnemyKindMovesStore.enemyKindMovesMap[enemy.enemyKindId] ?? [])
            : [],
          attack,
        );
  };
  // The session's start, once its party, tables, statues and frame are read: it rebuilds the session's state, and
  // Registers the steps and the listeners the combat runs, which the frame and the session clear as each session stops
  const start = () => {
    Object.assign(kitContext, createKitSession(getStartingCombatant()));
    // The effect state is kept across sessions, so its effects are cleared in place for the HUD to see the change
    clearKitEffects();
    // The field character and its body at the last step are the session's too, so the start lets them go as a fresh
    // Session has them
    delete kitEffectState.fieldCharacterId;
    delete kitEffectState.fieldPosition;
    pendingBossAttacks = [];
    register(WorldFrameSlot.BossMoves, () => {
      const attacks = pendingBossAttacks;
      pendingBossAttacks = [];
      startBossMoves(attacks);
    });
    // A switch with a burst switches as a plain one does, so its member is on the field when the kit reads the burst
    register(WorldFrameSlot.PartySwitch, ({ elapsed }) => {
      const { pressedActions } = getInputState();
      const partyMemberIndex = PARTY_MEMBER_INPUT_ACTIONS.findIndex(
        (action, index) =>
          pressedActions.has(action) || pressedActions.has(takeOne(PARTY_MEMBER_BURST_INPUT_ACTIONS, index)),
      );
      if (checkIsWorldInPlay() && partyMemberIndex !== -1)
        switchPartyMember(party, partyMemberIndex, elapsed, kitContext.kitEffectState.effects);
    });
    // Mora the character on the field picks up is an event of combat for the next step, which an artifact set answers
    events.on("pickUpMora", () => {
      kitContext.outbox.push({ characterId: worldPartyStore.activeCharacterId, kind: KitEventKind.MoraPickedUp });
    });
    // A chest opened in the world is an event of combat for the next step too, which an artifact set answers
    events.on("chestOpened", () => {
      kitContext.outbox.push({ characterId: worldPartyStore.activeCharacterId, kind: KitEventKind.ChestOpened });
    });
  };
  return {
    chargeParty,
    clearKitEffects,
    coldDamageParty,
    defeatEnemy,
    getMemberMaxHealth,
    hudMember,
    kitContext,
    locomotion,
    queueBossAttacks,
    respawnParty,
    reviveFallenParty,
    start,
    strikeParty,
  };
});
