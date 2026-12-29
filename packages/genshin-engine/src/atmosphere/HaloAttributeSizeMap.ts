import { HaloAttribute } from "#src/models/atmosphere/HaloAttribute";

// How many numbers each attribute of a halo's corner holds
export const HaloAttributeSizeMap: Readonly<Record<HaloAttribute, number>> = {
  [HaloAttribute.Beam]: 4,
  [HaloAttribute.Color]: 4,
  [HaloAttribute.Corner]: 2,
  [HaloAttribute.Fade]: 4,
  [HaloAttribute.FarFade]: 2,
  [HaloAttribute.Kind]: 3,
  [HaloAttribute.Position]: 3,
  [HaloAttribute.Right]: 3,
  [HaloAttribute.Softness]: 4,
  [HaloAttribute.StreakScale]: 1,
  [HaloAttribute.Up]: 3,
};
