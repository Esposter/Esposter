import { InvalidOperationError, Operation } from "@esposter/shared";
import { findRepositoryRoot } from "@esposter/shared-node/find-repository-root";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// CI.yaml is read from the repository root, found by walking up from this module's folder
// A fixed count of ".." lands in the wrong folder from the one bundled dist/index.js, not from src under vitest
const CI_WORKFLOW_PATH = join(findRepositoryRoot(import.meta.dirname), ".github/workflows/CI.yaml");
// The coverage job's matrix, the one line every `Coverage (n)` required context is derived from
const SHARD_LIST_REGEX = /^\s+shard: \[(?<shards>[\d, ]+)\]$/mu;

// Each shard the coverage matrix runs, in the workflow's own order: the list the ruleset requires one context per
export const readCoverageShards = (): number[] => {
  const shards = SHARD_LIST_REGEX.exec(readFileSync(CI_WORKFLOW_PATH, "utf8"))?.groups?.shards;
  if (shards === undefined) throw new InvalidOperationError(Operation.Read, "CI.yaml", "has no coverage shard list");
  return shards.split(",").map((shard) => Number(shard.trim()));
};
