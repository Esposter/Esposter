import type { SurfacePaint } from "#src/models/genshinAssets/fit/SurfacePaint";

// What is drawn at a point of a loft's piece: its paint, whether it looks up, and how far up the loft's axis it stands,
// From its foot to its head
export interface LoftPaintSample extends SurfacePaint {
  isUp: boolean;
  share: number;
}
