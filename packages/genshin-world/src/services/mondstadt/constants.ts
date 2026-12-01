import { Vector2 } from "three";

export const MONDSTADT_EAVE_OVERHANG = 0.4;
export const MONDSTADT_TIMBER_THICKNESS = 0.2;
// How far a timber member stands proud of the plaster behind it
export const MONDSTADT_TIMBER_PROUD = 0.05;
export const MONDSTADT_CHIMNEY_SIZE = 0.8;
export const MONDSTADT_CHIMNEY_RISE = 1.5;
export const MONDSTADT_DORMER_WIDTH = 1.2;
export const MONDSTADT_DORMER_DEPTH = 1.2;
export const MONDSTADT_DORMER_HEIGHT = 1.4;
// How far a dormer's base sinks below the slope, so it never floats above the roof
export const MONDSTADT_DORMER_SINK = 0.2;
// Provisional: the house's stone and timber in sRGB, as the proposal names Mondstadt's town, which a palette keeps
// Where it leaves them out, white limestone and dark timber until each is sampled from the game's building textures
export const MONDSTADT_STONE_COLOR = 0xd9d4c7;
export const MONDSTADT_TIMBER_COLOR = 0x5a3f2c;
// Provisional: the house's plaster and roof in sRGB, which the palette does not sample: the plaster is trim in the
// Game's atlases and the extraction holds no roof
export const MONDSTADT_PLASTER_COLOR = 0xf0e6d2;
export const MONDSTADT_ROOF_COLOR = 0xa8543a;
// Mondstadt's wind: a steady breeze out of the west with gusts rolling across the meadows every half minute
export const WIND_DIRECTION = new Vector2(0.94, 0.34).normalize();
export const WIND_STRENGTH = 0.3;
export const WIND_GUST_STRENGTH = 0.45;
export const WIND_GUST_WIDTH = 30;
export const WIND_GUST_SPEED = 7;
