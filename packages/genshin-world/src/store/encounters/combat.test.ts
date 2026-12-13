import type { KitTaunt } from "#src/models/kit/KitTaunt";
import type { SheerCold } from "#src/models/sheerCold/SheerCold";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { Element } from "#src/models/shared/Element";
import { RegionId } from "#src/models/shared/RegionId";
import { LandmarkIdStatuePointId } from "#src/models/statue/LandmarkIdStatuePointId";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { createCharacter } from "#src/services/character/createCharacter";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { castKitShield } from "#src/services/kit/effects/castKitShield";
import { castKitTaunt } from "#src/services/kit/effects/castKitTaunt";
import { stepKitEffects } from "#src/services/kit/effects/stepKitEffects";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { IMPETUOUS_WINDS_STAMINA_CONSUMPTION_MULTIPLIER, REVIVE_HEALTH_SHARE } from "#src/services/party/constants";
import { createParty } from "#src/services/party/createParty";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { flushReads } from "#src/services/shared/flushReads.test";
import { SHEER_COLD_DAMAGE_INTERVAL_SECONDS, SHEER_COLD_MAXIMUM } from "#src/services/sheerCold/constants";
import { getSheerColdDamage } from "#src/services/sheerCold/getSheerColdDamage";
import { stepSheerCold } from "#src/services/sheerCold/stepSheerCold";
import { readStatueLevels } from "#src/services/statue/readStatueLevels";
import { useWorldCombatStore } from "#src/store/encounters/combat";
import { enemyTables, startTestWorldCombat, statTables, TRAVELER_KIT } from "#src/store/encounters/combat.fixture";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldStatuesStore } from "#src/store/world/statues";
import { STAMINA_MAX } from "genshin-engine";
import { storeToRefs } from "pinia";
import { assert, describe, expect, test, vi } from "vitest";
import { nextTick } from "vue";

