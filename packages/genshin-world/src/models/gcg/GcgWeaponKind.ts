// The weapon kinds a card and a character name, as the dump's weapon tag spells them after its prefix. A character
// That wields no weapon, a monster or a summon, names NONE, which the published decks carry, so the schema parses it
export const GcgWeaponKind = {
  Bow: "BOW",
  Catalyst: "CATALYST",
  Claymore: "CLAYMORE",
  None: "NONE",
  Polearm: "POLE",
  Sword: "SWORD",
} as const;
export type GcgWeaponKind = (typeof GcgWeaponKind)[keyof typeof GcgWeaponKind];
