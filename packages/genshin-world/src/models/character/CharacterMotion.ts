import { z } from "zod";

// One clip's motion: its span in seconds, and each bone's track by the bone's path. The track's values are evenly
// Spaced from the clip's start to its stop, the first at the start and the last at the stop, so a reader plays the clip
// By interpolating between them over its span
export interface CharacterMotionClip {
  bones: Record<string, CharacterMotionTrack>;
  duration: number;
}
// One record of the game data, under `characters/motion/<component>`: each of the component's clips by its name
export type CharacterMotionRecord = Record<string, CharacterMotionClip>;
// One bone's position, rotation and scale as lists: [x, y, z] for a position or scale, [x, y, z, w] for a rotation
export interface CharacterMotionTrack {
  position: number[][];
  rotation: number[][];
  scale: number[][];
}

const characterMotionTrackSchema = z.object({
  position: z.array(z.array(z.number())),
  rotation: z.array(z.array(z.number())),
  scale: z.array(z.array(z.number())),
}) satisfies z.ZodType<CharacterMotionTrack>;

export const characterMotionRecordSchema = z.record(
  z.string(),
  z.object({ bones: z.record(z.string(), characterMotionTrackSchema), duration: z.number().positive() }),
) satisfies z.ZodType<CharacterMotionRecord>;
