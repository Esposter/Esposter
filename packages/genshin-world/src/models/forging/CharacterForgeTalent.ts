import type { ForgeTalent } from "#src/models/forging/ForgeTalent";

import { ForgeTalentKind } from "#src/models/forging/ForgeTalentKind";
import { z } from "zod";

// A character's forging talent as the published forging talents record holds it, by the character's id
export interface CharacterForgeTalent extends ForgeTalent {
  characterId: number;
}

export const characterForgeTalentSchema = z.object({
  characterId: z.int().positive(),
  forgeType: z.int().positive(),
  kind: z.enum(ForgeTalentKind),
  ratio: z.number().positive(),
}) satisfies z.ZodType<CharacterForgeTalent>;
