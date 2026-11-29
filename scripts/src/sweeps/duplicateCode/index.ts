import { DUPLICATE_CODE_IGNORED_GLOBS, DUPLICATE_CODE_TEST_GLOBS } from "#src/services/sweeps/duplicateCode/constants";
import { readDuplicateCodeFindings } from "#src/services/sweeps/duplicateCode/readDuplicateCodeFindings";
import { runCommand } from "#src/services/timing/runCommand";
import { defineCommand } from "citty";

// Prints rather than exits non-zero: a finder for the sweep rather than its gate, since the pass reads the list and
// Decides which of two copies owns the code (`.agents/ledgers/quality/duplicate-code.md`).
await runCommand(
  defineCommand({
    args: {
      tests: {
        default: false,
        description: "Read the test, type-test and bench files too, which the gate leaves out",
        type: "boolean",
      },
    },
    meta: {
      description:
        "Lists the code two files share, longest first, with import blocks left out and the test files left out unless --tests reads them",
      name: "ai:sweep:duplicate-code",
    },
    run({ args }) {
      const ignoredGlobs = args.tests
        ? DUPLICATE_CODE_IGNORED_GLOBS.filter((glob) => !DUPLICATE_CODE_TEST_GLOBS.includes(glob))
        : DUPLICATE_CODE_IGNORED_GLOBS;
      const findings = readDuplicateCodeFindings(ignoredGlobs);
      for (const finding of findings) console.info(`${finding.lines} ${finding.paths.join(" | ")}`);
      console.info(`${findings.length} findings`);
    },
  }),
);
