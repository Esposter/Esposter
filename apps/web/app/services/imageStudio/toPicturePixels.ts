import { InvalidOperationError, Operation, withFinalizer } from "@esposter/shared";

// The picture's centre square drawn at the image's size over white, as the canvas-ordered RGBA pixels the encoder
// Reads. A transparent part would read as black, so it is white instead. The file is decoded on this device and is
// Not sent anywhere
export const toPicturePixels = async (file: File, size: number): Promise<Uint8ClampedArray> => {
  const bitmap = await createImageBitmap(file);
  return withFinalizer(
    () => {
      const context = new OffscreenCanvas(size, size).getContext("2d");
      if (!context) throw new InvalidOperationError(Operation.Create, toPicturePixels.name, "no 2D canvas context");
      const side = Math.min(bitmap.width, bitmap.height);
      context.fillStyle = "white";
      context.fillRect(0, 0, size, size);
      context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size);
      return context.getImageData(0, 0, size, size).data;
    },
    () => {
      bitmap.close();
    },
  );
};
