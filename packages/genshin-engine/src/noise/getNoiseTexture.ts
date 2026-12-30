import { NOISE_VOLUME_CELLS, NOISE_VOLUME_SEED } from "#src/noise/constants";
import { createNoiseVolume } from "#src/noise/createNoiseVolume";
import { ByteType, Data3DTexture, LinearFilter, RepeatWrapping } from "three";

let noiseTexture: Data3DTexture | undefined;
// The one noise volume every material reads, drawn the first time one is made and kept for as long as the page is,
// Since its bytes never change and every renderer uploads its own copy
export const getNoiseTexture = (): Data3DTexture => {
  if (noiseTexture) return noiseTexture;
  const volume = createNoiseVolume(NOISE_VOLUME_CELLS, NOISE_VOLUME_SEED);
  const side = Math.cbrt(volume.length / 4);
  noiseTexture = new Data3DTexture(volume, side, side, side);
  noiseTexture.type = ByteType;
  noiseTexture.magFilter = LinearFilter;
  noiseTexture.minFilter = LinearFilter;
  noiseTexture.wrapS = RepeatWrapping;
  noiseTexture.wrapT = RepeatWrapping;
  noiseTexture.wrapR = RepeatWrapping;
  noiseTexture.needsUpdate = true;
  return noiseTexture;
};
