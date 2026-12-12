import type { AttributeLine } from "#src/models/character/AttributeLine";
import type { StatTables } from "#src/models/character/StatTables";
import type { Enemy } from "#src/models/enemy/Enemy";
import type { EnemyDrops } from "#src/models/enemy/EnemyDrops";
import type { EnemyTables } from "#src/models/enemy/EnemyTables";
import type { HudMember } from "#src/models/hud/HudMember";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitTaunt } from "#src/models/kit/KitTaunt";
import type { Element } from "#src/models/shared/Element";
import type { WildlifePlace } from "#src/models/wildlife/WildlifePlace";
import type { InputState } from "genshin-engine";
import type { Ref } from "vue";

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
import { useWorldPickupsStore } from "#src/store/gathering/pickups";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldFrameStore } from "#src/store/session/frame";
import { useWorldPartyDownStore } from "#src/store/session/partyDown";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { createSeededRandom, createStamina, LocomotionState } from "genshin-engine";
import { storeToRefs } from "pinia";
import { computed, shallowReactive, watch } from "vue";

// The combat of the party the player fields, and the world's combat state the kit on the
// Field steps in, with the enemies the world holds and the kit's effects on the team. A defeat places its drops and is
// A doing the quests count, and a team that falls is handed to the party-down claims, which the game over screen takes
// When none does, and the revive the host places once the team is brought back
export const useWorldCombat = ({
  enemyTables,
  inputState,
  onPartyRevived,
  partyBonusLines,
  staminaMaximum,
  statTables,
  travelerBonusLines,
  travelerElement,
  wildlifePlaces,
}: {
  enemyTables: EnemyTables;
  inputState: InputState;
  onPartyRevived: () => void;
  // The bonuses the whole party holds from the Spiral Abyss's chamber, which every character of the party takes
  partyBonusLines: Readonly<Ref<AttributeLine[]>>;
  // The most the party's stamina holds, which the statues raise as their levels are reached
  staminaMaximum: Readonly<Ref<number>>;
  statTables: StatTables;
  // The bonuses the Traveler holds from the elements it resonated with, once Welkin Moon's Homecoming is done
  travelerBonusLines: Readonly<Ref<AttributeLine[]>>;
  // The element the Traveler holds, which the statue she resonated with last gives her, none until one is resonated
  // With
  travelerElement: Readonly<Ref<Element | undefined>>;
  wildlifePlaces: readonly WildlifePlace[];
}) => {
  const worldPickupsStore = useWorldPickupsStore();
  const { placeWorldDrops } = worldPickupsStore;
  const worldSessionStore = useWorldSessionStore();
  const { events } = worldSessionStore;
  const worldPartyStore = useWorldPartyStore();
  const { activeCharacterId, characterIdKitMap, characters, deployedCharacterIds } = storeToRefs(worldPartyStore);
  const { party } = worldPartyStore;
  const worldFrameStore = useWorldFrameStore();
  const { register } = worldFrameStore;
  const worldPartyDownStore = useWorldPartyDownStore();
  const { dispatchPartyDown } = worldPartyDownStore;
  const worldScreenStore = useWorldScreenStore();
  const { checkIsWorldInPlay } = worldScreenStore;
  const worldEnemyKindMovesStore = useWorldEnemyKindMovesStore();
  const { enemyKindMovesMap } = storeToRefs(worldEnemyKindMovesStore);
  // How the character on the field moves, its body type's
  const locomotion = computed(() => getCharacterLocomotion(activeCharacterId.value, statTables.characterDataMap));
  // Each character's combat once its kit is built, a character whose kit has not arrived having none yet. The character
  // On the field's combat and its party member are what the HUD's Health and skills read
  const characterIdCombatantMap = computed(() => {
    const combatantMap = new Map<number, Combatant>();
    // The deployed team's elements, read off its members' records and the Traveler's element, which the resonances and
    // Each member's combat read, and the resonances hold on every member
    const { characterDataMap } = statTables;
    const deployedElements = getDeployedElements(deployedCharacterIds.value, characterDataMap, travelerElement.value);
    const elementalResonances = getElementalResonances(
      deployedElements.flatMap((element) => (element ? [element] : [])),
    );
    for (const character of characters.value.filter(({ id }) => deployedCharacterIds.value.includes(id))) {
      const kit = characterIdKitMap.value.get(character.id);
      if (kit)
        combatantMap.set(
          character.id,
          createCombatant(
            character,
            kit,
            elementalResonances,
            statTables,
            getCharacterElement(character.id, characterDataMap, travelerElement.value),
            travelerBonusLines.value,
            partyBonusLines.value,
            deployedElements,
          ),
        );
    }
    return combatantMap;
  });
  const activeCombatant = computed(() => characterIdCombatantMap.value.get(activeCharacterId.value));
  const activePartyMember = computed(() => getPartyMember(party, activeCharacterId.value));
  const startingCombatant = activeCombatant.value;
  if (!startingCombatant)
    throw new InvalidOperationError(Operation.Read, useWorldCombat.name, `${activeCharacterId.value}`);
  // The party's stamina pool, which the character on the field spends from and the kit restores to, held across swaps.
  // Impetuous Winds cuts every spend from it, the body's and the kit's, read from the field's resonances at each spend
  const stamina = createStamina(staminaMaximum.value, () =>
    getImpetuousWindsMultiplier(
      activeCombatant.value?.elementalResonances ?? [],
      IMPETUOUS_WINDS_STAMINA_CONSUMPTION_MULTIPLIER,
    ),
  );
  // A level reached raises the pool's maximum, and a pool full at the old maximum stays full at the new one
  watch(staminaMaximum, (maximum) => {
    const isFull = stamina.value >= stamina.maximum;
    stamina.maximum = maximum;
    if (isFull) stamina.refill();
  });
  // The world's combat state, which the character on the field steps into: it starts with the active character standing
  // At the origin, its enemies are written in as their Camps load and as they die, and its random source is the world's
  // One seeded source, so a session's rolls repeat
  const kitContext: KitContext = {
    activeCombatant: startingCombatant,
    body: { facing: 0, height: 0, position: { x: 0, z: 0 } },
    get characterIdCombatantMap() {
      return characterIdCombatantMap.value;
    },
    enemyMap: new Map<string, Enemy>(),
    enemyTables,
    expiredEffects: [],
    isSkillHeld: false,
    // Reactive as a shallow object, so the HUD's Max HP follows the team's effects as they start and lapse
    kitEffectState: shallowReactive<KitEffectState>({ effects: [] }),
    levelCoefficientTables: statTables.levelCoefficientTables,
    locomotionState: LocomotionState.Idle,
    oreStrikes: [],
    outbox: [],
    party,
    placeWildlifeDrops: (wildlife, droppedItems) => {
      placeWorldDrops({ id: wildlife.id, position: wildlife.position }, droppedItems);
    },
    random: createSeededRandom(WORLD_RANDOM_SEED),
    reactionTriggers: [],
    stamina,
    strikes: [],
    wildlifeList: wildlifePlaces.map((wildlifePlace) => createWildlife(wildlifePlace)),
    worldEffects: [],
  };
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
      characterId: activeCharacterId.value,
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
  // Mora the character on the field picks up is an event of combat for the next step, which an artifact set answers
  events.on("pickUpMora", () => {
    kitContext.outbox.push({ characterId: activeCharacterId.value, kind: KitEventKind.MoraPickedUp });
  });
  // A chest opened in the world is an event of combat for the next step too, which an artifact set answers
  events.on("chestOpened", () => {
    kitContext.outbox.push({ characterId: activeCharacterId.value, kind: KitEventKind.ChestOpened });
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
  // The game over screen's revive: the team comes back at the share the game brings it back with, and is jumped to
  // Where the host places it
  const reviveFallenParty = () => {
    reviveParty(party);
    onPartyRevived();
  };
  // An enemy's strike lands on the taunt it struck, or on the character on the field through the team's shields, and a
  // Team it fells respawns
  const strikeParty = (enemy: Enemy, taunt?: KitTaunt) => {
    const combatant = activeCombatant.value;
    if (!combatant) return;
    if (taunt) {
      damageKitTaunt(
        kitContext.outbox,
        taunt,
        computeEnemyStrikeDamage(
          enemyTables,
          enemy,
          getBuffedCombatant(combatant, kitContext.kitEffectState.effects, party, kitContext.characterIdCombatantMap),
        ),
      );
      return;
    }

    kitContext.outbox.push(
      ...strikePartyMember(
        enemyTables,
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
          checkIsEnemyKindId(enemy.enemyKindId) ? (enemyKindMovesMap.value[enemy.enemyKindId] ?? []) : [],
          attack,
        );
  };
  register(WorldFrameSlot.BossMoves, () => {
    const attacks = pendingBossAttacks;
    pendingBossAttacks = [];
    startBossMoves(attacks);
  });
  // A switch with a burst switches as a plain one does, so its member is on the field when the kit reads the burst
  register(WorldFrameSlot.PartySwitch, ({ elapsed }) => {
    const partyMemberIndex = PARTY_MEMBER_INPUT_ACTIONS.findIndex(
      (action, index) =>
        inputState.pressedActions.has(action) ||
        inputState.pressedActions.has(PARTY_MEMBER_BURST_INPUT_ACTIONS[index] ?? action),
    );
    if (checkIsWorldInPlay() && partyMemberIndex !== -1)
      switchPartyMember(party, partyMemberIndex, elapsed, kitContext.kitEffectState.effects);
  });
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
    strikeParty,
  };
};
