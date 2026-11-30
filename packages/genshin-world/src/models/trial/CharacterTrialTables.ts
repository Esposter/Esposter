import type { TrialAvatar } from "#src/models/trial/TrialAvatar";
import type { TrialBuild } from "#src/models/trial/TrialBuild";
import type { TrialReliquary } from "#src/models/trial/TrialReliquary";
import type { TrialReward } from "#src/models/trial/TrialReward";
import type { TrialStage } from "#src/models/trial/TrialStage";
import type { TrialTemplate } from "#src/models/trial/TrialTemplate";

// The character trials' published tables: the trial avatars, builds, reliquaries, first-clear rewards, stages and
// Templates
export interface CharacterTrialTables {
  avatars: Record<string, TrialAvatar>;
  builds: Record<string, TrialBuild>;
  reliquaries: Record<string, TrialReliquary>;
  rewards: Record<string, TrialReward[]>;
  stages: Record<string, TrialStage>;
  templates: TrialTemplate[];
}
