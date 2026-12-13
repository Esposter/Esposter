import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { Trial } from "#src/models/trial/Trial";
import type { TrialArena } from "#src/models/world/TrialArena";
import type { TrialRoster } from "#src/models/world/TrialRoster";
import type { WorldChallengeStep } from "#src/models/world/WorldChallengeStep";
import type { WorldJumpPose } from "#src/models/world/WorldJumpPose";
import type { Object3D } from "three";

import { DomainChallengeOutcome } from "#src/models/domains/DomainChallengeOutcome";
import { PartyDownClaimOrder } from "#src/models/world/PartyDownClaimOrder";
import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import { getPlayedTalentLevels } from "#src/services/character/getPlayedTalentLevels";
import { computeDomainChallengeElapsed } from "#src/services/domains/computeDomainChallengeElapsed";
import { computeDomainScenePose } from "#src/services/domains/computeDomainScenePose";
import { resolveDomainChallenge } from "#src/services/domains/resolveDomainChallenge";
import { readCharacterKits } from "#src/services/kit/readCharacterKits";
import { computeStandingPose } from "#src/services/map/computeStandingPose";
import { createParty } from "#src/services/party/createParty";
import { replaceWorldParty } from "#src/services/party/replaceWorldParty";
import { toCharacterTrialSave } from "#src/services/save/toCharacterTrialSave";
import { claimTrialStageReward } from "#src/services/trial/claimTrialStageReward";
import { TRIAL_PROVISIONAL_TIME_LIMIT_MILLISECONDS } from "#src/services/trial/constants";
import { createTrialCharacter } from "#src/services/trial/createTrialCharacter";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldFrameStore } from "#src/store/session/frame";
import { useWorldPartyDownStore } from "#src/store/session/partyDown";
import { useWorldRecordsStore } from "#src/store/session/records";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { useWorldGroundStore } from "#src/store/world/ground";
import { useWorldMapStore } from "#src/store/world/map";
import { MILLISECONDS_PER_SECOND } from "@esposter/shared";
import { defineStore } from "pinia";
import { computed, shallowRef } from "vue";

