import type { KitBehaviour } from "#src/models/kit/KitBehaviour";

import { KitEventKind } from "#src/models/kit/KitEventKind";
import { checkIsElectroReaction } from "#src/services/kit/characters/fischl/checkIsElectroReaction";
import { CONSTELLATION_1 } from "#src/services/kit/constants";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { gainPartyMemberEnergy } from "#src/services/party/gainPartyMemberEnergy";

export const ALYOSHA_CHARACTER_ID = 10_000_148;
const CONSTELLATION_1_ENERGY = 15;
const CONSTELLATION_1_ICD_ID = "alyosha-c1-icd";
const CONSTELLATION_1_ICD_SECONDS = 18;
// Alyosha's behaviour: her Constellation 1 alone, since her four strikes, charged attack, plunges and Thunderbolt
// Strike's Tap are her record's alone. Hunter's Advance's field and Tugarin hits are not built, nor is the hold of
// Thunderbolt Strike, so her burst deals no hit yet, and her record's hitmarks and areas are provisional, borrowed from
// Donors' records. Constellation 2 extends Hunter's Advance and has Tugarin's attacks apply Hunter's Mark,
// Constellation 4 has them restore Alyosha's ATK as HP, and Constellation 6 stacks Hunter's Precision from the Mark:
// Each waits on Tugarin, whose attacks the burst's unbuilt field does not yet make, and on Hunter's Mark, which the
// Burst does not apply
export const createAlyoshaKitBehaviour = (): KitBehaviour => ({
  // Constellation 1, Frostvale Thunderclap: an Electro-related reaction a nearby party member triggers gives Alyosha 15
  // Energy, once every 18 seconds
  onKitEvent: (event, { kitEffectState, party }, combatant) => {
    if (
      combatant.constellationCount < CONSTELLATION_1 ||
      event.kind !== KitEventKind.ReactionTriggered ||
      event.striker.characterId === combatant.characterId ||
      !event.reactions.some((reaction) => checkIsElectroReaction(reaction)) ||
      !startKitCooldown(kitEffectState, combatant.characterId, CONSTELLATION_1_ICD_ID, CONSTELLATION_1_ICD_SECONDS)
    )
      return;
    gainPartyMemberEnergy(party, combatant, CONSTELLATION_1_ENERGY);
  },
});
