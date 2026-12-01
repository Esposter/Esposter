import type { Reaction } from "#src/models/combat/Reaction";
import type { GroundPoint } from "genshin-engine";

import { ReactionType } from "#src/models/combat/ReactionType";
import { Element } from "#src/models/shared/Element";

// The seconds a Stardread shockwave waits after it fires before it may fire again
export const STARDREAD_COOLDOWN_SECONDS = 2;
// The name text hash of the blessing the period from 16 October 2026 gives, the Stardread Moon, which picks this module
export const STARDREAD_NAME_TEXT_HASH = 1867767671;
// https://genshin-impact.fandom.com/wiki/Spiral_Abyss/Blessing_of_the_Abyssal_Moon/2026-10-16
// The Stardread Moon's blessing, as the wiki's page for the period from 16 October 2026 gives it: a shockwave of True
// DMG at an opponent's position when a character triggers Superconduct, Cryo Swirl, Frozen or Shatter on it, at most
// Once every two seconds. The Stellar-Conduct and Stellar Swirl the page also names are not reactions the engine holds,
// So they do not trigger it, and the shockwave's damage is in no source read, so this decides when the shockwave fires
// And where, not what it deals. It returns the seconds the next shockwave may fire from, and the position of the one
// That fired, if one did
export const applyStardreadShockwave = (
  readySeconds: number,
  reactions: readonly Reaction[],
  position: GroundPoint,
  seconds: number,
): { readySeconds: number; shockwavePosition?: GroundPoint } => {
  const isTriggered = reactions.some(
    ({ element, reactionType }) =>
      reactionType === ReactionType.Superconduct ||
      reactionType === ReactionType.Frozen ||
      reactionType === ReactionType.Shattered ||
      (reactionType === ReactionType.Swirl && element === Element.Cryo),
  );
  if (!isTriggered || seconds < readySeconds) return { readySeconds };
  else return { readySeconds: seconds + STARDREAD_COOLDOWN_SECONDS, shockwavePosition: position };
};
