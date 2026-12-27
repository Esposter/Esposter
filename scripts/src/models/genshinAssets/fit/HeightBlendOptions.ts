// What a material sets the game's height blend by: how far the heights are moved toward the cover, how hard the cover's
// Share is spread, how steep its edge is, negative to read the cover's height upside down, and how far the whole is
// Turned over
export interface HeightBlendOptions {
  contrast: number;
  inversion: number;
  offset: number;
  spread: number;
}
