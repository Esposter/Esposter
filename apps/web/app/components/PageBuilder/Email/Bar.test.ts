// @vitest-environment nuxt
import type { EditorFinding } from "#src/models/editor/EditorFinding";

import { TEST_ID } from "#shared/services/pageBuilder/constants.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import PageBuilderEmailBar from "#src/components/PageBuilder/Email/Bar.vue";
import { EditorFindingSeverity } from "#src/models/editor/EditorFindingSeverity";
import { EmailView } from "#src/models/pageBuilder/EmailView";
import { emailKind } from "#src/services/pageBuilder/emailKind";
import { usePageBuilderCanvasStore } from "#src/store/pageBuilder/canvas";
import { usePageBuilderDocumentStore } from "#src/store/pageBuilder/document";
import { takeOne } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { assert, describe, expect, onTestFinished, test } from "vitest";

const getNodeTitle = (nodeId: string) => nodeId;
const mountBar = async (findings: EditorFinding[] = []) => {
  const component = await mountSuspendedInHost(PageBuilderEmailBar, {
    attachTo: document.body,
    props: { error: "", findings, getNodeTitle, modelValue: EmailView.Design, resourceId: TEST_ID },
  });
  onTestFinished(() => {
    component.unmount();
  });
  return component;
};

describe("pageBuilderEmailBar", () => {
  const overflowLabel = "More email actions";
  const message = "a";

  test("import MJML is in the overflow menu", async () => {
    expect.hasAssertions();

    const component = await mountBar();

    // The closed menu keeps its items in the document, so what the bar itself draws is the controls outside the menu
    const barControlTitles = component
      .findAll("button")
      .filter((control) => control.element.closest('[role="menu"]') === null)
      .map((control) => control.text());

    expect(barControlTitles).toMatchInlineSnapshot(`
      [
        "Design",
        "Preview",
        "Desktop",
        "Tablet",
        "Mobile",
        "",
      ]
    `);

    await component.get(`[aria-label="${overflowLabel}"]`).trigger("keydown", { key: "ArrowDown" });
    await flushPromises();
    // An item's text carries the space its mark leaves, which is not part of its title
    const menuItemTitles = Array.from(document.querySelectorAll('[role="menuitem"]'), (item) =>
      item.textContent.trim(),
    );

    expect(menuItemTitles).toMatchInlineSnapshot(`
      [
        "Import MJML",
      ]
    `);
  });

  test("choosing an email finding selects its node", async () => {
    expect.hasAssertions();

    const nodeId = v7();
    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { getSelectedNodeId } = pageBuilderCanvasStore;
    const component = await mountBar([{ message, nodeId, severity: EditorFindingSeverity.Error }]);
    await takeOne(component.get('[role="dialog"]').findAll("button"), 0).trigger("click");

    expect(getSelectedNodeId(TEST_ID)).toBe(nodeId);
  });

  test("editing the preview text writes the root's preview", async () => {
    expect.hasAssertions();

    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getEmailDocument, setEmailDocument } = pageBuilderDocumentStore;
    setEmailDocument(TEST_ID, emailKind, { content: [], root: { props: { lang: "", title: "" } } });
    const component = await mountBar();
    await component.get("input").setValue(message);

    expect(getEmailDocument(TEST_ID)?.root.props.preview).toBe(message);
  });

  test("the preview text shows the length its schema allows beside the field", async () => {
    expect.hasAssertions();

    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setEmailDocument } = pageBuilderDocumentStore;
    setEmailDocument(TEST_ID, emailKind, { content: [], root: { props: { lang: "", title: "" } } });
    const component = await mountBar();

    // The field is the one its label names, and what it draws is that label's own box: the label, hint and counter
    const previewLabel = component.findAll("label").find((label) => label.text() === "Preview text");

    assert.exists(previewLabel);

    expect(previewLabel.element.parentElement?.textContent.trim()).toMatchInlineSnapshot(
      `"Preview text The line an inbox shows beside the subject0 / 140"`,
    );
  });
});
