import type { LocomotionPhase } from "#src/models/locomotion/LocomotionPhase";
import type { Bone } from "three";

export interface CharacterPoseUpdate {
  checkIsRotationControlled?: ((bone: Bone) => boolean) | undefined;
  delta: number;
  phase: LocomotionPhase;
  travelMetres: number;
}
