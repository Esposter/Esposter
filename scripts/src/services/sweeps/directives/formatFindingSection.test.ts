import { formatFindingSection } from "#src/services/sweeps/directives/formatFindingSection";
import { describe, expect, test } from "vitest";

describe(formatFindingSection, () => {
  test("a selector ban with no findings", () => {
    expect.hasAssertions();

    expect(
      formatFindingSection([], [{ generated: 0, handWritten: 0, list: "restrictedSyntaxes", message: "Use it." }]),
    ).toStrictEqual(["    clean  restrictedSyntaxes: Use it."]);
  });
});
