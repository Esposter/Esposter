import type { StatueStack } from "genshin-engine";

import { statueStackSchema } from "#src/models/statue/statueStackSchema";
import { z } from "zod";

// A held weapon's shape as its fit traced it: the statue kit's stacks, in the frame of the weapon's own mesh
export interface WeaponShape {
  stacks: StatueStack[];
}

export const weaponShapeSchema = z.object({
  stacks: z.array(statueStackSchema).min(1),
}) satisfies z.ZodType<WeaponShape>;
