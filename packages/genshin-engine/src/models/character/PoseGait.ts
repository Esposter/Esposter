export interface PoseGait {
  armBendRadians: number;
  armSwingRadians: number;
  kneeBendRadians: number;
  leanRadians: number;
  legSwingRadians: number;
  // Fraction of a cycle spent supporting the body, shortened for gaits with a flight phase
  stanceShare: number;
  strideMetres: number;
}
