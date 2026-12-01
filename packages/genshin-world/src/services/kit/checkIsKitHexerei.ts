import { HEXEREI_CHARACTER_IDS } from "#src/services/kit/constants";

// Whether a character is Hexerei, as the set in constants flags it
export const checkIsKitHexerei = (characterId: number): boolean => HEXEREI_CHARACTER_IDS.has(characterId);
