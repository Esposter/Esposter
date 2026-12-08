import type {
  MuscleChoice,
  MuscleClip,
  MuscleConversionMeasure,
  MuscleError,
  MuscleRig,
} from "#src/models/genshinAssets/motion/MuscleConversion";
import type { Quaternion } from "three";

import { computeMusclePose } from "#src/services/genshinAssets/motion/computeMusclePose";
import {
  FLOAT_LAYOUT,
  MUSCLE_EFFECTORS,
  MUSCLE_FIT_CLIP_NAMES,
  MUSCLE_JUDGE_CLIP_NAMES,
} from "#src/services/genshinAssets/motion/constants";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { Vector3 } from "three";

// One frame's effectors: each bone's world position and rotation, the centre of mass and each goal in the body frame
interface EffectorSample {
  centre: Vector3;
  goals: Vector3[];
  positions: Vector3[];
  rotations: Quaternion[];
}
// The continuous parameters: an offset in each effector's own frame (three components each), then the goals' scale
const PARAMETER_COUNT = MUSCLE_EFFECTORS.length * 3 + 1;
const SCALE_INDEX = PARAMETER_COUNT - 1;
const FIT_STEP = 2;
const CENTIMETRES = 100;
const sampleClip = (rig: MuscleRig, clip: MuscleClip, step: number, choices: Record<string, MuscleChoice>) => {
  const samples: EffectorSample[] = [];
  const muscleCurves = clip.floats.slice(FLOAT_LAYOUT.muscles, FLOAT_LAYOUT.muscles + FLOAT_LAYOUT.muscleCount);
  for (let frame = 0; frame < clip.frames; frame += step) {
    const muscles = muscleCurves.map((curve) => curve[frame] ?? 0);
    const pose = computeMusclePose(rig, muscles, choices);
    const goals = MUSCLE_EFFECTORS.map((_effector, effectorIndex) => {
      const start = FLOAT_LAYOUT.goals + effectorIndex * FLOAT_LAYOUT.goalWidth;
      return new Vector3(...[0, 1, 2].map((axis) => clip.floats[start + axis]?.[frame] ?? 0));
    });
    samples.push({ centre: pose.centre, goals, positions: pose.positions, rotations: pose.rotations });
  }
  return samples;
};
// The predicted goal of one effector: its bone's position plus its offset in the bone's frame, relative to the centre
const predictEffector = (
  sample: EffectorSample,
  effectorIndex: number,
  parameters: number[],
  node: number,
): Vector3 => {
  const offset = new Vector3(...parameters.slice(effectorIndex * 3, effectorIndex * 3 + 3));
  const rotation = sample.rotations[node];
  const position = sample.positions[node] ?? new Vector3();
  return position
    .clone()
    .add(rotation ? offset.applyQuaternion(rotation) : offset)
    .sub(sample.centre);
};
const computeTarget = (sample: EffectorSample, effectorIndex: number, parameters: number[], humanScale: number) =>
  (sample.goals[effectorIndex] ?? new Vector3()).clone().multiplyScalar((parameters[SCALE_INDEX] ?? 1) * humanScale);
