import type { LatheSection } from "genshin-engine";

// The cream stone and blue slate roofs a palette keeps where it leaves them out, in sRGB, as the proposal names them: a
// First reading of those names, to be checked against the reference screenshots
export const FONTAINE_STONE_COLOR = 0xf1e6cf;
export const FONTAINE_SLATE_COLOR = 0x3f5a7a;
// Provisional: the gold and iron are trim in the game's atlases, which the palette does not sample
export const FONTAINE_GOLD_COLOR = 0xd6a94a;
export const FONTAINE_IRON_COLOR = 0x2e333d;
// Provisional: the awnings' canvas, a first reading a palette keeps where it leaves the awning out
export const FONTAINE_AWNING_COLOR = 0x2f6f8f;
// Fontaine's building, in metres: a stone ground floor of arched openings, cream ashlar storeys above it, and a mansard
// Roof of two slopes, the steep lower one meeting the shallow upper one at its break
export const FONTAINE_GROUND_FLOOR_HEIGHT = 4.5;
export const FONTAINE_STOREY_HEIGHT = 3.6;
export const FONTAINE_CORNICE_HEIGHT = 0.35;
export const FONTAINE_CORNICE_OVERHANG = 0.25;
export const FONTAINE_BALCONY_DEPTH = 1.2;
export const FONTAINE_BALCONY_INSET = 0.3;
export const FONTAINE_BALCONY_HEIGHT = 1.2;
export const FONTAINE_BALCONY_SLAB_HEIGHT = 0.2;
export const FONTAINE_RAIL_HEIGHT = 0.9;
export const FONTAINE_RAIL_THICKNESS = 0.06;
export const FONTAINE_FLOWER_BOX_DEPTH = 0.35;
export const FONTAINE_FLOWER_BOX_HEIGHT = 0.35;
export const FONTAINE_FLOWER_BOX_INSET = 0.3;
// An arch is a half ring whose radius is this share of its bay's width, its spring line at the given height
export const FONTAINE_ARCH_RADIUS_RATIO = 0.3;
export const FONTAINE_ARCH_SPRING_HEIGHT = 2.6;
export const FONTAINE_ARCH_TUBE_RADIUS = 0.2;
export const FONTAINE_ARCH_RADIAL_SEGMENTS = 8;
export const FONTAINE_ARCH_TUBULAR_SEGMENTS = 24;
export const FONTAINE_AWNING_CLEARANCE = 0.1;
export const FONTAINE_AWNING_DEPTH = 1.2;
export const FONTAINE_AWNING_HEIGHT = 0.15;
export const FONTAINE_AWNING_INSET = 0.2;
// Each slope's top is this share of its base's width and depth, so the upper one is set in from the lower's break
export const FONTAINE_MANSARD_LOWER_HEIGHT = 2.4;
export const FONTAINE_MANSARD_LOWER_TAPER = 0.9;
export const FONTAINE_MANSARD_UPPER_HEIGHT = 1.2;
export const FONTAINE_MANSARD_UPPER_TAPER = 0.8;
// The circumradius of a four-sided cylinder whose sides are one metre from its centre, the scale a frustum is built at
export const FONTAINE_SQUARE_CIRCUMRADIUS: number = Math.SQRT2;
// How far up the lower slope a dormer's base sits, as a share of that slope's height
export const FONTAINE_DORMER_SLOPE_POSITION = 0.3;
export const FONTAINE_DORMER_WIDTH_RATIO = 0.4;
export const FONTAINE_DORMER_HEIGHT = 1.2;
export const FONTAINE_DORMER_INSET = 0.5;
export const FONTAINE_DORMER_PROJECTION = 0.9;
export const FONTAINE_LAMP_OFFSET = 1.5;
export const FONTAINE_LAMP_RADIAL_SEGMENTS = 8;
export const FONTAINE_LAMP_POST_SECTIONS: LatheSection[] = [
  { bottomRadius: 0.25, height: 0.4, topRadius: 0.18 },
  { bottomRadius: 0.1, height: 3.2, topRadius: 0.08 },
];
export const FONTAINE_LANTERN_SIZE = 0.4;
// An aqueduct in metres: square piers carry half-ring arches that spring at the given height, its channel laid along
// The top of the arches
export const FONTAINE_AQUEDUCT_PIER_WIDTH = 0.8;
export const FONTAINE_AQUEDUCT_PIER_DEPTH = 1.2;
export const FONTAINE_AQUEDUCT_SPRING_HEIGHT = 5;
export const FONTAINE_AQUEDUCT_CHANNEL_HEIGHT = 1;
export const FONTAINE_AQUEDUCT_ARCH_TUBE_RADIUS = 0.2;
export const FONTAINE_AQUEDUCT_ARCH_RADIAL_SEGMENTS = 8;
export const FONTAINE_AQUEDUCT_ARCH_TUBULAR_SEGMENTS = 24;
// A clock tower as a stone shaft under a clock face on its front and a four-sided spire
export const FONTAINE_CLOCK_FACE_RADIUS_RATIO = 0.35;
export const FONTAINE_CLOCK_FACE_DEPTH = 0.3;
export const FONTAINE_CLOCK_FACE_HEIGHT_RATIO = 0.7;
export const FONTAINE_CLOCK_SHAFT_HEIGHT_RATIO = 0.8;
export const FONTAINE_CLOCK_FACE_RADIAL_SEGMENTS = 16;
export const FONTAINE_CLOCK_SPIRE_RADIAL_SEGMENTS = 4;
// A machinery bank in metres: each gear a short cylinder on its axle, its teeth left to the fitted reference
export const FONTAINE_GEAR_DEPTH = 0.3;
export const FONTAINE_GEAR_RADIAL_SEGMENTS = 12;
export const FONTAINE_GEAR_SPACING_RATIO = 2.2;
