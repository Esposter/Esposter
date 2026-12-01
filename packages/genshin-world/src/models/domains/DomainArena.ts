import type { DomainChallengeLevel } from "#src/models/domains/DomainChallengeLevel";
import type { DomainKind } from "#src/models/domains/DomainKind";
import type { TreeArtifact } from "#src/models/domains/TreeArtifact";
import type { RewardItem } from "#src/models/reward/RewardItem";
import type { GroundPoint } from "genshin-engine";

// The arena a domain's level is entered into: its stand-in beside the entrance, the level it runs, and the reward items
// Its tree grants when cleared
export interface DomainArena {
  areaId: string;
  artifactSetIds: readonly number[];
  center: GroundPoint;
  disorder: string;
  domainKind: DomainKind;
  enemyLevel: number;
  entryId: number;
  // Whether the level is its domain's highest tier, which a weekly boss's clear of marks for its first clear to claim
  isTopTier: boolean;
  level: DomainChallengeLevel;
  // The epoch millisecond the arena was entered, which names each wave's camp apart from the one before
  startedAt: number;
  treeArtifacts: TreeArtifact[];
  treeRewards: RewardItem[];
}
