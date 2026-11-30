import type { Expedition } from "#src/models/expedition/Expedition";

// The expeditions with one character's taken off the list: a recall takes it before its time is out and forfeits its
// Reward, and a claim takes it once the reward is given. A character not away leaves the list as it is
export const removeExpedition = (expeditions: readonly Expedition[], characterId: number): Expedition[] =>
  expeditions.filter((expedition) => expedition.characterId !== characterId);
