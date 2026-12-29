import { computeGradeLut } from "#src/post/computeGradeLut";
import { GRADE_SIZE, NEUTRAL_GRADE_OPTIONS } from "#src/post/constants";
import { Data3DTexture, LinearFilter } from "three";

// The cube the post chain grades a frame through, neutral until a sky's own is written into it (`blendGradeLut`). It is
// Filtered linearly, so a small cube grades smoothly between its texels, and its bytes are display values already, so
// No colour space converts them
export const createGradeLutTexture = (): Data3DTexture => {
  const gradeLutTexture = new Data3DTexture(computeGradeLut(NEUTRAL_GRADE_OPTIONS), GRADE_SIZE, GRADE_SIZE, GRADE_SIZE);
  gradeLutTexture.magFilter = LinearFilter;
  gradeLutTexture.minFilter = LinearFilter;
  gradeLutTexture.needsUpdate = true;
  return gradeLutTexture;
};
