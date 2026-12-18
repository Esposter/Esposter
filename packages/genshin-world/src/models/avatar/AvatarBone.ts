import type { Vector3Tuple, Vector4Tuple } from "three";

import { transformTupleShape } from "#src/models/scene/transformTupleShape";
import { z } from "zod";

// One bone of a rig: its path, the index of its parent (-1 for the root), and its rest pose, local to its parent
export interface AvatarBone {
  name: string;
  parent: number;
  position: Vector3Tuple;
  rotation: Vector4Tuple;
  scale: Vector3Tuple;
}

export const avatarBoneSchema = z.object({
  // Empty for the rig's root, which has no path to name it by
  name: z.string(),
  parent: z.int().min(-1),
  ...transformTupleShape,
}) satisfies z.ZodType<AvatarBone>;