// The character trials on the world: a trial entered in place of the player's roster with its party Member alone and no
// Enemies, and its clock stepped each frame. The arena's clock is the only clear there is, so its end pays The stage's
// `first-clear` reward once (PROVISIONAL, until the design names the rule). A party down ends the arena with no Reward,
// And either end gives the player's roster back as it was. The session starts it with the save's claims and the body
// The trial's pose is read from, and stops it as it unmounts
export const useWorldTrialsStore = defineStore("world/trials", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register: registerSave } = worldSaveStore;
  const worldPartyStore = useWorldPartyStore();
  const { party } = worldPartyStore;
  const worldGroundStore = useWorldGroundStore();
  const { getGroundHeight } = worldGroundStore;
  const worldFrameStore = useWorldFrameStore();
  const { register } = worldFrameStore;
  const worldPartyDownStore = useWorldPartyDownStore();
  const { register: registerPartyDown } = worldPartyDownStore;
  const worldMapStore = useWorldMapStore();
  const { jumpTo } = worldMapStore;
  const worldRecordsStore = useWorldRecordsStore();
  const worldScreenStore = useWorldScreenStore();
  const { checkIsWorldInPlay, closeScreen } = worldScreenStore;
  const worldSessionStore = useWorldSessionStore();
  const { runInSession, setInventory, setWallet } = worldSessionStore;
  const worldTablesStore = useWorldTablesStore();
  // The body the trial's pose is read from
  let characterBody: Object3D | undefined;
  // The stages whose first clear has paid, which the save keeps: the ones the save held when the world loaded, and each
  // First Clear since
  const trialClaimedStageIds = shallowRef<ReadonlySet<number>>(new Set());
  const trialArena = shallowRef<TrialArena>();
  // The player's roster while a trial holds its place, which the save keeps in the trial's stead and the trial's end
  // Restores
  const playerRoster = shallowRef<TrialRoster>();
  // The seconds the arena's clock has left, rounded up so the last second shows until the clock runs out, none while no
  // Trial Is entered
  const trialSecondsRemaining = computed(() =>
    trialArena.value
      ? Math.ceil((TRIAL_PROVISIONAL_TIME_LIMIT_MILLISECONDS - trialArena.value.elapsedMilliseconds) / 1000)
      : undefined,
  );
  // The trials the banners can offer, each as the character it tries, the level it fights at and its trial id
  const trials = computed<Trial[]>(() =>
    Object.values(worldRecordsStore.records.characterTrials?.avatars ?? {}).map(
      ({ characterId, level, trialAvatarId }) => ({ characterId, level, trialId: trialAvatarId }),
    ),
  );
  // A trial entered in place of the player's roster, on the first stage its trial id names, and the pose the player was
  // At is kept to go back to. Its party member's kit is read at the talents it plays with no constellations, since a
  // Trial's build has none, and the kit replaces the player's kits for the Fight. A trial whose tables are not read,
  // Whose stage is not named, whose character has no build or whose kit is not read does not enter, and an arena
  // Already entered is not entered again. Resolves whether the trial entered
  const enterTrial = async (trial: Trial, returnPose: WorldJumpPose): Promise<boolean> => {
    const tables = worldRecordsStore.records.characterTrials;
    if (!tables || trialArena.value) return false;
    const stage = Object.values(tables.stages).find(({ trialAvatarId }) => trialAvatarId === trial.trialId);
    const character = createTrialCharacter(trial, tables, {
      artifactRarityDataMap: worldTablesStore.artifactRarityDataMap,
      characterDataMap: worldTablesStore.statTables.characterDataMap,
      weaponDataMap: worldTablesStore.statTables.weaponDataMap,
    });
    if (!stage || !character) return false;
    // The trial enters only if its session still runs when the kit arrives. A trial entered while its kit was read
    // Is not entered again, so the roster is held once
    let isEntered = false;
    await runInSession(
      () =>
        readCharacterKits(
          worldTablesStore.gameDataBaseUrl,
          new Map([[character.id, getPlayedTalentLevels(character, [])]]),
        ),
      (kits) => {
        if (trialArena.value) return;
        playerRoster.value = {
          characterIdKitMap: worldPartyStore.characterIdKitMap,
          characters: worldPartyStore.characters,
          party: { ...party },
        };
        worldPartyStore.characters = [character];
        replaceWorldParty(party, createParty([character.id]));
        worldPartyStore.characterIdKitMap = kits;
        trialArena.value = { character, elapsedMilliseconds: 0, returnPose, stageId: stage.id };
        isEntered = true;
      },
    );
    return isEntered;
  };
  // The player's roster held for the trial is given back in place, so the party the world holds is the one it held
  // Before
  const restorePlayerRoster = () => {
    const roster = playerRoster.value;
    if (!roster) return;
    worldPartyStore.characters = roster.characters;
    Object.assign(party, roster.party);
    worldPartyStore.characterIdKitMap = roster.characterIdKitMap;
    playerRoster.value = undefined;
  };
  // A trial's first clear pays its stage's reward into the bag and the wallet and records the claim. A later clear pays
  // Nothing, And a bag with no room for the reward records nothing, and the console names it
  const clearTrial = (stageId: number) => {
    const tables = worldRecordsStore.records.characterTrials;
    if (!tables || trialClaimedStageIds.value.has(stageId)) return;
    const claim = claimTrialStageReward(
      stageId,
      tables,
      trialClaimedStageIds.value,
      worldSessionStore.inventory,
      worldSessionStore.wallet,
      worldTablesStore.nameText,
      worldTablesStore.materialDataMap,
      worldTablesStore.itemRooms,
    );
    if (!claim) {
      console.error(`the bag has no room for trial stage ${stageId}'s reward, so its clear is not recorded`);
      return;
    }
    setInventory(claim.inventory);
    setWallet(claim.wallet);
    trialClaimedStageIds.value = claim.claimedStageIds;
  };
  // The arena's clock, stepped each frame and when the party falls. The clock counts only while the world is open. When
  // It runs Out the trial is cleared, and its first clear pays once (PROVISIONAL). Either end gives the player's roster
  // Back and returns The pose the player was at when the trial was entered, which the world jumps them to; none while
  // The trial runs on
  const stepTrial = ({ deltaMilliseconds, isPartyDown, isPlaying }: WorldChallengeStep): undefined | WorldJumpPose => {
    const arena = trialArena.value;
    if (!arena) return undefined;
    const elapsedMilliseconds = computeDomainChallengeElapsed(arena.elapsedMilliseconds, deltaMilliseconds, isPlaying);
    const outcome = resolveDomainChallenge(
      {
        defeats: 0,
        defeatTarget: Number.POSITIVE_INFINITY,
        elapsedMilliseconds,
        timeLimitMilliseconds: TRIAL_PROVISIONAL_TIME_LIMIT_MILLISECONDS,
      },
      { isPartyDown },
    );
    if (outcome === DomainChallengeOutcome.Running) {
      trialArena.value = { ...arena, elapsedMilliseconds };
      return undefined;
    }
    trialArena.value = undefined;
    restorePlayerRoster();
    if (outcome === DomainChallengeOutcome.TimedOut) clearTrial(arena.stageId);
    return arena.returnPose;
  };
  // A party's fall ends the arena, as a fall the clock is stepped with, and the player is jumped back to the pose the
  // Trial was entered from. A fall with no arena entered is not this claim's, so the next claim is asked
  const partyDownClaim = () => {
    if (!trialArena.value) return false;
    const returnPose = stepTrial({ deltaMilliseconds: 0, isPartyDown: true, isPlaying: false });
    if (returnPose) jumpTo(returnPose);
    return true;
  };
  // A banner's trial, opened from the Wish screen: the trial takes the player's roster and the world opens on its
  // `stand-in` arena, East of where the player stands (PROVISIONAL until the trial's scene is read)
  const openTrial = async (trial: Trial) => {
    if (!characterBody) return;
    const returnPose = computeStandingPose(
      { position: characterBody.position, yaw: characterBody.rotation.y },
      getGroundHeight(characterBody.position.x, characterBody.position.z),
    );
    if (!(await enterTrial(trial, returnPose))) return;
    closeScreen();
    jumpTo(
      computeDomainScenePose({
        heightOffset: 0,
        position: { x: characterBody.position.x, z: characterBody.position.z },
        rotation: characterBody.rotation.y,
      }),
    );
  };
  // The save's claims, and the body and the stats a trial reads, as the session starts. The arena's clock steps on the
  // Frame from here, and the trial is cleared off the frame once the session has stopped
  const start = ({
    characterBody: nextCharacterBody,
    claimedStageIds,
  }: {
    characterBody: Object3D;
    claimedStageIds: ReadonlySet<number>;
  }) => {
    characterBody = nextCharacterBody;
    trialArena.value = undefined;
    playerRoster.value = undefined;
    trialClaimedStageIds.value = claimedStageIds;
    register(WorldFrameSlot.Trial, ({ delta }) => {
      const returnPose = stepTrial({
        deltaMilliseconds: delta * MILLISECONDS_PER_SECOND,
        isPartyDown: false,
        isPlaying: checkIsWorldInPlay(),
      });
      if (returnPose) jumpTo(returnPose);
    });
    registerPartyDown(PartyDownClaimOrder.Trial, partyDownClaim);
  };
  const stop = () => {
    characterBody = undefined;
    trialArena.value = undefined;
    playerRoster.value = undefined;
    trialClaimedStageIds.value = new Set();
  };
  // The claims the save keeps, as the save's character trials
  const toSave = (): Pick<GenshinSave, "characterTrials"> => ({
    characterTrials: toCharacterTrialSave(trialClaimedStageIds.value),
  });

  registerSave(toSave);
  return {
    enterTrial,
    openTrial,
    playerRoster,
    start,
    stepTrial,
    stop,
    toSave,
    trialArena,
    trialClaimedStageIds,
    trials,
    trialSecondsRemaining,
  };
});
