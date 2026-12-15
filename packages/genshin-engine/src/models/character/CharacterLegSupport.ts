import type { CharacterPoseUpdate } from "#src/models/character/CharacterPoseUpdate";
import type { PoseGait } from "#src/models/character/PoseGait";

export interface CharacterLegSupport {
  beginTransition: () => void;
  dispose: () => void;
  strides: ReadonlyMap<PoseGait, number>;
  update: (
    gait: PoseGait | undefined,
    stridePhase: number,
    stride: number,
    weight: number,
    checkIsRotationControlled: CharacterPoseUpdate["checkIsRotationControlled"],
  ) => void;
}
