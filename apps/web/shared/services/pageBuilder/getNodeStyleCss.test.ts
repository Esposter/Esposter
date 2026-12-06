import { StyleBreakpoint } from "#shared/models/pageBuilder/StyleBreakpoint";
import { StyleState } from "#shared/models/pageBuilder/StyleState";
import { buttonNodeType } from "#shared/services/pageBuilder/buttonNodeType";
import { MOBILE_BREAKPOINT_WIDTH, TABLET_BREAKPOINT_WIDTH } from "#shared/services/pageBuilder/constants";
import { TEST_ID, TEST_OTHER_ID } from "#shared/services/pageBuilder/constants.test";
import { createButton } from "#shared/services/pageBuilder/createButton.test";
import { getNodeStyleCss } from "#shared/services/pageBuilder/getNodeStyleCss";
import { describe, expect, test } from "vitest";

describe(getNodeStyleCss, () => {
  test("a style applies only to the node it was set on", () => {
    expect.hasAssertions();

    const styled = createButton(TEST_ID, { [StyleBreakpoint.Base]: { [StyleState.Default]: { color: "red" } } });
    const plain = createButton(TEST_OTHER_ID);

    expect({
      plain: getNodeStyleCss(plain, buttonNodeType),
      styled: getNodeStyleCss(styled, buttonNodeType),
    }).toStrictEqual({ plain: "", styled: ".pb-a {\n  color: red;\n}" });
  });

  test("a tablet override applies at 991 pixels and below", () => {
    expect.hasAssertions();

    const node = createButton(TEST_ID, {
      [StyleBreakpoint.Base]: { [StyleState.Default]: { "font-size": "20px" } },
      [StyleBreakpoint.Tablet]: { [StyleState.Default]: { "font-size": "16px" } },
    });

    expect(getNodeStyleCss(node, buttonNodeType)).toBe(
      `.pb-a {\n  font-size: 20px;\n}\n@media (max-width: ${TABLET_BREAKPOINT_WIDTH}px) {\n  .pb-a {\n    font-size: 16px;\n  }\n}`,
    );
  });

  test("a mobile override wins over a tablet override", () => {
    expect.hasAssertions();

    const node = createButton(TEST_ID, {
      [StyleBreakpoint.Mobile]: { [StyleState.Default]: { "font-size": "14px" } },
      [StyleBreakpoint.Tablet]: { [StyleState.Default]: { "font-size": "16px" } },
    });

    expect(getNodeStyleCss(node, buttonNodeType)).toBe(
      `@media (max-width: ${TABLET_BREAKPOINT_WIDTH}px) {\n  .pb-a {\n    font-size: 16px;\n  }\n}\n@media (max-width: ${MOBILE_BREAKPOINT_WIDTH}px) {\n  .pb-a {\n    font-size: 14px;\n  }\n}`,
    );
  });

  test("a hover style also applies when a reader tabs to a button", () => {
    expect.hasAssertions();

    const node = createButton(TEST_ID, { [StyleBreakpoint.Base]: { [StyleState.Hover]: { color: "red" } } });

    expect(getNodeStyleCss(node, buttonNodeType)).toBe(".pb-a:hover, .pb-a:focus-visible {\n  color: red;\n}");
  });
});
