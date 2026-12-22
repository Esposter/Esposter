import type { GrassTrail } from "#src/models/vegetation/GrassTrail";

import { GRASS_TRAIL_TEXELS } from "#src/vegetation/constants";
import { ByteType, DataTexture, LinearFilter, RepeatWrapping, RGFormat, Vector2 } from "three";
import { uniform } from "three/tsl";

// An empty trail: no texel bends, and no texel holds a cell yet, so the first step assigns each one its cell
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
    bends: new Float32Array(texelCount * 2),
    cells: new Float64Array(texelCount * 2).fill(Number.NaN),
    center: uniform(new Vector2()),
    data,
    hasBends: false,
    texture,
  };
};
