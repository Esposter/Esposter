import type { Combatant } from "#src/models/kit/Combatant";
import type { KitBuff } from "#src/models/kit/KitBuff";
import type { KitContext } from "#src/models/kit/KitContext";

import { Attribute } from "#src/models/character/Attribute";
import {
  ASCENSION_1_AMOUNT,
  ASCENSION_1_SOURCE,
  CONSTELLATION_4_ICD_ID,
  CONSTELLATION_4_ICD_SECONDS,
  CONSTELLATION_4_ID,
  CONSTELLATION_4_SECONDS,
  CONSTELLATION_4_STACKS,
  SKILL_BUFF_SOURCE,
} from "#src/services/kit/characters/nicole/constants";
import { startC2Ticker } from "#src/services/kit/characters/nicole/startC2Ticker";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { getDeployedCharacterIds } from "#src/services/party/getDeployedCharacterIds";

// Upgrades a member's ascension buff for the seconds given, or, when none is given, for as long as her skill's buff on
// The Member stands, and never longer than that skill's buff. A repeat upgrade restarts the buff rather than stacking
// It, as Gcsim's mod with the same key does
export const upgradeAscensionBuff = (
  context: KitContext,
  nicole: Combatant,
  characterId: number,
  secondConstellation: number,
  fourthConstellation: number,
  sixthConstellation: number,
  seconds = Infinity,
): void => {
  const { kitEffectState, party } = context;
  const skillBuff = kitEffectState.effects.find(
    (effect): effect is KitBuff =>
      effect.kind === KitEffectKind.Buff && effect.characterId === characterId && effect.source === SKILL_BUFF_SOURCE,
  );
  const buffSeconds = Math.min(seconds, skillBuff?.secondsRemaining ?? 0);
  if (buffSeconds <= 0) return;
  buffKitMember(kitEffectState, characterId, {
    amount: ASCENSION_1_AMOUNT,
    attribute: Attribute.Attack,
    secondsRemaining: buffSeconds,
    source: ASCENSION_1_SOURCE,
  });
  if (nicole.constellationCount >= secondConstellation)
    startC2Ticker(kitEffectState, nicole.characterId, characterId, buffSeconds);
  if (
    nicole.constellationCount >= fourthConstellation &&
    startKitCooldown(kitEffectState, characterId, CONSTELLATION_4_ICD_ID, CONSTELLATION_4_ICD_SECONDS)
  )
    addKitStatus(kitEffectState, characterId, {
      id: CONSTELLATION_4_ID,
      secondsRemaining: CONSTELLATION_4_SECONDS,
      stacks: CONSTELLATION_4_STACKS,
    });
  // Her sixth constellation upgrades each other deployed member with her own upgrade, as gcsim's c6OnUpgrade does
  if (characterId === nicole.characterId && nicole.constellationCount >= sixthConstellation)
    for (const memberId of getDeployedCharacterIds(party))
      if (memberId !== nicole.characterId)
        upgradeAscensionBuff(context, nicole, memberId, secondConstellation, fourthConstellation, sixthConstellation);
};
