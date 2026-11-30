import type { GcgDuel } from "#src/models/gcg/GcgDuel";

// Whether each character on each side stands before a hit lands, so a settle can tell the characters it defeats
export const listGcgStandingCharacters = (duel: GcgDuel): boolean[][] =>
  duel.sides.map((side) => side.characters.map((character) => character.hp > 0));
