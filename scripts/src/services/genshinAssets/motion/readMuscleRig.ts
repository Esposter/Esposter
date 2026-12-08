import type { ExportedMuscleAvatar } from "#src/models/genshinAssets/motion/ExportedMuscleAvatar";
import type { MuscleBone, MuscleRig } from "#src/models/genshinAssets/motion/MuscleConversion";

import { HUMANOID_BONE_NAMES } from "#src/services/genshinAssets/shared/constants";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { readFile } from "node:fs/promises";

// The humanoid rig of an Avatar asset AnimeStudio exported as JSON: each humanoid bone that has axes, by its Unity
// Name, with the skeleton's parents, rest transforms and the human scale
export const readMuscleRig = async (path: string): Promise<MuscleRig> => {
  const { m_Avatar } = parseMachineJson<ExportedMuscleAvatar>(await readFile(path, "utf8"));
  const { m_HumanBoneIndex, m_HumanBoneMass, m_Scale, m_Skeleton, m_SkeletonPose } = m_Avatar.m_Human;
  const bones: Record<string, MuscleBone> = {};
  for (const [index, name] of HUMANOID_BONE_NAMES.entries()) {
    const node = m_HumanBoneIndex[index] ?? -1;
    const axesId = m_Skeleton.m_Node[node]?.m_AxesId ?? -1;
    const axes = m_Skeleton.m_AxesArray[axesId];
    if (node < 0 || !axes) continue;
    bones[name] = {
      maximum: [axes.m_Limit.m_Max.X, axes.m_Limit.m_Max.Y, axes.m_Limit.m_Max.Z],
      mass: m_HumanBoneMass[index] ?? 0,
      minimum: [axes.m_Limit.m_Min.X, axes.m_Limit.m_Min.Y, axes.m_Limit.m_Min.Z],
      node,
      postRotation: [axes.m_PostQ.X, axes.m_PostQ.Y, axes.m_PostQ.Z, axes.m_PostQ.W],
      preRotation: [axes.m_PreQ.X, axes.m_PreQ.Y, axes.m_PreQ.Z, axes.m_PreQ.W],
      sign: [axes.m_Sgn.X, axes.m_Sgn.Y, axes.m_Sgn.Z],
    };
  }
  return {
    bones,
    humanScale: m_Scale,
    parents: m_Skeleton.m_Node.map(({ m_ParentId }) => m_ParentId),
    rest: m_SkeletonPose.m_X.map(({ q, t }) => ({ position: [t.X, t.Y, t.Z], rotation: [q.X, q.Y, q.Z, q.W] })),
  };
};
