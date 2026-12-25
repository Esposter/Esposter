// John's patrol passes the plate north of the gap between the trees and the fence.
export const HOME_PRESSURE_GATE = { gate: { x: 15, y: 27 }, plate: { x: 15, y: 23 } } as const;

// A step's progress runs from zero to this, as the engine counts it, and a sprite's frame turns at its midpoint
export const STEP_PROGRESS = 1000;
export const HALF_STEP_PROGRESS = STEP_PROGRESS / 2;
// A depth is a pixel count padded to this many digits, so a lower sprite draws in front of a higher one
export const DEPTH_PADDING_DIGITS = 7;