const computeResiduals = (
  samples: EffectorSample[],
  nodes: number[],
  parameters: number[],
  humanScale: number,
): number[] => {
  const residuals: number[] = [];
  for (const sample of samples)
    for (const [effectorIndex, node] of nodes.entries()) {
      const difference = predictEffector(sample, effectorIndex, parameters, node).sub(
        computeTarget(sample, effectorIndex, parameters, humanScale),
      );
      residuals.push(...difference.toArray());
    }
  return residuals;
};
// Solves a square linear system by Gaussian elimination with partial pivoting
const solveLinearSystem = (matrix: number[][], vector: number[]): number[] => {
  const size = vector.length;
  const rows = matrix.map((row, index) => [...row, vector[index] ?? 0]);
  for (let column = 0; column < size; column++) {
    let pivot = column;
    for (let row = column + 1; row < size; row++)
      if (Math.abs(rows[row]?.[column] ?? 0) > Math.abs(rows[pivot]?.[column] ?? 0)) pivot = row;
    const pivotRow = rows[pivot] ?? [];
    rows[pivot] = rows[column] ?? [];
    rows[column] = pivotRow;
    for (let row = 0; row < size; row++) {
      if (row === column) continue;
      const target = rows[row] ?? [];
      const factor = (target[column] ?? 0) / (pivotRow[column] ?? 1);
      for (let key = column; key <= size; key++) target[key] = (target[key] ?? 0) - factor * (pivotRow[key] ?? 0);
    }
  }
  return Array.from({ length: size }, (_value, index) => (rows[index]?.[size] ?? 0) / (rows[index]?.[index] ?? 1));
};
// Gauss-Newton on the continuous parameters, each Jacobian column taken by a finite difference
const fitParameters = (samples: EffectorSample[], nodes: number[], humanScale: number): number[] => {
  let parameters: number[] = Array.from({ length: PARAMETER_COUNT }, (_value, index) =>
    index === SCALE_INDEX ? 1 : 0,
  );
  const epsilon = 1e-6;
  for (let iteration = 0; iteration < 15; iteration++) {
    const current = parameters;
    const base = computeResiduals(samples, nodes, current, humanScale);
    const columns = current.map((_value, column) => {
      const shifted = current.map((value, index) => (index === column ? value + epsilon : value));
      const residuals = computeResiduals(samples, nodes, shifted, humanScale);
      return residuals.map((value, row) => (value - (base[row] ?? 0)) / epsilon);
    });
    const normal = columns.map((first) =>
      columns.map((second) => first.reduce((sum, value, row) => sum + value * (second[row] ?? 0), 0)),
    );
    const gradient = columns.map((column) => column.reduce((sum, value, row) => sum - value * (base[row] ?? 0), 0));
    const step = solveLinearSystem(
      normal.map((row, index) => row.map((value, other) => (index === other ? value + 1e-9 : value))),
      gradient,
    );
    parameters = current.map((value, index) => value + (step[index] ?? 0));
  }
  return parameters;
};
const summariseErrors = (errors: number[]): MuscleError => {
  const sorted = errors.toSorted((firstError, secondError) => firstError - secondError);
  return { median: sorted[Math.floor(sorted.length / 2)] ?? 0, worst: sorted.at(-1) ?? 0 };
};
// Each effector's error in centimetres over every sample, with the parameters the fit found
const measureErrors = (
  samples: EffectorSample[],
  nodes: number[],
  parameters: number[],
  humanScale: number,
): Record<string, MuscleError> =>
  Object.fromEntries(
    MUSCLE_EFFECTORS.map((effector, effectorIndex) => {
      const errors = samples.map((sample) => {
        const predicted = predictEffector(sample, effectorIndex, parameters, nodes[effectorIndex] ?? 0);
        return predicted.sub(computeTarget(sample, effectorIndex, parameters, humanScale)).length() * CENTIMETRES;
      });
      return [effector, summariseErrors(errors)];
    }),
  );
// Fits the continuous parameters on the fit clips, then measures every effector's error on the fit clips and on the
// Judge clips the fit never saw. The rig's choices are given, so this measures a conversion rather than searching one
export const measureMuscleConversion = (
  rig: MuscleRig,
  clips: MuscleClip[],
  choices: Record<string, MuscleChoice>,
): MuscleConversionMeasure => {
  const nodes = MUSCLE_EFFECTORS.map((effector) => rig.bones[effector]?.node ?? 0);
  // A set with no frame would fit nothing and report a zero error, so a missing or empty clip fails here instead
  const samplesOf = (names: readonly string[], step: number, role: string) => {
    const samples = clips
      .filter(({ name }) => names.includes(name))
      .flatMap((clip) => sampleClip(rig, clip, step, choices));
    if (samples.length === 0)
      throw new InvalidOperationError(Operation.Read, role, `has no frame in the clips given, of ${names.join(", ")}`);
    return samples;
  };
  const fitSamples = samplesOf(MUSCLE_FIT_CLIP_NAMES, FIT_STEP, "fit clips");
  const judgeSamples = samplesOf(MUSCLE_JUDGE_CLIP_NAMES, 1, "judge clips");
  const parameters = fitParameters(fitSamples, nodes, rig.humanScale);
  return {
    fit: measureErrors(fitSamples, nodes, parameters, rig.humanScale),
    judge: measureErrors(judgeSamples, nodes, parameters, rig.humanScale),
    offsets: Object.fromEntries(
      MUSCLE_EFFECTORS.map((effector, index) => [effector, parameters.slice(index * 3, index * 3 + 3)]),
    ),
    scale: parameters[SCALE_INDEX] ?? 1,
  };
};
