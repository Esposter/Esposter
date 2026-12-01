import { HEXEREI_CHARACTER_IDS } from "#src/services/kit/constants";

// The number of the given team's members that are Hexerei characters, counted by their ids alone
export const countKitHexereiMembers = (characterIds: Iterable<number>): number => {
  let count = 0;
  for (const characterId of characterIds) if (HEXEREI_CHARACTER_IDS.has(characterId)) count++;
  return count;
};
