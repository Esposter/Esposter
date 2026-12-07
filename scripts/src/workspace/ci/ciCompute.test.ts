import { CI_WORKFLOW_FILE } from "#src/services/ci/constants";
import { readRepositoryFile } from "#src/workspace/readRepositoryFile.test";
import { assert, describe, expect, test } from "vitest";

describe("ciCompute", () => {
  // The ruleset requires `Merge Coverage` and no shard, and GitHub scores a skipped required check as passing. So this
  // Job must run whatever its dependencies did, and fail unless the selection and every shard it called for succeeded
  test("a failed selection fails the gate", () => {
    expect.hasAssertions();

    const job = /^ {2}coverage-merge:\n(?<body>(?: {4}.*\n|\n)+)/mu.exec(
      readRepositoryFile(`.github/workflows/${CI_WORKFLOW_FILE}`),
    )?.groups?.body;
    assert.exists(job);

    // The job's own condition, then the gate step's
    expect(job).toContain("!cancelled() && needs.commit.outputs.checked != 'true' }}\n");
    expect(job).toContain(
      "contains(needs.*.result, 'failure') || contains(needs.*.result, 'cancelled') || needs.build-packages.result != 'success' || needs.select.result != 'success' || (needs.select.outputs.shards != '[]' && needs.coverage.result != 'success') }}\n        run: exit 1",
    );
  });
});
