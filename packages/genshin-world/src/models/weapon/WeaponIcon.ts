import { z } from "zod";

// A weapon's icon as the few flat regions it is drawn from, one over another: the first is its whole outline. Its
// Colours are the weapon's own fitted shape's, and no texel of the game's icon is held
export interface WeaponIcon {
  regions: WeaponIconRegion[];
}
// One flat colour of a weapon's icon, a packed sRGB hex, and the loops round where it lies, each point in the icon's
// Own unit square with y up. A hole runs the other way round from the loop it is in
export interface WeaponIconRegion {
  color: number;
  loops: [number, number][][];
}

export const weaponIconSchema = z.object({
  regions: z.array(z.object({ color: z.number(), loops: z.array(z.array(z.tuple([z.number(), z.number()]))) })),
}) satisfies z.ZodType<WeaponIcon>;
