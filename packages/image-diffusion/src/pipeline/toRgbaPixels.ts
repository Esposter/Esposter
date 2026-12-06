import { takeOne } from "@esposter/shared";

// The decoder's channel-first values in [-1, 1] as canvas-ordered RGBA pixels, every pixel opaque
export const toRgbaPixels = (values: Float32Array, width: number, height: number): Uint8ClampedArray => {
  const pixelCount = width * height;
  const pixels = new Uint8ClampedArray(pixelCount * 4);
  for (let pixel = 0; pixel < pixelCount; pixel++) {
    for (let channel = 0; channel < 3; channel++)
      pixels[pixel * 4 + channel] = (takeOne(values, channel * pixelCount + pixel) + 1) * 127.5;
    pixels[pixel * 4 + 3] = 255;
  }
  return pixels;
};
