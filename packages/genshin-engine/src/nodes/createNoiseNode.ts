import type { Node } from "three/webgpu";

import { sampleNoiseVolume } from "#src/nodes/sampleNoiseVolume";

// Gradient noise at a point in lattice cells, about -1 to 1, one texture read an octave: each octave after the first is
// Half as strong and twice as fine
export const createNoiseNode = (position: Node<"vec3">, octaveCount = 1): Node<"float"> => {
  let noise: Node<"float"> = sampleNoiseVolume(position).w;
  for (let octave = 1; octave < octaveCount; octave++) {
    const scale = 2 ** octave;
    noise = noise.add(sampleNoiseVolume(position.mul(scale)).w.div(scale));
  }
  return noise;
};
