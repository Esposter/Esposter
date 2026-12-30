import type { Node } from "three/webgpu";

import { NOISE_TURN, NOISE_VOLUME_CELL_SAMPLES, NOISE_VOLUME_CELLS } from "#src/noise/constants";
import { getNoiseTexture } from "#src/noise/getNoiseTexture";
import { mat3, texture3D, vec3 } from "three/tsl";

const VOLUME_SIDE = NOISE_VOLUME_CELLS * NOISE_VOLUME_CELL_SAMPLES;
// The noise volume's texel at a point in lattice cells: the slope's shares along the volume's own axes, then the noise.
// Its first level is named, since a vertex or a compute stage has no derivatives to choose one by
export const sampleNoiseVolume = (position: Node<"vec3">): Node<"vec4"> =>
  texture3D(
    getNoiseTexture(),
    vec3(mat3(NOISE_TURN).mul(position))
      .div(NOISE_VOLUME_CELLS)
      .add(0.5 / VOLUME_SIDE),
    0,
  );
