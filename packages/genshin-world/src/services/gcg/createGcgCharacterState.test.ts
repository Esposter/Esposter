import type { GcgCharacter } from "#src/models/gcg/GcgCharacter";
import type { GcgCharacterState } from "#src/models/gcg/GcgCharacterState";
import type { SetFieldType } from "type-fest";

import { GcgAura } from "#src/models/gcg/GcgAura";
import { GcgWeaponKind } from "#src/models/gcg/GcgWeaponKind";
import { Element } from "#src/models/shared/Element";
import { describe } from "vitest";

// A character in one duel for a suite to read: a Hydro character of 10 HP and 3 maximum energy.
// It has no skills, equipment, statuses, shield, energy or Frozen status.
// The overrides replace those values, and a character's own fields are given inside the character they name.
export const createGcgCharacterState = (
  overrides: Partial<SetFieldType<GcgCharacterState, "character", Partial<GcgCharacter>>> = {},
): GcgCharacterState => {
  const { character, ...state } = overrides;
  return {
    aura: GcgAura.None,
    character: {
      descriptionTextId: 2,
      element: Element.Hydro,
      hp: 10,
      id: 1,
      maxEnergy: 3,
      nameTextId: 1,
      skills: [],
      weapon: GcgWeaponKind.None,
      ...character,
    },
    energy: 0,
    equipments: [],
    hp: 10,
    isFrozen: false,
    shield: 0,
    statuses: [],
    ...state,
  };
};

describe.todo("createGcgCharacterState");
