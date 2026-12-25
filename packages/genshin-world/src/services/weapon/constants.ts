import { ASCENSION_PHASE_COUNT } from "genshin-interface/constants";
import { MathUtils } from "three";

// The most ranks a weapon refines to; a refinement that would pass it loses what is past
export const MAX_WEAPON_REFINEMENT = 5;
// The EXP one Mora pays for when a weapon is levelled, ten points of EXP for each Mora as the wiki's Weapon EXP page
// Gives it, a rate the dump holds no table of
export const EXP_PER_MORA = 10;
// The share of a fodder weapon's own levelling EXP it gives back at no Mora, eighty percent as the wiki's Weapon EXP
// Page gives it, a share the dump holds no table of
export const FODDER_EXP_SHARE = 0.8;
// The phases an ascension's sparks count from the first, each one lit once the weapon holds it
export const SPARK_PHASES = Array.from({ length: ASCENSION_PHASE_COUNT }, (_value, index) => index + 1);
// The slots the Enhance strip shows across its width, each an ore or fodder weapon or an empty slot waiting for one
export const ENHANCE_SLOT_COUNT = 7;
// The materials the Enhance panel's consumed line counts its picks against, the total the game's panel shows
export const ENHANCE_MATERIAL_LIMIT = 40;
// The share of the shared divider's silver the game's hairline reads at over the weapon's scene
export const DIVIDER_OPACITY = 0.16;
// The dot the game's Current line opens on, which each passive row draws as its bullet instead
export const CURRENT_DOT_REGEX = /^·/u;
// How the game hangs a weapon behind its screen, matched to the 1920 by 864 still of Silver Light. Its longest side,
// The tassel past the pommel laid out, spans 806 of the still's 864 pixels. The point the weapon hangs about stands
// 0.445 of that side from the tip and 44 pixels under the still's middle, a share of that side too, and the tip is
// Swung 35 degrees to the left of straight down. Every weapon takes the sword's measures, provisional for a kind no
// Still shows. The Archive hangs its picked weapon the same way, smaller
export const WEAPON_MODEL_LENGTH_SHARE: number = 806 / 864;
export const WEAPON_MODEL_MIDDLE_SHARE = 0.445;
export const WEAPON_MODEL_DROP_SHARE: number = 44 / 806;
export const WEAPON_MODEL_TILT_DEGREES = 35;
// The lens the weapon is drawn through, long enough that a blade held flat to it reads as flat
export const WEAPON_MODEL_CAMERA_DISTANCE = 4;
export const WEAPON_MODEL_CAMERA_FOV = 25;
// The height the lens takes in where the weapon hangs, which every share of the frame is a share of
export const WEAPON_MODEL_VIEW_HEIGHT: number =
  2 * WEAPON_MODEL_CAMERA_DISTANCE * Math.tan(MathUtils.degToRad(WEAPON_MODEL_CAMERA_FOV) / 2);
// The frames a weapon's canvas draws before it is still: the first compiles its material's pipeline
export const WEAPON_MODEL_READY_FRAME_COUNT = 10;
// The face of a bag's tile that a weapon's icon is drawn on, square above its caption, in the game's 1080-high units
export const WEAPON_TILE_UNITS = 124;
