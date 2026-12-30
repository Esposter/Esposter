import type { Node } from "three/webgpu";

import { sampleNoiseVolume } from "#src/nodes/sampleNoiseVolume";
import { NOISE_SLOPE_RANGE, NOISE_TURN } from "#src/noise/constants";
import { mat3 } from "three/tsl";

// How fast `createNoiseNode` changes a cell along each axis at the same point, read off the volume rather than
// Differenced between neighbouring points. An octave half as strong and twice as fine slopes as steeply as the one
// Before it, so the octaves' slopes add as they are read
export const createNoiseSlopeNode = (position: Node<"vec3">, octaveCount = 1): Node<"vec3"> => {
  let slope: Node<"vec3"> = sampleNoiseVolume(position).xyz;
  for (let octave = 1; octave < octaveCount; octave++)
    slope = slope.add(sampleNoiseVolume(position.mul(2 ** octave)).xyz);
  return mat3(NOISE_TURN).transpose().mul(slope).mul(NOISE_SLOPE_RANGE);
};
