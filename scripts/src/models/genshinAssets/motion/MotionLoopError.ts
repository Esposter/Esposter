// A fitted loop's error against the decoded frames: the worst and mean over every bone at every frame, with the bone
// Each worst is at. A rotation is the angle between the two quaternions, a position the distance between the two points
export interface MotionLoopError {
  meanPositionMetres: number;
  meanRotationDegrees: number;
  worstPositionBone: string;
  worstPositionMetres: number;
  worstRotationBone: string;
  worstRotationDegrees: number;
  worstScale: number;
}
