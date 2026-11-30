import { GcgPhase } from "#src/models/gcg/GcgPhase";
import { GameTextKey } from "genshin-text";

// Each phase the duel's band names by its word in the game's text. The Ended phase names a winner, so it is left out
export const GcgPhaseGameTextKeyMap = {
  [GcgPhase.Action]: GameTextKey.GcgActionPhase,
  [GcgPhase.Preparation]: GameTextKey.GcgStartingHand,
  [GcgPhase.Roll]: GameTextKey.GcgRollPhase,
};
