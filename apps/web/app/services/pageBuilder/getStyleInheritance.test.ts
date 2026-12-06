import { StyleBreakpoint } from "#shared/models/pageBuilder/StyleBreakpoint";
import { StyleState } from "#shared/models/pageBuilder/StyleState";
import { STYLE_BREAKPOINT_TITLE_MAP } from "#src/services/pageBuilder/constants";
import { getStyleInheritance } from "#src/services/pageBuilder/getStyleInheritance";
import { describe, expect, test } from "vitest";

describe(getStyleInheritance, () => {
  test("a field shows the inherited value and where it comes from", () => {
    expect.hasAssertions();

    const style = { [StyleBreakpoint.Base]: { [StyleState.Default]: { color: "red" } } };

    expect(getStyleInheritance(style, StyleBreakpoint.Tablet, StyleState.Default, "color")).toStrictEqual({
      from: STYLE_BREAKPOINT_TITLE_MAP[StyleBreakpoint.Base],
      value: "red",
    });
  });

  test("a hover field inherits a wider breakpoint's hover before its own breakpoint's default", () => {
    expect.hasAssertions();

    const style = {
      [StyleBreakpoint.Base]: { [StyleState.Hover]: { color: "red" } },
      [StyleBreakpoint.Tablet]: { [StyleState.Default]: { color: "green" } },
    };

    expect(getStyleInheritance(style, StyleBreakpoint.Tablet, StyleState.Hover, "color")).toStrictEqual({
      from: STYLE_BREAKPOINT_TITLE_MAP[StyleBreakpoint.Base],
      value: "red",
    });
  });

  test("a hover field with no hover of its own falls back to its default", () => {
    expect.hasAssertions();

    const style = { [StyleBreakpoint.Base]: { [StyleState.Default]: { color: "red" } } };

    expect(getStyleInheritance(style, StyleBreakpoint.Base, StyleState.Hover, "color")).toStrictEqual({
      from: StyleState.Default,
      value: "red",
    });
  });
});