describe(useWorldCombatStore, () => {
  test("a new player starts with the Traveler alone", () => {
    expect.hasAssertions();

    const { worldPartyStore } = startTestWorldCombat();

    expect(worldPartyStore.characters).toStrictEqual([
      createCharacter(TRAVELER_CHARACTER_ID, statTables.characterDataMap),
    ]);
  });

  test("a chest opened in the world reaches the combat", () => {
    expect.hasAssertions();

    const { worldCombatStore } = startTestWorldCombat();
    const { kitContext } = worldCombatStore;
    const worldSessionStore = useWorldSessionStore();
    worldSessionStore.events.emit("chestOpened");

    expect(kitContext.outbox).toStrictEqual([{ characterId: TRAVELER_CHARACTER_ID, kind: KitEventKind.ChestOpened }]);
  });

  test("impetuous Winds cuts each spend from the stamina the party shares", () => {
    expect.hasAssertions();

    const characterIds = [
      TRAVELER_CHARACTER_ID,
      ...[...statTables.characterDataMap]
        .filter(([, { element }]) => element === Element.Anemo)
        .slice(0, 3)
        .map(([characterId]) => characterId),
    ];
    // Windrise's statue of the Seven resonates Mondstadt, which gives the Traveler the Anemo element
    const { worldCombatStore } = startTestWorldCombat({
      savedCharacters: characterIds.map((characterId) => createCharacter(characterId, statTables.characterDataMap)),
      savedParty: createParty(characterIds),
      startingCharacterIdKitMap: new Map(characterIds.map((characterId) => [characterId, TRAVELER_KIT])),
      unlockedLandmarkIds: new Set([LandmarkIdStatuePointId.WindriseStatueOfTheSeven]),
    });
    const { kitContext } = worldCombatStore;
    const amount = 1;
    kitContext.stamina.spend(amount);

    expect(kitContext.stamina.value).toBe(STAMINA_MAX - amount * IMPETUOUS_WINDS_STAMINA_CONSUMPTION_MULTIPLIER);
  });

  test("a raised maximum reaches the pool, and a pool full at the old maximum stays full at the new one", async () => {
    expect.hasAssertions();

    // Mondstadt's levels 2 to 10 raise the maximum by 70 in all
    const STAMINA_RAISE = 70;
    const { worldCombatStore } = startTestWorldCombat();
    const { kitContext } = worldCombatStore;
    const worldStatuesStore = useWorldStatuesStore();
    // A region's levels are fetched on their first read, and a machine with no cached copy downloads them, which the
    // Flush below does not wait for. The read is held first, as the login's preload holds it, so the start's read
    // Resolves from that held copy within the flush
    await readStatueLevels(GAME_DATA_LOCAL_BASE_URL, "statueLevels/mondstadt");
    worldStatuesStore.start({
      characterBody: { position: { x: 0, z: 0 } },
      foundOculusIds: new Set(),
      getMapCamera: () => ({ facing: 0, x: 0, yaw: 0, z: 0 }),
      regionStatueProgressMap: new Map([[RegionId.Mondstadt, { claimedLevel: 0, heldCount: 0, level: 10 }]]),
    });
    await flushReads();
    await nextTick();

    expect([kitContext.stamina.maximum, kitContext.stamina.value]).toStrictEqual([
      STAMINA_MAX + STAMINA_RAISE,
      STAMINA_MAX + STAMINA_RAISE,
    ]);
  });

  test("a buff that raises Max HP shows on the HUD and lapses off it, with no party member written", () => {
    expect.hasAssertions();

    const { worldCombatStore } = startTestWorldCombat();
    const { hudMember } = storeToRefs(worldCombatStore);
    const { kitContext } = worldCombatStore;
    const unbuffedMaxHealth = hudMember.value?.maxHealth;
    assert(unbuffedMaxHealth !== undefined);
    const BUFF_AMOUNT = 1;
    buffKitMember(kitContext.kitEffectState, TRAVELER_CHARACTER_ID, {
      amount: BUFF_AMOUNT,
      attribute: Attribute.Health,
      secondsRemaining: 1,
    });

    expect(hudMember.value?.maxHealth).toStrictEqual(unbuffedMaxHealth + BUFF_AMOUNT);

    stepKitEffects(2, kitContext);

    expect(hudMember.value?.maxHealth).toStrictEqual(unbuffedMaxHealth);
  });

  test("a second session's HUD shows its own Max HP, not the one the first session's buff left behind", () => {
    expect.hasAssertions();

    const { worldCombatStore } = startTestWorldCombat();
    const { hudMember } = storeToRefs(worldCombatStore);
    const unbuffedMaxHealth = hudMember.value?.maxHealth;
    assert(unbuffedMaxHealth !== undefined);
    const BUFF_AMOUNT = 1;
    buffKitMember(worldCombatStore.kitContext.kitEffectState, TRAVELER_CHARACTER_ID, {
      amount: BUFF_AMOUNT,
      attribute: Attribute.Health,
      secondsRemaining: 1,
    });

    expect(hudMember.value?.maxHealth).toStrictEqual(unbuffedMaxHealth + BUFF_AMOUNT);

    // The next session starts over the same store, and the buff has lapsed with the first session
    worldCombatStore.start();

    expect(hudMember.value?.maxHealth).toStrictEqual(unbuffedMaxHealth);
  });

  test("a team that falls with no claim to take it opens game over, which offers revive at the nearest waypoint", () => {
    expect.hasAssertions();

    const onPartyRevived = vi.fn<() => void>();
    const { worldCombatStore, worldPartyStore } = startTestWorldCombat();
    const { respawnParty, reviveFallenParty } = worldCombatStore;
    const { party } = worldPartyStore;
    const worldSessionStore = useWorldSessionStore();
    worldSessionStore.events.on("partyRevived", onPartyRevived);
    const worldScreenStore = useWorldScreenStore();
    getPartyMember(party, TRAVELER_CHARACTER_ID).healthShare = 0;
    respawnParty();

    expect(worldScreenStore.screenKind).toBe(ScreenKind.GameOver);
    expect(onPartyRevived).not.toHaveBeenCalled();

    reviveFallenParty();

    expect(onPartyRevived).toHaveBeenCalledExactlyOnceWith();
    expect(getPartyMember(party, TRAVELER_CHARACTER_ID).healthShare).toBe(REVIVE_HEALTH_SHARE);
  });

  test("an enemy's strike on a live taunt is priced with the buffs on the active character", () => {
    expect.hasAssertions();

    const TAUNT_HEALTH = 1_000_000;
    const TAUNT_SECONDS = 5;
    const DAMAGE_REDUCTION = 0.1;
    const { worldCombatStore } = startTestWorldCombat();
    const { kitContext, strikeParty } = worldCombatStore;
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    castKitTaunt(kitContext.kitEffectState, kitContext.body, kitContext.activeCombatant, {
      health: TAUNT_HEALTH,
      secondsRemaining: TAUNT_SECONDS,
    });
    const taunt = kitContext.kitEffectState.effects.find(
      (effect): effect is KitTaunt => effect.kind === KitEffectKind.Taunt,
    );
    assert.exists(taunt);
    strikeParty(enemy, taunt);
    const unbuffedLoss = TAUNT_HEALTH - taunt.health;
    taunt.health = TAUNT_HEALTH;
    buffKitMember(kitContext.kitEffectState, TRAVELER_CHARACTER_ID, {
      amount: DAMAGE_REDUCTION,
      attribute: Attribute.DamageReduction,
      secondsRemaining: TAUNT_SECONDS,
    });
    strikeParty(enemy, taunt);

    // A tenth of DMG Reduction takes a tenth off the same strike
    expect(TAUNT_HEALTH - taunt.health).toBeCloseTo(unbuffedLoss * 0.9);
  });

  // After the team's shield takes the interval's damage first, so only the damage it does not absorb costs the share
  test("lose the share of max HP each interval", () => {
    expect.hasAssertions();

    const SHIELD_HEALTH = 50;
    const { worldCombatStore, worldPartyStore } = startTestWorldCombat();
    const { coldDamageParty, kitContext } = worldCombatStore;
    const { hudMember } = storeToRefs(worldCombatStore);
    const maxHealth = hudMember.value?.maxHealth;
    assert(maxHealth !== undefined);
    castKitShield(kitContext, TRAVELER_CHARACTER_ID, { health: SHIELD_HEALTH, secondsRemaining: 10 });
    // A full gauge's one interval, as the gauge steps it: still full, and dealing the interval's damage
    const sheerCold: SheerCold = { damageSeconds: 0, value: SHEER_COLD_MAXIMUM };
    const intervals = stepSheerCold(
      sheerCold,
      { antiColdRatio: 0, isHeated: false, isInCold: true, isSnowstorm: false, isSwimming: false },
      SHEER_COLD_DAMAGE_INTERVAL_SECONDS,
    );
    const damage = getSheerColdDamage(intervals, maxHealth);

    coldDamageParty(damage);

    expect(getPartyMember(worldPartyStore.party, TRAVELER_CHARACTER_ID).healthShare).toBeCloseTo(
      1 - (damage - SHIELD_HEALTH) / maxHealth,
    );
  });

  test("a second session starts from none of what the first one left", () => {
    expect.hasAssertions();

    const { worldCombatStore } = startTestWorldCombat();
    const { kitContext, start } = worldCombatStore;
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    kitContext.enemyMap.set("enemy", enemy);
    kitContext.primaryTarget = enemy;
    kitContext.kitEffectState.fieldCharacterId = TRAVELER_CHARACTER_ID;
    kitContext.kitEffectState.fieldPosition = { x: 1, z: 2 };
    buffKitMember(kitContext.kitEffectState, TRAVELER_CHARACTER_ID, {
      amount: 1,
      attribute: Attribute.Health,
      secondsRemaining: 1,
    });
    kitContext.outbox.push({ characterId: TRAVELER_CHARACTER_ID, kind: KitEventKind.ChestOpened });
    kitContext.stamina.spend(1);
    start();

    expect([
      kitContext.enemyMap.size,
      kitContext.kitEffectState.effects,
      kitContext.kitEffectState.fieldCharacterId,
      kitContext.kitEffectState.fieldPosition,
      kitContext.outbox,
      kitContext.primaryTarget,
      kitContext.stamina.value,
    ]).toStrictEqual([0, [], undefined, undefined, [], undefined, kitContext.stamina.maximum]);
  });
});
