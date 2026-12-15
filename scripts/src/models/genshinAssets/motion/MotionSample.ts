// One bone at one frame: how far the loop's pose there is from the decoded pose, by each measure
export interface MotionSample {
  bone: string;
  positionMetres: number;
  rotationDegrees: number;
  scale: number;
}
