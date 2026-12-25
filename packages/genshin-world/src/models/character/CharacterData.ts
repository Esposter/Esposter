import type { AttributeLine } from "#src/models/character/AttributeLine";
import type { CharacterAscensionPhase } from "#src/models/character/CharacterAscensionPhase";
import type { GrowAttribute } from "#src/models/character/GrowAttribute";

import { attributeLineSchema } from "#src/models/character/AttributeLine";
import { BodyType } from "#src/models/character/BodyType";
import { characterAscensionPhaseSchema } from "#src/models/character/CharacterAscensionPhase";
import { growAttributeSchema } from "#src/models/character/GrowAttribute";
import { Element } from "#src/models/shared/Element";
import { RegionId } from "#src/models/shared/RegionId";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { MAX_RARITY } from "#src/services/shared/constants";
import { z } from "zod";

// A character of the game's roster as its tables hold it, by the game's own id: its name by text id; its element, which
// The Traveler has none of until they resonate with a statue; the kind of weapon it wields and the one it comes with;
// Its rarity in stars; the catalogue region its association names, none for one that names no nation; its body; the
// Attributes that grow with its level, its ascension phases, and the attributes every level of it starts with
export interface CharacterData {
  ascensionPhases: CharacterAscensionPhase[];
  attributeLines: AttributeLine[];
  bodyType: BodyType;
  element?: Element | undefined;
  growAttributes: GrowAttribute[];
  id: number;
  initialWeaponId: number;
  nameTextId: string;
  rarity: number;
  regionId?: RegionId | undefined;
  weaponType: WeaponType;
}

export const characterDataSchema = z.object({
  ascensionPhases: z.array(characterAscensionPhaseSchema).min(1),
  attributeLines: z.array(attributeLineSchema),
  bodyType: z.enum(BodyType),
  element: z.enum(Element).optional(),
  growAttributes: z.array(growAttributeSchema),
  id: z.int().positive(),
  initialWeaponId: z.int().positive(),
  nameTextId: z.string().min(1),
  rarity: z.int().min(1).max(MAX_RARITY),
  regionId: z.enum(RegionId).optional(),
  weaponType: z.enum(WeaponType),
}) satisfies z.ZodType<CharacterData>;
