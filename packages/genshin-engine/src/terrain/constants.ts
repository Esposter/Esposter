// A tile key packs a level, a column and a row, each column and row offset to be positive in twenty bits: far more
// Tiles than a continent needs at any level
export const TILE_INDEX_OFFSET: number = 2 ** 19;
export const TILE_INDEX_SPAN: number = 2 ** 20;
// The render layer every terrain tile is also on, which the ground capture's camera alone sees
export const TERRAIN_LAYER = 1;
// The slots a block of a far ring holds: a level's annulus round the eye holds a few dozen tiles, and the vertices of
// This many of the world's tiles still fit a sixteen-bit index
export const TERRAIN_RING_BLOCK_TILE_COUNT = 60;
// The side of the cells terrain items are filed in, in metres, so a height sums only the items reaching its cell
export const TERRAIN_CELL_SIZE = 64;
// A Gaussian shape reaches three of its widths, past which a hill is cut, a little over a hundredth of its height
export const GAUSSIAN_REACH_WIDTHS = 3;
// How many vertices a tile's heights reach past it on every side: the next level's normals are taken two vertices
// Either side of an even vertex, its own grid's one
export const TERRAIN_HEIGHT_PADDING = 2;
// How many steps of a metre a ground's cuts are held in, a tenth each as the fit rounds them, so a depth takes two
// Bytes
export const GROUND_CUT_STEPS_PER_METRE = 10;
