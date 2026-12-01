import { GcgCardKind } from "#src/models/gcg/GcgCardKind";
import { GcgCostKind } from "#src/models/gcg/GcgCostKind";
import { GcgSkillKind } from "#src/models/gcg/GcgSkillKind";
import { GcgWeaponKind } from "#src/models/gcg/GcgWeaponKind";
import { Element } from "#src/models/shared/Element";
import { z } from "zod";

// One line of a cost as a deck slice writes it: dice of an element, or a Matching, Unaligned or energy cost with no
// Element
const gcgDeckCostSchema = z.union([
  z.object({ count: z.int().positive(), element: z.enum(Element), kind: z.literal(GcgCostKind.Dice) }),
  z.object({
    count: z.int().positive(),
    kind: z.enum([GcgCostKind.Energy, GcgCostKind.Matching, GcgCostKind.Unaligned]),
  }),
]);
// A deck's slice, written from the game's tables and checked against its shapes before a duel reads it
export const gcgDeckSchema = z.object({
  cardIds: z.array(z.int().positive()),
  cards: z.array(
    z.object({
      costs: z.array(gcgDeckCostSchema),
      descriptionTextId: z.int().positive(),
      effects: z.array(z.string()),
      id: z.int().positive(),
      isCompanion: z.boolean().optional(),
      isLocation: z.boolean(),
      kind: z.enum(GcgCardKind),
      nameTextId: z.int().positive(),
      weapon: z.enum(GcgWeaponKind).optional(),
    }),
  ),
  characterIds: z.array(z.int().positive()),
  characters: z.array(
    z.object({
      descriptionTextId: z.int().positive(),
      element: z.enum(Element),
      hp: z.int().positive(),
      id: z.int().positive(),
      maxEnergy: z.int().nonnegative(),
      nameTextId: z.int().positive(),
      nation: z.string().optional(),
      skills: z.array(
        z.object({
          costs: z.array(gcgDeckCostSchema),
          effect: z.string(),
          energyGain: z.int().nonnegative(),
          id: z.int().positive(),
          kind: z.enum(GcgSkillKind),
        }),
      ),
      weapon: z.enum(GcgWeaponKind),
    }),
  ),
});
