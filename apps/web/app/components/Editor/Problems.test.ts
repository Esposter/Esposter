// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import EditorProblems from "#src/components/Editor/Problems.vue";
import { EditorFindingSeverity } from "#src/models/editor/EditorFindingSeverity";
import { takeOne } from "@esposter/shared";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";

// The layers tree titles a node; the id stands in for its title, so a row's title reads back the node it names
const getNodeTitle = (nodeId: string) => nodeId;

describe("editorProblems", () => {
  // A name clash is one message against each of the two questions that share the name
  const message = v7();
  const firstNodeId = v7();
  const secondNodeId = v7();
  const findings = [
    { message, nodeId: firstNodeId, severity: EditorFindingSeverity.Error },
    { message, nodeId: secondNodeId, severity: EditorFindingSeverity.Error },
  ];

  test("the problems surface lists each finding with its node", async () => {
    expect.hasAssertions();

    const component = await mountSuspendedInHost(EditorProblems, { props: { findings, getNodeTitle } });
    const rows = component.get('[role="dialog"]').findAll("button");

    expect(rows).toHaveLength(2);
    expect(takeOne(rows, 0).text()).toContain(firstNodeId);
    expect(takeOne(rows, 0).text()).toContain(message);
    expect(takeOne(rows, 1).text()).toContain(secondNodeId);
    expect(takeOne(rows, 1).text()).toContain(message);
  });

  test("a document with no findings shows no count", async () => {
    expect.hasAssertions();

    const component = await mountSuspendedInHost(EditorProblems, { props: { findings: [], getNodeTitle } });

    expect(component.find("button").exists()).toBe(false);
  });

  test("choosing a finding selects its node", async () => {
    expect.hasAssertions();

    const onSelect = vi.fn<(nodeId: string) => void>();
    const component = await mountSuspendedInHost(EditorProblems, {
      attrs: { onSelect },
      props: { findings, getNodeTitle },
    });
    await takeOne(component.get('[role="dialog"]').findAll("button"), 1).trigger("click");

    expect(onSelect.mock.calls).toStrictEqual([[secondNodeId]]);
  });
});
