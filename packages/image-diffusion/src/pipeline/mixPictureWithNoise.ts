import { takeOne } from "@esposter/shared";

// The latent a picture's generation starts from: the picture's latent at one minus the noise level, mixed with the
// seed's noise at the level, which is the flow the sampler steps along
export const mixPictureWithNoise = (pictureLatent: Float32Array, noise: Float32Array, sigma: number): Float32Array =>
  pictureLatent.map((value, index) => (1 - sigma) * value + sigma * takeOne(noise, index));
