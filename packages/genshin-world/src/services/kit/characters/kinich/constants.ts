import { toKitSeconds } from "#src/services/shared/toKitSeconds";

// The Nightsoul points his blessing holds at most, and the frames it lasts, ten seconds and ten frames, as gcsim (MIT)
// "kinich/kinich.go" and skill.go set them
export const NIGHTSOUL_MAXIMUM = 20;
export const NIGHTSOUL_BLESSING_SECONDS = toKitSeconds(10 * 60 + 10);
// One point every thirty frames while the blessing lasts, two a second, as gcsim skill.go timePassGenerateNSPoints does
export const NIGHTSOUL_POINTS_PER_SECOND = 2;
// Each Loop Shot gains three points as it starts, as gcsim (MIT) kinich/skill.go loopShotGenerateNSPoints does (line
// 176)
export const LOOP_SHOT_POINTS = 3;
// The blind spot appears thirty frames after the press, as gcsim kinich/skill.go blindSpotAppearanceDelays does (line
// 32), and Kinich standing in it gives four points, as attack.go does (line 153). Its window is thirty-five degrees
// Either side of its centre, as attack.go's blindSpotBoundary has it (line 38)
export const BLIND_SPOT_APPEARANCE_FRAMES = 30;
export const BLIND_SPOT_POINTS = 4;
export const BLIND_SPOT_HALF_ANGLE = (35 * Math.PI) / 180;
