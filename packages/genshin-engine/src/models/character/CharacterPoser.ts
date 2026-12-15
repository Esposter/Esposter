import type { CharacterPoseUpdate } from "#src/models/character/CharacterPoseUpdate";

export interface CharacterPoser {
  dispose: () => void;
  update: (update: CharacterPoseUpdate) => void;
}
