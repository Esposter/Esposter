import { Matrix3, Matrix4, Vector3 } from "three";

// How finely a texture's spectrum is held: its frequencies in bands of their radius, evenly by its logarithm from one
// Cycle across the texture's longer side to the corner's frequency, twice an octave over a texture a few hundred
// Texels across, and in sectors of their direction across half a turn, a spectrum standing the same at a frequency and
// Its opposite
export const SPECTRAL_RADIAL_BIN_COUNT = 16;
export const SPECTRAL_ANGULAR_BIN_COUNT = 8;
// The lattice's cells along each side of the noise volume, after which it repeats, and the samples taken across a cell
export const NOISE_VOLUME_CELLS = 12;
export const NOISE_VOLUME_CELL_SAMPLES = 8;
// The steepest slope a sample can hold, a cell's worth of change a unit, which its three bytes are shares of
export const NOISE_SLOPE_RANGE = 4;
// The seed the engine's one volume is drawn from
export const NOISE_VOLUME_SEED = 1;
// How the volume is turned from the axes a shader reads it along: about no axis of its own, so a plane of the world
// Cuts its cells askew and never meets the same run of them again a volume further on
export const NOISE_TURN: Matrix3 = new Matrix3().setFromMatrix4(
  new Matrix4().makeRotationAxis(new Vector3(1, 2, 3).normalize(), 1),
);
