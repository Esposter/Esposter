import type { LitPlace } from "#src/models/genshinAssets/fit/LitPlace";
import type { Halo } from "genshin-engine";

import { computeMeanVector } from "#src/services/shared/computeMeanVector";
import { mapVector } from "#src/services/shared/mapVector";
import { HALO_RADIUS } from "genshin-engine";
import { Color } from "three";

const WHITE = 0xffffff;
// Provisional: how wide in metres a disc is past which it is lit air rather than a lamp's own light, set by eye against
// Everfrozen Earth's reference
const MAX_LAMP_RADIUS = 100;
// The colour of a halo, that of the light its lit parts give off at its brightest channel's full: the mean of those the
// Disc reaches, or the nearest one's where it reaches none, and white in a region with no lit part. Lit air has none of
// Its own
export const computeHaloColor = (
  { position: [x, y, z], scale }: Pick<Halo, "position" | "scale">,
  litPlaces: readonly LitPlace[],
): number | undefined => {
  const radius = HALO_RADIUS * Math.max(scale[0], scale[1]);
  if (radius > MAX_LAMP_RADIUS) return undefined;
  const distances = litPlaces.map(({ position }) => Math.hypot(position[0] - x, position[1] - y, position[2] - z));
  const reach = Math.max(radius, Math.min(...distances));
  const glows = litPlaces.filter((_place, index) => (distances[index] ?? 0) <= reach).map(({ glow }) => glow);
  if (glows.length === 0) return WHITE;
  const mean = computeMeanVector(glows);
  const brightest = Math.max(...mean);
  return new Color().setRGB(...mapVector((channel) => mean[channel] / brightest)).getHex();
};
