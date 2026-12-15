import type { Kit } from "#src/models/kit/Kit";
import type { KitAction } from "#src/models/kit/KitAction";
import type { KitState } from "#src/models/kit/KitState";
import type { LocomotionPhase } from "genshin-engine";
import type { AnimationAction, AnimationClip, Bone, SkinnedMesh } from "three";

import { getActionClip } from "#src/services/character/motion/getActionClip";
import { selectTravelerLocomotionClip } from "#src/services/character/selectTravelerLocomotionClip";
import { LocomotionState, POSE_CROSSFADE_SECONDS } from "genshin-engine";
import { AnimationMixer } from "three";

const CYCLING_STATES = new Set<LocomotionState>([
  LocomotionState.Climb,
  LocomotionState.Fall,
  LocomotionState.Glide,
  LocomotionState.Idle,
  LocomotionState.Run,
  LocomotionState.Sprint,
  LocomotionState.Swim,
  LocomotionState.Walk,
]);
// One mixer per model with supplied clips. Only the simulation advances clip time. The mixer advances the blend,
// Keeping at most the current action and its predecessor active even through rapid changes.
export const createCharacterClipPlayer = (mesh: SkinnedMesh) => {
  if (mesh.animations.length === 0) return undefined;

  const mixer = new AnimationMixer(mesh);
  const clips = new Map(mesh.animations.map((clip) => [clip.name, clip]));
  // Only quaternion tracks own a rotation. Include the outgoing clip until the mixer releases its bindings.
  const rotationSuffix = ".quaternion";
  const rotations = new Map(
    mesh.animations.map((clip) => [
      clip,
      new Set(
        clip.tracks
          .filter(({ name }) => name.endsWith(rotationSuffix))
          .map(({ name }) => name.slice(0, -rotationSuffix.length)),
      ),
    ]),
  );
  const controls = (action: AnimationAction | undefined, bone: Bone): boolean =>
    action ? rotations.get(action.getClip())?.has(bone.uuid) === true : false;
  // Resolve supplied cycle names once per mesh. An explicit state clip takes precedence.
  for (const state of CYCLING_STATES) {
    const name = selectTravelerLocomotionClip(state);
    const cycle = name && clips.get(name);
    if (cycle && !clips.has(state)) clips.set(state, cycle);
  }
  let previousAction: KitAction | undefined;
  let previousKit: Kit | undefined;
  let actionClip: AnimationClip | undefined;
  let current: AnimationAction | undefined;
  let outgoing: AnimationAction | undefined;
  let fadeLeft = 0;
  return {
    checkIsRotationControlled: (bone: Bone) => controls(current, bone) || controls(outgoing, bone),
    dispose: () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(mesh);
    },
    update: (phase: LocomotionPhase, state: KitState, kit: Kit | undefined, delta: number): boolean => {
      if (state.action !== previousAction || kit !== previousKit) {
        previousAction = state.action;
        previousKit = kit;
        actionClip = kit && state.action ? getActionClip(clips, kit, state.action) : undefined;
      }
      const clip = actionClip ?? clips.get(phase.state);
      if (!clip) {
        if (current) {
          mixer.stopAllAction();
          current = undefined;
          outgoing = undefined;
        }
        return false;
      }

      if (!current || current.getClip() !== clip) {
        outgoing?.stop();
        outgoing = current;
        current = mixer.clipAction(clip).reset().play();
        current.paused = true;
        if (outgoing) {
          fadeLeft = Math.min(POSE_CROSSFADE_SECONDS, (actionClip ? state.actionLengthSeconds : clip.duration) / 2);
          current.crossFadeFrom(outgoing, fadeLeft, false);
        }
      }

      const { duration } = clip;
      if (actionClip && state.actionLengthSeconds > 0)
        current.time = duration * Math.min(1, state.actionSeconds / state.actionLengthSeconds);
      else
        current.time = CYCLING_STATES.has(phase.state)
          ? phase.stateSeconds % duration
          : Math.min(phase.stateSeconds, duration);
      mixer.update(delta);
      if (outgoing) {
        fadeLeft -= delta;
        if (fadeLeft <= 0) {
          outgoing.stop();
          outgoing = undefined;
        }
      }
      return true;
    },
  };
};
