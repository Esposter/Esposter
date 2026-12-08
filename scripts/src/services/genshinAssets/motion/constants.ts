import type { MuscleChoice } from "#src/models/genshinAssets/motion/MuscleConversion";

// Unity's humanoid bones in the order the avatar's human bone index and mass arrays hold them
export const HUMAN_BONE_NAMES: readonly string[] = [
  "Hips",
  "LeftUpperLeg",
  "RightUpperLeg",
  "LeftLowerLeg",
  "RightLowerLeg",
  "LeftFoot",
  "RightFoot",
  "Spine",
  "Chest",
  "UpperChest",
  "Neck",
  "Head",
  "LeftShoulder",
  "RightShoulder",
  "LeftUpperArm",
  "RightUpperArm",
  "LeftLowerArm",
  "RightLowerArm",
  "LeftHand",
  "RightHand",
  "LeftToes",
  "RightToes",
  "LeftEye",
  "RightEye",
  "Jaw",
];
// The body muscles each bone drives, by Unity's muscle index (0 to 54)
// The eyes and the jaw have no node in the rig, so their muscles drive nothing here
export const BONE_MUSCLES: Record<string, number[]> = {
  Chest: [3, 4, 5],
  Head: [12, 13, 14],
  LeftFoot: [26, 27],
  LeftHand: [44, 45],
  LeftLowerArm: [42, 43],
  LeftLowerLeg: [24, 25],
  LeftShoulder: [37, 38],
  LeftToes: [28],
  LeftUpperArm: [39, 40, 41],
  LeftUpperLeg: [21, 22, 23],
  Neck: [9, 10, 11],
  RightFoot: [34, 35],
  RightHand: [53, 54],
  RightLowerArm: [51, 52],
  RightLowerLeg: [32, 33],
  RightShoulder: [46, 47],
  RightToes: [36],
  RightUpperArm: [48, 49, 50],
  RightUpperLeg: [29, 30, 31],
  Spine: [0, 1, 2],
  UpperChest: [6, 7, 8],
};
// The muscle-to-axis maps and compositions chosen by coordinate searches over discrete maps, not values the game holds
export const MUSCLE_CHOICES: Record<string, MuscleChoice> = {
  Chest: { axes: [1, 0, 2], order: "YXZ" },
  Head: { axes: [0, 1, 2], order: "XYZ" },
  LeftFoot: { axes: [1, 2], order: "XYZ" },
  LeftHand: { axes: [1, 2], order: "XYZ" },
  LeftLowerArm: { axes: [2, 0], order: "RV" },
  LeftLowerLeg: { axes: [2, 0], order: "YZX" },
  LeftShoulder: { axes: [2, 1], order: "XYZ" },
  LeftToes: { axes: [2], order: "XYZ" },
  LeftUpperArm: { axes: [2, 1, 0], order: "RV" },
  LeftUpperLeg: { axes: [2, 1, 0], order: "YZX" },
  Neck: { axes: [0, 1, 2], order: "XYZ" },
  RightFoot: { axes: [1, 2], order: "XYZ" },
  RightHand: { axes: [1, 2], order: "XYZ" },
  RightLowerArm: { axes: [0, 2], order: "XYZ" },
  RightLowerLeg: { axes: [2, 0], order: "RV" },
  RightShoulder: { axes: [2, 1], order: "XZY" },
  RightToes: { axes: [2], order: "XYZ" },
  RightUpperArm: { axes: [2, 1, 0], order: "ZXY" },
  RightUpperLeg: { axes: [2, 1, 0], order: "ZXY" },
  Spine: { axes: [2, 1, 0], order: "YZX" },
  UpperChest: { axes: [0, 1, 2], order: "ZXY" },
};
// The clips the conversion is measured on: Standby and Walk fit it, Run and Sprint judge it
export const MUSCLE_FIT_CLIP_NAMES: readonly string[] = ["Ani_Avatar_Girl_Standby", "Ani_Avatar_Girl_WalkCycle"];
export const MUSCLE_JUDGE_CLIP_NAMES: readonly string[] = ["Ani_Avatar_Girl_RunCycle", "Ani_Avatar_Girl_SprintCycle"];
// The float curves' layout in a clip, by each curve's index: the root motion, the body transform and the goals
// Each goal is a position then a quaternion, then the body's muscles, the fingers and the two hand TDoF curves
export const FLOAT_LAYOUT = { body: 7, floatCount: 139, goals: 14, goalWidth: 7, muscleCount: 55, muscles: 42 };
// The effectors measured, each the bone its goal is for
// The goals' curves follow this order, each goal FLOAT_LAYOUT.goalWidth curves wide
export const MUSCLE_EFFECTORS: readonly string[] = ["LeftFoot", "RightFoot", "LeftHand", "RightHand"];
