import type { Passive } from "#src/models/character/Passive";

import { CombatTalent } from "#src/models/character/CombatTalent";
import { passiveSchema } from "#src/models/character/Passive";
import { z } from "zod";

// A character's talents as the game's tables hold them, by its id.
// Each combat talent's proud skill group is read off its own form's skill set.
// Each one's name text id is read off the same set's skill, and a talent whose skill names no text has no entry there.
// The passives are the ones its skill depot opens.
export interface CharacterTalentKit {
  characterId: number;
  passives: Passive[];
  talentGroupIds: Record<CombatTalent, number>;
  talentNames: Partial<Record<CombatTalent, { nameTextId: string }>>;
}

export const characterTalentKitSchema = z.object({
  characterId: z.int().positive(),
  passives: z.array(passiveSchema),
  talentGroupIds: z.record(z.enum(CombatTalent), z.int().positive()),
  talentNames: z.partialRecord(z.enum(CombatTalent), z.object({ nameTextId: z.string().min(1) })),
}) satisfies z.ZodType<CharacterTalentKit>;
