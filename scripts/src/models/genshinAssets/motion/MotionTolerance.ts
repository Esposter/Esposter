// How far a fitted motion loop may stray from the decoded frames it stands for, in each measure the loop is judged by
export interface MotionTolerance {
  positionMetres: number;
  rotationDegrees: number;
  scale: number;
}
