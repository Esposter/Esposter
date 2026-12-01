import { LUMINANCE_WEIGHTS } from "#src/services/genshinParity/probe/constants";
import { TRAIL_CHANNEL_SPREAD_THRESHOLD, TRAIL_LUMINANCE_THRESHOLD } from "#src/services/genshinParity/trail/constants";

// A pixel is trail when it is pale and close to grey, which separates the swing's arc from the rock, the sky and the
// Electro bolts, which are saturated
export const checkIsTrailPixel = (red: number, green: number, blue: number): boolean => {
  const [redWeight, greenWeight, blueWeight] = LUMINANCE_WEIGHTS;
  const luminance = redWeight * red + greenWeight * green + blueWeight * blue;
  return (
    luminance >= TRAIL_LUMINANCE_THRESHOLD &&
    Math.max(red, green, blue) - Math.min(red, green, blue) <= TRAIL_CHANNEL_SPREAD_THRESHOLD
  );
};
