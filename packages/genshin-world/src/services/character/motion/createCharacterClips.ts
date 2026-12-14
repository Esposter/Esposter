import type { CharacterMotionRecord } from "#src/models/character/CharacterMotion";
import type { KeyframeTrack, Skeleton } from "three";

import { AnimationClip, Bone, Quaternion, QuaternionKeyframeTrack, VectorKeyframeTrack } from "three";

// Prefer an exact skeleton path. A bare name is safe only when it identifies a single bone.
const getBonePath = (bone: Bone): string => {
  let path = bone.name;
  for (let parent = bone.parent; parent instanceof Bone; parent = parent.parent) path = `${parent.name}/${path}`;
  return path;
};
const getTimes = (count: number, duration: number): number[] =>
  Array.from({ length: count }, (_value, index) => (count === 1 ? 0 : (index * duration) / (count - 1)));
// The pack's transforms are absolute in each bone's local frame. Bind by UUID so punctuation in a name cannot
// Select a different property, and leave the mesh transform to the controller.
export const createCharacterClips = (skeleton: Skeleton, record: CharacterMotionRecord): AnimationClip[] => {
  const bones = new Map<string, Bone | undefined>();
  for (const bone of skeleton.bones)
    for (const key of new Set([bone.name, getBonePath(bone)])) bones.set(key, bones.has(key) ? undefined : bone);

  const clips: AnimationClip[] = [];
  const missing = new Set<string>();
  const ambiguous = new Set<string>();
  for (const [name, { bones: tracksByPath, duration }] of Object.entries(record)) {
    const tracks: KeyframeTrack[] = [];
    for (const [path, { position, rotation, scale }] of Object.entries(tracksByPath)) {
      const bone = bones.get(path);
      if (!bone) {
        (bones.has(path) ? ambiguous : missing).add(path);
        continue;
      }

      if (position.length > 0)
        tracks.push(
          new VectorKeyframeTrack(`${bone.uuid}.position`, getTimes(position.length, duration), position.flat()),
        );
      if (rotation.length > 0)
        tracks.push(
          new QuaternionKeyframeTrack(
            `${bone.uuid}.quaternion`,
            getTimes(rotation.length, duration),
            rotation.flatMap((sample) => new Quaternion().fromArray(sample).normalize().toArray()),
          ),
        );
      if (scale.length > 0)
        tracks.push(new VectorKeyframeTrack(`${bone.uuid}.scale`, getTimes(scale.length, duration), scale.flat()));
    }
    if (tracks.length > 0) clips.push(new AnimationClip(name, duration, tracks));
  }
  if (missing.size > 0 || ambiguous.size > 0)
    console.warn("Unbound motion tracks", { ambiguous: [...ambiguous], missing: [...missing] });
  return clips;
};
