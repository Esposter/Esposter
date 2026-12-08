// A humanoid bone as its Avatar asset describes it: the skeleton node it sits on, its axes' rest rotations
// Before and after the muscle rotation, each axis's sign and range, and its mass in the centre of mass
export interface MuscleBone {
  mass: number;
  maximum: number[];
  minimum: number[];
  node: number;
  postRotation: number[];
  preRotation: number[];
  sign: number[];
}
// How a bone's muscles drive its axes: the axis each of its muscles drives, in order, and the composition of its angles
export interface MuscleChoice {
  axes: number[];
  order: string;
}
// A clip's float curves in the characters change's layout, and its sampled frames
export interface MuscleClip {
  duration: number;
  floats: number[][];
  frames: number;
  name: string;
}
// The measure of a conversion: the continuous parameters the fit found, and each effector's error on the fit clips
// And on the judge clips the fit never saw
export interface MuscleConversionMeasure {
  fit: Record<string, MuscleError>;
  judge: Record<string, MuscleError>;
  offsets: Record<string, number[]>;
  scale: number;
}
// The error of a measure over a set of frames, in centimetres: the median and the worst frame's
export interface MuscleError {
  median: number;
  worst: number;
}
// The rig's human skeleton: the bones by Unity's name, each node's parent, its rest transform and the human scale
export interface MuscleRig {
  bones: Record<string, MuscleBone>;
  humanScale: number;
  parents: number[];
  rest: { position: number[]; rotation: number[] }[];
}
