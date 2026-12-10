// A picture the generation starts from: its canvas-ordered RGBA pixels at the image's size, and how far the image
// Moves from it, from a small step toward the picture to one that starts from pure noise
export interface Picture {
  pixels: Uint8ClampedArray;
  strength: number;
}
