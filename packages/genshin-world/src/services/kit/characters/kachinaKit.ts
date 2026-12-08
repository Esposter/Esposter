import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { ReactionType } from "#src/models/combat/ReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { ASCENSION_4, CONSTELLATION_1 } from "#src/services/kit/constants";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { gainPartyMemberEnergy } from "#src/services/party/gainPartyMemberEnergy";

export const KACHINA_CHARACTER_ID = 10_000_100;
const WEIGHT_OF_STONE_DEFENSE_SHARE = 0.2;
// Constellation 1's Energy and its once-every-5-seconds gate, from the table's paramList
const CONSTELLATION_1_ENERGY = 3;
const CONSTELLATION_1_COOLDOWN_ID = "kachina-constellation-1-energy";
const CONSTELLATION_1_COOLDOWN_SECONDS = 5;
// Kachina's behaviour: her strikes, charged attack, plunges and burst's hit are her record's alone, and from Ascension
// 4 Turbo Twirly's hits add 20% of her DEF. Her skill's Turbo Twirly, her Nightsoul's Blessing and her other passives
// Wait on their hooks, and her record's frames and areas are provisional, read from Xiangling's gcsim hitmarks and the
// Clips' durations Constellation 1's Energy from a shard pickup or a Lunar-Crystallize is built, but its absorb of
// Nearby shards on mounting or dismounting Turbo Twirly is not, as the kit hears no mount or dismount
// Constellation 2 needs Nightsoul points and Turbo Twirly's return, which wait on the Nightsoul hook
// Constellation 4 needs the count of opponents in Turbo Drill Field and the buff it gives the active character
// Constellation 6 needs the active character's shield replaced or destroyed, and its AoE Geo hit, not built: the kit
// Reads a destroyed shield, but gcsim v2.47.2 has no Kachina package for the hit's radius
export const createKachinaKitBehaviour = ({ kit }: KitRecordReader): KitBehaviour => ({
  // Constellation 1: a Crystallize shard any member picks up, or a Lunar-Crystallize any member triggers, gives Kachina
  // 3 Energy once every 5 seconds
  onKitEvent: (event, { kitEffectState, party }, combatant) => {
    const isShardOrLunarCrystallize =
      event.kind === KitEventKind.CrystallizeShardPickedUp ||
      (event.kind === KitEventKind.ReactionTriggered &&
        event.reactions.some(({ reactionType }) => reactionType === ReactionType.LunarCrystallize));
    if (
      combatant.constellationCount < CONSTELLATION_1 ||
      !isShardOrLunarCrystallize ||
      !startKitCooldown(
        kitEffectState,
        combatant.characterId,
        CONSTELLATION_1_COOLDOWN_ID,
        CONSTELLATION_1_COOLDOWN_SECONDS,
      )
    )
      return;
    gainPartyMemberEnergy(party, combatant, CONSTELLATION_1_ENERGY);
  },
  skill: {
    hits: kit.elementalSkill.hits.map(() => ({
      // The Weight of Stone, Kachina's Ascension 4 passive: Turbo Twirly's DMG is increased by 20% of her DEF, as the
      // Passive's text in the game gives it. Her Ascension 1 passive, Mountain Echoes, waits on the Nightsoul
      // Burst of nearby Members, which the kit has no event for
      additiveBaseDamageBonus: ({ ascension, attributes }) =>
        ascension < ASCENSION_4 ? 0 : WEIGHT_OF_STONE_DEFENSE_SHARE * attributes.attributeTotalMap[Attribute.Defense],
    })),
  },
});
