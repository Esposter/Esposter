import type { CharacterData } from "#src/models/character/CharacterData";
import type { Kit } from "#src/models/kit/Kit";
import type { CharacterTrialTables } from "#src/models/trial/CharacterTrialTables";
import type { Trial } from "#src/models/trial/Trial";
import type { WeaponData } from "#src/models/weapon/WeaponData";
import type { WorldJumpPose } from "#src/models/world/WorldJumpPose";

import { CombatTalent } from "#src/models/character/CombatTalent";
import { Currency } from "#src/models/inventory/Currency";
import { CurrencyItemIdMap, EMPTY_WALLET } from "#src/services/inventory/constants";
import { readCharacterKits } from "#src/services/kit/readCharacterKits";
import { createParty } from "#src/services/party/createParty";
import { TRIAL_PROVISIONAL_TIME_LIMIT_MILLISECONDS } from "#src/services/trial/constants";
import { useWorldTrialsStore } from "#src/store/encounters/trials";
import { startTestWorldParty } from "#src/store/progression/party.fixture";
import { useWorldRecordsStore } from "#src/store/session/records";
import { useWorldScreenStore } from "#src/store/session/screen";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { worldTables } from "#src/store/session/worldTables.fixture";
import { startTestWorldGround } from "#src/store/world/ground.fixture";
import { useWorldMapStore } from "#src/store/world/map";
import { takeOne } from "@esposter/shared";
import { storeToRefs } from "pinia";
import { Object3D } from "three";
import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/kit/readCharacterKits"), () => ({
  readCharacterKits: vi.fn<() => Promise<Map<number, Kit>>>(),
}));

