import { GcgActionResult } from "#src/models/gcg/GcgActionResult";
import { GameTextKey } from "genshin-text";

// Each reason the duel refuses an action by the notice the game shows for it
export const GcgActionRefusalGameTextKeyMap = {
  [GcgActionResult.EnergyShort]: GameTextKey.GcgActionRefusedEnergy,
  [GcgActionResult.Frozen]: GameTextKey.GcgActionRefusedCharacterFrozen,
  [GcgActionResult.ReplacementPending]: GameTextKey.GcgChooseActiveCharacter,
  [GcgActionResult.Unavailable]: GameTextKey.GcgActionRefusedNotAllowed,
  [GcgActionResult.Unpayable]: GameTextKey.GcgActionRefusedDice,
  [GcgActionResult.WrongPhase]: GameTextKey.GcgActionRefusedPhase,
  [GcgActionResult.WrongSide]: GameTextKey.GcgActionRefusedNotYourTurn,
} as const satisfies Record<Exclude<GcgActionResult, typeof GcgActionResult.Done>, GameTextKey>;
