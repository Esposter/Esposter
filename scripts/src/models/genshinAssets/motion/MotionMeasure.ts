// The two measures a loop's error is read by: a bone's position in metres and its rotation in degrees
export const MotionMeasure = { PositionMetres: "positionMetres", RotationDegrees: "rotationDegrees" } as const;
export type MotionMeasure = (typeof MotionMeasure)[keyof typeof MotionMeasure];
