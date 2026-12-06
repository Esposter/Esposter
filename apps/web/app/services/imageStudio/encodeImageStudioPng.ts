import type { GeneratedImage } from "image-diffusion";

import { MimeType } from "#shared/models/file/MimeType";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { writePngParameters } from "image-diffusion";

// The generated pixels as a PNG, with the generation's settings written into it as text chunks
export const encodeImageStudioPng = async (
  image: GeneratedImage,
  parameters: Record<string, string>,
): Promise<Blob> => {
  const canvas = new OffscreenCanvas(image.width, image.height);
  const context = canvas.getContext("2d");
  if (!context) throw new InvalidOperationError(Operation.Create, encodeImageStudioPng.name, "no 2D canvas context");
  // The pixels are copied onto a buffer of their own, which the canvas takes and a shared one it does not
  context.putImageData(new ImageData(new Uint8ClampedArray(image.pixels), image.width, image.height), 0, 0);
  const png = new Uint8Array(await (await canvas.convertToBlob({ type: MimeType.Png })).arrayBuffer());
  const pngWithSettings = writePngParameters(png, parameters);
  return new Blob([new Uint8Array(pngWithSettings)], { type: MimeType.Png });
};
