import { EXTRACTED_DIRECTORY } from "#src/services/genshinAssets/shared/constants";
import { GameDataset } from "genshin-world/definitions";
import { join } from "node:path";
import { MathUtils } from "three";

// The weapon icons exported from the installed game, each a PNG under the icon name the weapon table gives it, kept
// Outside the repository like every other export and never shipped
export const WEAPON_ICON_DIRECTORY: string = join(EXTRACTED_DIRECTORY, "weapons", "icons");
// A held weapon's mesh in the asset index, named by its kind and the weapon, and an animator of a prefab holding one:
// The blocks they lie in are the ones whose layouts the roots are read from. The effect meshes are named otherwise
export const HELD_WEAPON_ANIMATOR_REGEX: RegExp = /^Equip_(?:Bow|Catalyst|Claymore|Pole|Sword)_/u;
// What a held mesh and the prefab object drawing it are named past the weapon's folder
export const MODEL_SUFFIX = "_Model";
export const HELD_WEAPON_MESH_REGEX: RegExp = new RegExp(`${HELD_WEAPON_ANIMATOR_REGEX.source}.+${MODEL_SUFFIX}$`, "u");
// The roots the derivation found, published as one record under the weapon roots dataset and read through the lock
export const WEAPON_ROOTS_KEY = `${GameDataset.WeaponRoots}/roots`;
// An icon is coloured by its weapon's own fitted shape, stood where the icon stands and drawn under the icon's outline.
// The stand is found on the icon read down to 16 cells and refined at 64. An icon shows from half a weapon's length to
// About two tenths of it, the rest run off its edge. The two dozen stands that cover the icon best are refined, as many
// From each group of turns, and a colour off by the whole range weighs as much as half the outline missed
export const WEAPON_ICON_COARSE_CELLS = 16;
export const WEAPON_ICON_CELLS = 64;
export const WEAPON_ICON_CANDIDATE_COUNT = 24;
export const WEAPON_ICON_REFINE_ROUNDS = 7;
export const WEAPON_ICON_COLOUR_WEIGHT = 0.5;
export const WEAPON_ICON_SCALES: readonly number[] = [0.8, 1, 1.25, 1.55, 1.95, 2.45, 3.05, 3.8, 4.8];
// The lean every weapon but a catalyst lies at in its icon, from upright, and how far off its flat face the search
// Turns and tilts it to start, both in radians
export const WEAPON_ICON_LEAN: number = MathUtils.degToRad(-33);
export const WEAPON_ICON_TURNS: readonly number[] = [-18, 0, 18].map((degrees) => MathUtils.degToRad(degrees));
export const CATALYST_ICON_SCALES: readonly number[] = [0.5, 0.7, 0.95, 1.25];
export const CATALYST_ICON_VIEW_COUNT = 40;
export const CATALYST_ICON_ROLL_COUNT = 24;
export const CATALYST_ICON_GROUP_COUNT = 4;
// What a tile draws is traced on the icon's own 256 pixels, its edges within a pixel and a half and its points kept to
// A thousandth of the icon. It is drawn in at most eight flat colours, each pixel taking the mean of those within four
// Of it and then the commonest colour among them, so a stray one joins what surrounds it
export const WEAPON_ICON_TRACE_CELLS = 256;
export const WEAPON_ICON_TRACE_TOLERANCE = 1.5;
export const WEAPON_ICON_DECIMALS = 3;
export const WEAPON_ICON_COLOUR_COUNT = 8;
export const WEAPON_ICON_COLOUR_REACH = 4;
