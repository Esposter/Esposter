import { InvalidOperationError, Operation, takeOne } from "@esposter/shared";
import { Tensor } from "onnxruntime-common";

// The picture's canvas-ordered RGBA pixels as the encoder's channel-first values in [-1, 1], the alpha left out
export const toEncoderInput = (pixels: Uint8ClampedArray, width: number, height: number): Tensor => {
  const pixelCount = width * height;
  // A picture of the wrong size would encode the wrong pixels with no error, so it is refused here
  if (pixels.length !== pixelCount * 4)
    throw new InvalidOperationError(
      Operation.Create,
      toEncoderInput.name,
      `${pixels.length} RGBA values do not fill a ${width}x${height} picture`,
    );
  const values = new Float32Array(pixelCount * 3);
  for (let pixel = 0; pixel < pixelCount; pixel++) {
    for (let channel = 0; channel < 3; channel++)
      values[channel * pixelCount + pixel] = takeOne(pixels, pixel * 4 + channel) / 127.5 - 1;
  }
  return new Tensor("float32", values, [1, 3, height, width]);
};
