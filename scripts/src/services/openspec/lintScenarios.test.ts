import { lintScenarios } from "#src/services/openspec/lintScenarios";
import { describe, expect, test } from "vitest";

describe(lintScenarios, () => {
  const SPEC_PATH = "openspec/changes/example/specs/example/spec.md";
  const SCENARIO_HEADING = "#### Scenario: Opens";
  const WHEN_STEP = "- **WHEN** the page loads";
  const THEN_STEP = "- **THEN** the list is shown";
  const PROSE_LINE = "Prose.";

  test("accepts a scenario of WHEN then THEN, with GIVEN and AND steps where they belong", () => {
    expect.hasAssertions();

    const markdown = [
      "### Requirement: Example",
      "The system SHALL example.",
      "",
      "#### Scenario: Refused input",
      "- **GIVEN** a signed-in user",
      "- **WHEN** the user submits an empty name",
      "- **THEN** the form is refused",
      "- **AND** no record is written",
    ].join("\n");

    expect(lintScenarios(SPEC_PATH, markdown)).toStrictEqual([]);
  });

  test("accepts a scenario with no GIVEN step", () => {
    expect.hasAssertions();

    const markdown = [SCENARIO_HEADING, WHEN_STEP, THEN_STEP].join("\n");

    expect(lintScenarios(SPEC_PATH, markdown)).toStrictEqual([]);
  });

  test("reports a scenario with no THEN step", () => {
    expect.hasAssertions();

    const markdown = [SCENARIO_HEADING, WHEN_STEP].join("\n");

    expect(lintScenarios(SPEC_PATH, markdown)).toStrictEqual([
      `${SPEC_PATH}:1: scenario "Opens" must read GIVEN? WHEN THEN, found "WHEN"`,
    ]);
  });

  test("reports a scenario whose THEN comes before its WHEN", () => {
    expect.hasAssertions();

    const markdown = [SCENARIO_HEADING, THEN_STEP, WHEN_STEP].join("\n");

    expect(lintScenarios(SPEC_PATH, markdown)).toStrictEqual([
      `${SPEC_PATH}:1: scenario "Opens" must read GIVEN? WHEN THEN, found "THEN WHEN"`,
    ]);
  });

  test("reports a scenario that holds two behaviours", () => {
    expect.hasAssertions();

    const markdown = ["#### Scenario: Two outcomes", WHEN_STEP, THEN_STEP, "- **THEN** the count is shown"].join("\n");

    expect(lintScenarios(SPEC_PATH, markdown)).toStrictEqual([
      `${SPEC_PATH}:1: scenario "Two outcomes" must read GIVEN? WHEN THEN, found "WHEN THEN THEN"`,
    ]);
  });

  test("reports prose inside a scenario and keeps reading the steps after it", () => {
    expect.hasAssertions();

    const markdown = [SCENARIO_HEADING, PROSE_LINE, WHEN_STEP, THEN_STEP].join("\n");

    expect(lintScenarios(SPEC_PATH, markdown)).toStrictEqual([
      `${SPEC_PATH}:2: scenario "Opens" holds prose; use "- **WHEN** ..." steps only`,
    ]);
  });

  test("ignores prose outside scenarios, so a requirement body is not read as steps", () => {
    expect.hasAssertions();

    const markdown = [
      "## Purpose",
      PROSE_LINE,
      "",
      "### Requirement: Example",
      "The system SHALL example, with prose and a path such as `src/example.ts`.",
      "",
      SCENARIO_HEADING,
      WHEN_STEP,
      THEN_STEP,
      "",
      "## Notes",
      PROSE_LINE,
    ].join("\n");

    expect(lintScenarios(SPEC_PATH, markdown)).toStrictEqual([]);
  });

  test("ends a scenario at a deeper heading, so the prose under it is never read as steps", () => {
    expect.hasAssertions();

    const markdown = [
      SCENARIO_HEADING,
      "- **GIVEN** the page is open",
      WHEN_STEP,
      THEN_STEP,
      "##### Notes",
      "Closing prose under a deeper heading.",
    ].join("\n");

    expect(lintScenarios(SPEC_PATH, markdown)).toStrictEqual([]);
  });
});
