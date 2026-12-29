import type { MotionTolerance } from "#src/models/genshinAssets/motion/MotionTolerance";
import type { Vector } from "#src/models/shared/Vector";

import { Vector3 } from "three";

export const ORIGIN: Vector = [0, 0, 0];
export const WHITE: Vector = [1, 1, 1];
export const NONE: Vector = [0, 0, 0];
// The direction a held weapon's icon is posed toward the viewer along, the z of the picture the icon is cut from
export const TOWARD_VIEWER = new Vector3(0, 0, 1);
// A whole turn in radians, the angle the radial sectors of a statue kit and a weapon's cut divide
export const FULL_TURN = Math.PI * 2;
// How far a fitted motion loop may stray from the decoded frames: half a degree of a bone's rotation, a millimetre of
// Its position (Unity's units are metres) and a thousandth of its scale. The fit takes the fewest knots that keep it
export const MOTION_TOLERANCE: MotionTolerance = { positionMetres: 0.001, rotationDegrees: 0.5, scale: 0.001 };
// The octaves and seed the residual is drawn with, fixed so one residual always fits to the same noise
export const RESIDUAL_OCTAVES = 3;
export const RESIDUAL_SEED = 1;

export const NUMBER_REGEX: RegExp = /-?\d+(?:\.\d+)?/gu;
// Where a texture that runs through the day holds midnight, which stands at either end of it
export const MIDNIGHT_UV: readonly [number, number] = [0, 0.5];
// What a crystal whose ice lies under its surface at a depth is drawn under
export const DEEP_ICE_KEYWORD = "ENABLE_MAGIC_PARALLAX_ON";
// How the shader scales a sheet's own map where it tints the ice, and where it colours the snow
export const ICE_TINT_SCALE = 17 / 6;
export const SNOW_TINT_SCALE = 0.9884;
