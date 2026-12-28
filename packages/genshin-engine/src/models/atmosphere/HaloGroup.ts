import type { Halo } from "#src/models/atmosphere/Halo";
import type { HaloMaterial } from "#src/models/atmosphere/HaloMaterial";

// The discs of one kind, which are drawn together
export interface HaloGroup {
  halos: readonly Halo[];
  material: HaloMaterial;
}
