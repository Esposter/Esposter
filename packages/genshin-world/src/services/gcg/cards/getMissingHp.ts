import type { GcgCharacterState } from "#src/models/gcg/GcgCharacterState";

export const getMissingHp = (character: GcgCharacterState): number => character.character.hp - character.hp;
