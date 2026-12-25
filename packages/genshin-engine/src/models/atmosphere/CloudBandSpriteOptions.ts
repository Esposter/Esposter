// How a band's atlas is laid out: a cell's width over its height, and how many painted clouds it holds; and whether its
// Clouds are the sky's, standing behind all land however far, rather than each at its own depth
export interface CloudBandSpriteOptions {
  aspect: number;
  isBehindLand?: boolean;
  spriteCount: number;
}
