import type { Loft } from "#src/models/kits/architecture/Loft";
import type { BufferGeometry } from "three";

import { computeLoftSurface } from "#src/kits/architecture/computeLoftSurface";
import { createLoftSurfaceGeometry } from "#src/kits/architecture/createLoftSurfaceGeometry";

// A part, such as a building's or a cliff, as the lofts it is built of, in one geometry, each loft in its own colour
export const createLoftsGeometry = (lofts: readonly Loft[]): BufferGeometry =>
  createLoftSurfaceGeometry(computeLoftSurface(lofts));
