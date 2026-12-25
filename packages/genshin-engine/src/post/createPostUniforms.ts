import type { PostUniforms } from "#src/models/post/PostUniforms";

import { OUTLINE_COLOR } from "#src/post/constants";
import { Color, Matrix3 } from "three";
import { uniform } from "three/tsl";

// The outlines in their ink and a warm shaft of light
export const createPostUniforms = (): PostUniforms => ({
  godraysColor: uniform(new Color(0xfff1d6)),
  gradeIntensity: uniform(1),
  outlineColor: uniform(new Color(OUTLINE_COLOR)),
  outlineFadeDistance: uniform(40),
  outlineThickness: uniform(0.003),
  whiteBalance: uniform(new Matrix3()),
});
