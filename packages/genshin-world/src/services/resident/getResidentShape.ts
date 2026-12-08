import type { ResidentBodyType } from "#src/models/world/ResidentBodyType";
import type { ResidentShape } from "#src/models/world/ResidentShape";

import { RESIDENT_BODY_SHAPES } from "#src/services/resident/constants";
import { PROVISIONAL_LOCOMOTION } from "#src/services/world/locomotion/constants";

// The shape a resident stands as: its body type's own, or the capsule where the body record gives no type or the type
// Has no shape yet
export const getResidentShape = (bodyType: ResidentBodyType | undefined): ResidentShape =>
  (bodyType && RESIDENT_BODY_SHAPES[bodyType]) || {
    height: PROVISIONAL_LOCOMOTION.capsuleHeight,
    radius: PROVISIONAL_LOCOMOTION.capsuleRadius,
  };
