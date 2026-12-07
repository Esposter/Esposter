import { z } from "zod";

// One bone's position, rotation and scale as lists of values: a position or scale as [x, y, z], a rotation as [x, y, z, w]
export interface CharacterMotionTrack {
  position: number[][];
  rotation: number[][];
  scale: number[][];
}
// One clip's motion: its span in seconds, and each bone's track by the bone's path. The track's values are evenly spaced
// From the clip's start to its stop, the first at the start and the last at the stop, so a reader plays the clip by
// Interpolating between them over its span
export interface CharacterMotionClip {
  bones: Record<string, CharacterMotionTrack>;
  duration: number;
}
// One record of the game data, under `characters/motion/<component>`: each of the component's clips by its name
export type CharacterMotionRecord = Record<string, CharacterMotionClip>;

const characterMotionTrackSchema = z.object({
  position: z.array(z.array(z.number())),
  rotation: z.array(z.array(z.number())),
  scale: z.array(z.array(z.number())),
}) satisfies z.ZodType<CharacterMotionTrack>;

export const characterMotionRecordSchema = z.record(
  z.string(),
  z.object({ bones: z.record(z.string(), characterMotionTrackSchema), duration: z.number().positive() }),
) satisfies z.ZodType<CharacterMotionRecord>;
