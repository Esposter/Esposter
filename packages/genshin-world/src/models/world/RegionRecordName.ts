import type { GameDataKeys } from "#src/generated/gameDataKeys";

// The name of a record any region the lock holds has of its own
export type RegionRecordName = {
  [TRegion in keyof typeof GameDataKeys.regions]: keyof (typeof GameDataKeys.regions)[TRegion];
}[keyof typeof GameDataKeys.regions];
