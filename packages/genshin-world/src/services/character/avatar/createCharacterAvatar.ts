import type { AvatarManifest } from "#src/models/avatar/AvatarManifest";
import type { AvatarMaterialRecord } from "#src/models/avatar/AvatarMaterialRecord";
import type { CharacterAvatar } from "#src/models/avatar/CharacterAvatar";
import type { CharacterAvatarFace } from "#src/models/avatar/CharacterAvatarFace";
import type { CharacterMaterialOptions } from "genshin-engine";
import type { Texture } from "three";

import { AVATAR_HUMANOID_MMD_NAME_MAP } from "#src/services/character/avatar/constants";
import { createAvatarGeometry } from "#src/services/character/avatar/createAvatarGeometry";
import { createAvatarMaterial } from "#src/services/character/avatar/createAvatarMaterial";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { Bone, Group, Skeleton, SkinnedMesh } from "three";

// The game's model from its manifest and binary: each bone at its rest pose under the one skeleton the meshes share,
// Each mesh skinned to it and each of its materials shaded from the game's values. The humanoid bones take their MMD
// Names, so the poser's name map finds them. The first mesh holds the bones, and the rest bind to its bind matrix
export const createCharacterAvatar = (
  { bones, humanoid, materials, meshes }: AvatarManifest,
  buffer: ArrayBuffer,
  textureFileMap: ReadonlyMap<string, Texture>,
  options: Pick<CharacterMaterialOptions, "lightUniforms" | "rampTexture">,
): CharacterAvatar => {
  const boneList = bones.map(({ name, position, rotation, scale }) => {
    const bone = new Bone();
    bone.name = name;
    bone.position.set(...position);
    bone.quaternion.set(...rotation);
    bone.scale.set(...scale);
    return bone;
  });
  for (const [humanoidName, index] of Object.entries(humanoid)) {
    const mmdName = AVATAR_HUMANOID_MMD_NAME_MAP[humanoidName];
    const bone = boneList[index];
    if (mmdName && bone) bone.name = mmdName;
  }
  const rootBones: Bone[] = [];
  for (const [index, { parent }] of bones.entries()) {
    const bone = boneList[index];
    if (!bone) continue;
    if (parent < 0) rootBones.push(bone);
    else boneList[parent]?.add(bone);
  }
  const skeleton = new Skeleton(boneList);
  const characterMaterialNameMaterialMap = new Map<string, AvatarMaterialRecord>();
  const faces: CharacterAvatarFace[] = [];
  const skinnedMeshes = meshes.map((mesh) => {
    const records = mesh.submeshes.map(({ count, material: materialName }) => {
      const cachedRecord = characterMaterialNameMaterialMap.get(materialName);
      if (cachedRecord) return cachedRecord;
      const avatarMaterial = materials[materialName];
      if (!avatarMaterial)
        throw new InvalidOperationError(
          Operation.Read,
          materialName,
          "is drawn by a mesh but the export does not hold it",
        );
      const record = createAvatarMaterial(materialName, avatarMaterial, { ...options, textureFileMap }, count);
      characterMaterialNameMaterialMap.set(materialName, record);
      return record;
    });
    // A face's draw is one per material, shared by every mesh that draws the material, so it is set once from the root
    // Of the first mesh that draws it, rather than once per mesh, whose roots would each set it in turn
    const root = boneList[mesh.rootBone];
    for (const draw of new Set(records.map(({ faceDraw }) => faceDraw)))
      if (draw && root && !faces.some((face) => face.draw === draw)) faces.push({ draw, root });
    return new SkinnedMesh(
      createAvatarGeometry(mesh, buffer),
      records.map(({ material }) => material),
    );
  });
  const [firstMesh] = skinnedMeshes;
  const model = new Group();
  if (firstMesh) {
    firstMesh.add(...rootBones);
    firstMesh.bind(skeleton);
    for (const skinnedMesh of skinnedMeshes.slice(1)) skinnedMesh.bind(skeleton, firstMesh.bindMatrix);
  }
  model.add(...skinnedMeshes);
  return { faces, model, skinnedMeshes };
};
