import { StyleBreakpoint } from "#shared/models/pageBuilder/StyleBreakpoint";
import { StyleState } from "#shared/models/pageBuilder/StyleState";
import { setStyleProperty } from "#src/services/pageBuilder/setStyleProperty";
import { describe, expect, test } from "vitest";

describe(setStyleProperty, () => {
  const TEST_COLOR = "red";
  const TEST_WIDTH = "10px";

  test("reset removes an override", () => {
    expect.hasAssertions();

    const style = { [StyleBreakpoint.Base]: { [StyleState.Default]: { color: TEST_COLOR, width: TEST_WIDTH } } };

    expect(setStyleProperty(style, StyleBreakpoint.Base, StyleState.Default, "color", "")).toStrictEqual({
      [StyleBreakpoint.Base]: { [StyleState.Default]: { width: TEST_WIDTH } },
    });
  });

  test("a reset that empties a breakpoint leaves no empty object", () => {
    expect.hasAssertions();

    const style = {
      [StyleBreakpoint.Base]: { [StyleState.Default]: { color: TEST_COLOR } },
      [StyleBreakpoint.Tablet]: { [StyleState.Default]: { width: TEST_WIDTH } },
    };

    expect(setStyleProperty(style, StyleBreakpoint.Base, StyleState.Default, "color", "")).toStrictEqual({
      [StyleBreakpoint.Tablet]: { [StyleState.Default]: { width: TEST_WIDTH } },
    });
  });

  test("a value is set at its breakpoint and state alone", () => {
    expect.hasAssertions();

    expect(setStyleProperty(undefined, StyleBreakpoint.Tablet, StyleState.Hover, "color", TEST_COLOR)).toStrictEqual({
      [StyleBreakpoint.Tablet]: { [StyleState.Hover]: { color: TEST_COLOR } },
    });
  });
});
