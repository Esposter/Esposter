import type { Halo } from "#src/models/atmosphere/Halo";
import type { HaloMaterial } from "#src/models/atmosphere/HaloMaterial";

// The halos of one kind
export interface HaloGroup {
  halos: readonly Halo[];
  material: HaloMaterial;
}
