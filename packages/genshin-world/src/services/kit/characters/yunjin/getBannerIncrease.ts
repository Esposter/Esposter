import type { Combatant } from "#src/models/kit/Combatant";
import type { Party } from "#src/models/party/Party";

import { BANNER_DEFENSE_SHARE } from "#src/services/kit/characters/yunjin/constants";
import { getAscension4DefenseShare } from "#src/services/kit/characters/yunjin/getAscension4DefenseShare";

// The banner's flat base damage on a normal attack, its share of Yun Jin's DEF with Ascension 4's share on top
export const getBannerIncrease = (
  banner: Combatant,
  party: Party,
  characterIdCombatantMap: ReadonlyMap<number, Combatant>,
): number =>
  (BANNER_DEFENSE_SHARE + getAscension4DefenseShare(banner, party, characterIdCombatantMap)) *
  banner.attributes.defense;
