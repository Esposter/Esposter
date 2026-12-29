// Points a texture is read at across it, each way
const SAMPLE_COUNT = 32;
// What is read at each point of an even grid over a texture, for a mean of a texture tiled too finely for a surface to
// Show
export const mapTextureGrid = <T>(read: (uv: readonly [number, number]) => T): T[] =>
  Array.from({ length: SAMPLE_COUNT ** 2 }, (_point, index) =>
    read([((index % SAMPLE_COUNT) + 1 / 2) / SAMPLE_COUNT, (Math.floor(index / SAMPLE_COUNT) + 1 / 2) / SAMPLE_COUNT]),
  );
