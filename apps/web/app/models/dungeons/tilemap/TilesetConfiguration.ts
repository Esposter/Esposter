import type { DungeonsKey } from "#shared/generated/hostedAssetKeys/dungeonsKeys";

// A tileset's image as the loader reads it: the hosted file it loads from, and the
// Frame size when the image is cut into frames
export interface TilesetConfiguration {
  fileKey: DungeonsKey;
  frame?: { frameHeight: number; frameWidth: number };
}
