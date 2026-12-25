import type { Vector3 } from "three";

// The frame a loft is read in: its axis, `along`, between two directions square to it, right-handed as three's own
export type LoftBasis = [across: Vector3, along: Vector3, third: Vector3];
