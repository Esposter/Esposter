import type { GrassTrail } from "#src/models/vegetation/GrassTrail";

import { GRASS_TRAIL_TEXELS } from "#src/vegetation/constants";
import { ByteType, DataTexture, LinearFilter, RepeatWrapping, RGFormat, Vector2 } from "three";
import { uniform } from "three/tsl";

// An empty trail: no texel bends and none is tracked yet, so a texel's cell is set only when a step stamps it
export const createGrassTrail = (): GrassTrail => {
  const texelCount = GRASS_TRAIL_TEXELS * GRASS_TRAIL_TEXELS;
  const data = new Int8Array(texelCount * 2);
  const texture = new DataTexture(data, GRASS_TRAIL_TEXELS, GRASS_TRAIL_TEXELS, RGFormat, ByteType);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  // A step uploads only the bytes it changes, and a still trail changes none, so the neutral bends are marked here
  texture.needsUpdate = true;
  return {
    activeOffsets: [],
    bends: new Float32Array(texelCount * 2),
    cells: new Float64Array(texelCount * 2),
    center: uniform(new Vector2()),
    data,
    texture,
  };
};
