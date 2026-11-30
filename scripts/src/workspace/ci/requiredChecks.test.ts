import { CI_WORKFLOW_FILE } from "#src/services/ci/constants";
import { readRepositoryFile } from "#src/workspace/readRepositoryFile.test";
import { assert, describe, expect, test } from "vitest";

describe("requiredChecks", () => {
  const CI_WORKFLOW_PATH = `.github/workflows/${CI_WORKFLOW_FILE}`;
  // The branch ruleset requires each check by the name a CI job reports, and nothing else ties the two files: a
  // Context no job reports is never satisfied and blocks every merge
  const rulesetSource = readRepositoryFile("apps/infra/src/github/rulesets/queueStatusChecks.ts");
  const workflowSource = [CI_WORKFLOW_PATH, ".github/workflows/build-packages.yaml"]
    .map((path) => readRepositoryFile(path))
    .join("\n");

  test("every required context names a job the workflows define", () => {
    expect.hasAssertions();

    // A job's own name sits at the job's indent and a matrix job's at its `include` entries', so a step's name — which
    // Reports no check — never counts
    const jobNames = new Set(
      Array.from(workflowSource.matchAll(/^(?: {4}| {10}- )name: (?<name>.+)$/gmu), ({ groups }) => groups?.name),
    );
    // A reusable workflow reports under its caller's job id, so only the called job's own name is the workflow's
    const contexts = Array.from(
      rulesetSource.matchAll(/^\s+\{ context: "(?:[\w-]+ \/ )?(?<context>[^"]+)" \},$/gmu),
      ({ groups }) => groups?.context,
    );

    assert.isNotEmpty(contexts);

    expect(contexts.filter((context) => !jobNames.has(context))).toStrictEqual([]);
  });
});
