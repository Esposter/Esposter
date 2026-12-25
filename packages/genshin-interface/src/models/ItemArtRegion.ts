// One flat colour of an item's art, a CSS colour, and the path data it fills in a 100 unit square over a tile's face.
// An item's art is a few of them drawn one over another
export interface ItemArtRegion {
  color: string;
  path: string;
}
