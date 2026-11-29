import { InvalidOperationError, Operation } from "@esposter/shared";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// CI.yaml is read beside this module rather than from the working directory, so a preview run from any folder
// Reads the same file
const CI_WORKFLOW_URL = new URL("../../../../../.github/workflows/CI.yaml", import.meta.url);
// The coverage job's matrix, the one line every `Coverage (n)` required context is derived from
const SHARD_LIST_REGEX = /^\s+shard: \[(?<shards>[\d, ]+)\]$/mu;

// Each shard the coverage matrix runs, in the workflow's own order: the list the ruleset requires one context per
export const readCoverageShards = (): number[] => {
  const shards = SHARD_LIST_REGEX.exec(readFileSync(fileURLToPath(CI_WORKFLOW_URL), "utf8"))?.groups?.shards;
  if (shards === undefined) throw new InvalidOperationError(Operation.Read, "CI.yaml", "has no coverage shard list");
  return shards.split(",").map((shard) => Number(shard.trim()));
};
