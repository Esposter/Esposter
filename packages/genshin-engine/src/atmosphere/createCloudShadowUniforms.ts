import type { CloudShadowUniforms } from "#src/models/atmosphere/CloudShadowUniforms";

import { Vector2, Vector3 } from "three";
import { uniform } from "three/tsl";

// The clouds' shade before a sky is written: none
export const createCloudShadowUniforms = (): CloudShadowUniforms => ({
  cover: uniform(0),
  lightDirection: uniform(new Vector3(0, 1, 0)),
  origin: uniform(new Vector2()),
});
