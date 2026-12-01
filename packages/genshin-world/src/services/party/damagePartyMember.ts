import type { FallRefusal } from "#src/models/party/FallRefusal";
import type { Party } from "#src/models/party/Party";
import type { Element } from "#src/models/shared/Element";

import { PARTY_FALL_SECONDS } from "#src/services/party/constants";
import { getDeployedCharacterIds } from "#src/services/party/getDeployedCharacterIds";
import { getPartyMember } from "#src/services/party/getPartyMember";

// Takes a share of a character's Max HP from it, never below none.
// The change is recorded for the kits, with the character whose kit took it as source, or none for an enemy's strike.
// A character whose HP runs out is down and loses its Energy, and if it was on the field, its fall starts.
// After that the player is asked for the next member standing.
// Where a fall refusal holds for the damage, the member is left at the share the refusal keeps.
// Its change is then recorded as refused.
// A character already down takes nothing.
// A change carries the element of the attack that caused it, where the attack has one.
export const damagePartyMember = (
  party: Party,
  characterId: number,
  lostHealthShare: number,
  {
    element,
    fallRefusal,
    sourceCharacterId,
  }: { element?: Element | undefined; fallRefusal?: FallRefusal; sourceCharacterId?: number } = {},
): void => {
  const partyMember = getPartyMember(party, characterId);
  if (partyMember.healthShare === 0 || lostHealthShare <= 0) return;
  const previousHealthShare = partyMember.healthShare;
  const remainingHealthShare = previousHealthShare - lostHealthShare;
  const isFallRefused = remainingHealthShare <= 0 && fallRefusal?.checkIsFallRefused() === true;
  partyMember.healthShare = isFallRefused ? fallRefusal.healthShare : Math.max(0, remainingHealthShare);
  const isFall = partyMember.healthShare === 0;
  party.step.healthChanges.push({
    bondOfLifeShare: 0,
    characterId,
    ...(element === undefined ? {} : { element }),
    healthShare: partyMember.healthShare - previousHealthShare,
    healthShareBefore: previousHealthShare,
    isFallRefused,
    ...(isFall ? { isFall: true } : {}),
    overflowHealthShare: 0,
    ...(sourceCharacterId === undefined ? {} : { sourceCharacterId }),
  });
  if (!isFall) return;
  partyMember.energy = 0;
  if (getDeployedCharacterIds(party)[party.activeIndex] === characterId)
    party.step.fallSecondsRemaining = PARTY_FALL_SECONDS;
};
