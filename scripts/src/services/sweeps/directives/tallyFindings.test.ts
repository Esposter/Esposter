import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { SELECTOR_BAN_RULE_CODE } from "#src/services/sweeps/directives/constants";
import { tallyFindings } from "#src/services/sweeps/directives/tallyFindings";
import { describe, expect, test } from "vitest";

describe(tallyFindings, () => {
  const LIST = "restrictedSyntaxes";
  const MESSAGE = "Use the listed replacement.";

  test("a selector ban finding is attributed to its entry", () => {
    expect.hasAssertions();

    expect(
      tallyFindings(
        [{ code: SELECTOR_BAN_RULE_CODE, filename: `apps/web/${TEST_FILENAME}.ts`, message: MESSAGE }],
        [{ list: LIST, message: MESSAGE }],
      ),
    ).toStrictEqual({
      findings: [{ code: SELECTOR_BAN_RULE_CODE, generated: 0, handWritten: 1 }],
      selectorEntries: [{ generated: 0, handWritten: 1, list: LIST, message: MESSAGE }],
    });
  });

  test("a selector ban with no findings", () => {
    expect.hasAssertions();

    expect(tallyFindings([], [{ list: LIST, message: MESSAGE }])).toStrictEqual({
      findings: [],
      selectorEntries: [{ generated: 0, handWritten: 0, list: LIST, message: MESSAGE }],
    });
  });
});
