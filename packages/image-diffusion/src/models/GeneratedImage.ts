export interface GeneratedImage {
  height: number;
  // Canvas-ordered RGBA pixels, four bytes to a pixel
  pixels: Uint8ClampedArray;
  width: number;
}
