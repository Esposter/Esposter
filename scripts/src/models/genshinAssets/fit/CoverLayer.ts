// A layer a material lays over its own surface, by what the names of its properties end in: `layer` those of its
// Texture, its tint, its tiling and its mask, and `blend` those of how it is blended over what is under it
export interface CoverLayer {
  blend: string;
  layer: string;
}
