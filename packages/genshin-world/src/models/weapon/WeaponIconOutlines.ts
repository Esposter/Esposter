import { z } from "zod";

// The outline of each weapon's icon as the loops round where it is painted, each point in the icon's own unit square
// With y up, by the weapon's id in the table. Only the outline is held, never a texel of the icon
export type WeaponIconOutlines = Record<string, [number, number][][]>;

export const weaponIconOutlinesSchema = z.record(
  z.string(),
  z.array(z.array(z.tuple([z.number(), z.number()]))),
) satisfies z.ZodType<WeaponIconOutlines>;
