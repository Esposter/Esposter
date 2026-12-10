import type { WindriseSurface } from "#src/models/windrise/WindriseSurface";
import type { WindriseSurfaces } from "#src/models/windrise/WindriseSurfaces";

import { WindrisePartFamily } from "#src/models/windrise/WindrisePartFamily";

// A family's surface with one colour, no palette, no detail bands and no parts, for a suite whose scene reads none
const createPlainSurface = (): WindriseSurface => ({
  color: "#ffffff",
  detail: { bands: [], metresPerTexel: 1, variance: 0 },
  palette: [],
  parts: {},
});

// Every family's surface plain, the ground's with no layers, for a suite that reads a family's part only when it has one
export const createWindriseSurfaces = (): WindriseSurfaces => ({
  [WindrisePartFamily.Ground]: { ...createPlainSurface(), layers: {} },
  [WindrisePartFamily.Oak]: createPlainSurface(),
  [WindrisePartFamily.Paving]: createPlainSurface(),
  [WindrisePartFamily.Statue]: createPlainSurface(),
});
