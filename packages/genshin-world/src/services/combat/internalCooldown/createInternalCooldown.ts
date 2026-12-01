import type { InternalCooldown } from "#src/models/combat/InternalCooldown";

// A cooldown no hit has counted into yet, its timer never started, so the first hit to reach it takes the first share.
// Its start is minus infinity and not zero, since a zero start would hold a first hit inside the reset interval back
export const createInternalCooldown = (): InternalCooldown => ({ hitIndex: 0, startSeconds: -Infinity });