describe(useWorldTrialsStore, () => {
  const CHARACTER_ID = 1001;
  const TRIAL_AVATAR_ID = 1022;
  const STAGE_ID = 51_001;
  const REWARD_ID = 480_001;
  const PRIMOGEM_COUNT = 1;
  const PRIMOGEM_ITEM_ID = CurrencyItemIdMap[Currency.Primogem];
  const WEAPON_ID = 2001;
  const TABLES: CharacterTrialTables = {
    avatars: { [TRIAL_AVATAR_ID]: { characterId: CHARACTER_ID, level: 85, trialAvatarId: TRIAL_AVATAR_ID } },
    builds: { [CHARACTER_ID]: { characterId: CHARACTER_ID, constellation: 0, refinement: 1, weaponId: WEAPON_ID } },
    reliquaries: {},
    rewards: { [REWARD_ID]: [{ count: PRIMOGEM_COUNT, itemId: PRIMOGEM_ITEM_ID }] },
    stages: {
      [STAGE_ID]: {
        dungeonId: 6131,
        id: STAGE_ID,
        rewardId: REWARD_ID,
        trialAvatarId: TRIAL_AVATAR_ID,
        trialAvatarIndexId: 1,
      },
    },
    templates: [{ level: 1, reliquaryIds: [], talentLevel: 1 }],
  };
  const CHARACTER_DATA_MAP = new Map([
    [CHARACTER_ID, { ascensionPhases: [{ attributeLines: [], maxLevel: 90 }] }],
  ]) as unknown as ReadonlyMap<number, CharacterData>;

  const OWNED_CHARACTER_ID = 1002;
  const OWNED_KIT = {} as Kit;
  const TRIAL_KIT = {} as Kit;
  const RETURN_POSE: WorldJumpPose = { heightOffset: 0, point: { x: 12, z: -3 }, yaw: 1 };
  const TIMED_OUT_STEP = {
    deltaMilliseconds: TRIAL_PROVISIONAL_TIME_LIMIT_MILLISECONDS,
    isPartyDown: false,
    isPlaying: true,
  };

  // A session's trials started over the save's claims, with the trial tables the records hold
  const setUpTrials = ({ claimedStageIds = new Set<number>() }: { claimedStageIds?: ReadonlySet<number> } = {}) => {
    const worldSessionStore = startTestWorldSession({
      gameDataBaseUrl: "",
      statTables: {
        ...worldTables.statTables,
        characterDataMap: CHARACTER_DATA_MAP,
        weaponDataMap: new Map([
          [
            WEAPON_ID,
            {
              ascensionPhases: [
                { attributeLines: [], coinCost: 0, costItems: [], maxLevel: 90, requiredPlayerLevel: 0 },
              ],
            } as unknown as WeaponData,
          ],
        ]),
      },
    });
    startTestWorldGround();
    const worldPartyStore = startTestWorldParty({
      characterIdKitMap: new Map([[OWNED_CHARACTER_ID, OWNED_KIT]]),
      party: createParty([OWNED_CHARACTER_ID]),
    });
    const worldRecordsStore = useWorldRecordsStore();
    const { records } = storeToRefs(worldRecordsStore);
    records.value.characterTrials = TABLES;
    const worldMapStore = useWorldMapStore();
    const jumpTo = vi.spyOn(worldMapStore, "jumpTo").mockImplementation(() => {});
    const worldScreenStore = useWorldScreenStore();
    const closeScreen = vi.spyOn(worldScreenStore, "closeScreen").mockImplementation(() => {});
    const worldTrialsStore = useWorldTrialsStore();
    const { enterTrial, openTrial, start, stepTrial, toSave } = worldTrialsStore;
    const { playerRoster, trialArena, trialClaimedStageIds, trials, trialSecondsRemaining } =
      storeToRefs(worldTrialsStore);
    start({ characterBody: new Object3D(), claimedStageIds });
    return {
      closeScreen,
      enterTrial,
      jumpTo,
      openTrial,
      playerRoster,
      stepTrial,
      toSave,
      trialArena,
      trialClaimedStageIds,
      trials,
      trialSecondsRemaining,
      worldPartyStore,
      worldSessionStore,
    };
  };

  beforeEach(() => {
    vi.mocked(readCharacterKits).mockResolvedValue(new Map([[CHARACTER_ID, TRIAL_KIT]]));
  });

  test("a trial's timer runs out and its first clear pays the reward once", async () => {
    expect.hasAssertions();

    const reward = { ...EMPTY_WALLET, [Currency.Primogem]: PRIMOGEM_COUNT };
    const { enterTrial, stepTrial, trialArena, trialClaimedStageIds, trials, worldSessionStore } = setUpTrials();

    expect(trials.value).toHaveLength(1);

    const trial: Trial = takeOne(trials.value);

    await expect(enterTrial(trial, RETURN_POSE)).resolves.toBe(true);
    expect(trialArena.value?.character.talentLevels[CombatTalent.NormalAttack]).toBe(1);

    stepTrial(TIMED_OUT_STEP);

    expect(trialArena.value).toBeUndefined();
    expect(trialClaimedStageIds.value).toStrictEqual(new Set([STAGE_ID]));
    expect(worldSessionStore.wallet).toStrictEqual(reward);

    await enterTrial(trial, RETURN_POSE);
    stepTrial(TIMED_OUT_STEP);

    expect(worldSessionStore.wallet).toStrictEqual(reward);
  });

  test("a trial opened from the Wish screen leaves the screen and lands on its stand-in arena", async () => {
    expect.hasAssertions();

    const { closeScreen, jumpTo, openTrial, trialArena, trials } = setUpTrials();

    await openTrial(takeOne(trials.value));

    expect(trialArena.value).toBeDefined();
    expect(closeScreen).toHaveBeenCalledTimes(1);
    expect(jumpTo).toHaveBeenCalledTimes(1);
  });

  test("a trial takes the player's roster for its fight, and the roster is given back when it ends", async () => {
    expect.hasAssertions();

    const { enterTrial, stepTrial, trials, worldPartyStore } = setUpTrials();
    const { party } = worldPartyStore;
    const ownedCharacters = worldPartyStore.characters;
    const ownedKitMap = worldPartyStore.characterIdKitMap;

    await enterTrial(takeOne(trials.value), RETURN_POSE);

    expect(worldPartyStore.characters).toHaveLength(1);
    expect(takeOne(worldPartyStore.characters).id).toBe(CHARACTER_ID);
    expect(worldPartyStore.characterIdKitMap).toStrictEqual(new Map([[CHARACTER_ID, TRIAL_KIT]]));
    expect([...party.characterIdMemberMap.keys()]).toStrictEqual([CHARACTER_ID]);

    stepTrial(TIMED_OUT_STEP);

    expect(worldPartyStore.characters).toBe(ownedCharacters);
    expect(worldPartyStore.characterIdKitMap).toBe(ownedKitMap);
    expect([...party.characterIdMemberMap.keys()]).toStrictEqual([OWNED_CHARACTER_ID]);
  });

  test("a party down ends a trial with no reward and gives the player's roster back", async () => {
    expect.hasAssertions();

    const { enterTrial, stepTrial, trialArena, trialClaimedStageIds, trials, worldPartyStore, worldSessionStore } =
      setUpTrials();
    const ownedCharacters = worldPartyStore.characters;

    await enterTrial(takeOne(trials.value), RETURN_POSE);
    stepTrial({ deltaMilliseconds: 0, isPartyDown: true, isPlaying: false });

    expect(trialArena.value).toBeUndefined();
    expect(worldPartyStore.characters).toBe(ownedCharacters);
    expect(trialClaimedStageIds.value.size).toBe(0);
    expect(worldSessionStore.wallet).toStrictEqual(EMPTY_WALLET);
  });

  test("a claim saved and loaded again keeps its stage's reward unpaid", async () => {
    expect.hasAssertions();

    const first = setUpTrials();
    const trial: Trial = takeOne(first.trials.value);
    await first.enterTrial(trial, RETURN_POSE);
    first.stepTrial(TIMED_OUT_STEP);
    const save = first.toSave();

    expect(save).toStrictEqual({ characterTrials: { claimedStageIds: [STAGE_ID] } });

    // A reload starts the world with the save's claims, so the stage's clear pays nothing the second time
    const second = setUpTrials({ claimedStageIds: new Set(save.characterTrials.claimedStageIds) });
    await second.enterTrial(trial, RETURN_POSE);
    second.stepTrial(TIMED_OUT_STEP);

    expect(second.trialClaimedStageIds.value).toStrictEqual(new Set([STAGE_ID]));
    expect(second.worldSessionStore.wallet).toStrictEqual(EMPTY_WALLET);
  });

  test("a trial's end returns the player to the pose it was entered from", async () => {
    expect.hasAssertions();

    const { enterTrial, stepTrial, trials } = setUpTrials();
    await enterTrial(takeOne(trials.value), RETURN_POSE);

    expect(stepTrial({ deltaMilliseconds: 1, isPartyDown: false, isPlaying: true })).toBeUndefined();
    expect(stepTrial(TIMED_OUT_STEP)).toStrictEqual(RETURN_POSE);
  });

  test("a party down returns the player to the pose it was entered from too", async () => {
    expect.hasAssertions();

    const { enterTrial, stepTrial, trials } = setUpTrials();
    await enterTrial(takeOne(trials.value), RETURN_POSE);

    expect(stepTrial({ deltaMilliseconds: 0, isPartyDown: true, isPlaying: false })).toStrictEqual(RETURN_POSE);
  });

  test("a trial's countdown reads the seconds its clock has left", async () => {
    expect.hasAssertions();

    const { enterTrial, stepTrial, trials, trialSecondsRemaining } = setUpTrials();
    await enterTrial(takeOne(trials.value), RETURN_POSE);

    expect(trialSecondsRemaining.value).toBe(TRIAL_PROVISIONAL_TIME_LIMIT_MILLISECONDS / 1000);

    stepTrial({ deltaMilliseconds: 1500, isPartyDown: false, isPlaying: true });

    expect(trialSecondsRemaining.value).toBe(TRIAL_PROVISIONAL_TIME_LIMIT_MILLISECONDS / 1000 - 1);

    stepTrial(TIMED_OUT_STEP);

    expect(trialSecondsRemaining.value).toBeUndefined();
  });

  test("a trial whose kit arrives after its session has stopped enters nothing", async () => {
    expect.hasAssertions();

    const kitRead = Promise.withResolvers<Map<number, Kit>>();
    vi.mocked(readCharacterKits).mockReturnValueOnce(kitRead.promise);
    const { enterTrial, playerRoster, trialArena, trials, worldSessionStore } = setUpTrials();
    const entered = enterTrial(takeOne(trials.value), RETURN_POSE);

    worldSessionStore.stop();
    kitRead.resolve(new Map([[CHARACTER_ID, TRIAL_KIT]]));

    await expect(entered).resolves.toBe(false);
    expect(trialArena.value).toBeUndefined();
    expect(playerRoster.value).toBeUndefined();
  });

  test("a session that starts clears the trial an earlier session entered", async () => {
    expect.hasAssertions();

    const { enterTrial, trialArena, trials } = setUpTrials();
    await enterTrial(takeOne(trials.value), RETURN_POSE);
    const worldTrialsStore = useWorldTrialsStore();
    const { start } = worldTrialsStore;

    start({ characterBody: new Object3D(), claimedStageIds: new Set<number>() });

    expect(trialArena.value).toBeUndefined();
  });
});
