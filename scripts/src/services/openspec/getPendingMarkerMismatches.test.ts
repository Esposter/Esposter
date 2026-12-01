import { getPendingMarkerMismatches } from "#src/services/openspec/getPendingMarkerMismatches";
import { describe, expect, test } from "vitest";

const marker = (change: string, task: string): string => `[pending: ${change} task ${task}]`;

describe(getPendingMarkerMismatches, () => {
  const CHANGE = "lint-first";
  const PATH = "skill.md";
  const OPEN_TASKS = "- [ ] 2.2 text\n";
  const read = (text: string, tasksText = OPEN_TASKS): string[] =>
    getPendingMarkerMismatches([{ path: PATH, text }], [{ id: CHANGE, tasksText }]);

  test("reports nothing for a marker naming an open change and a task not yet ticked", () => {
    expect.hasAssertions();

    expect(read(`The check is not on yet ${marker(CHANGE, "2.2")}.`)).toStrictEqual([]);
  });

  test("reports a marker whose task is ticked, so the text it marks is stale", () => {
    expect.hasAssertions();

    expect(read(`Text ${marker(CHANGE, "2.2")}.`, "- [x] 2.2 text\n")).toStrictEqual([
      `${PATH}: "${marker(CHANGE, "2.2")}" names a task that is done, so delete the text it marks or state it as the current shape`,
    ]);
  });

  test("reports a marker whose change is not open", () => {
    expect.hasAssertions();

    expect(read(`Text ${marker("lint-shipped", "2.2")}.`)).toStrictEqual([
      `${PATH}: "${marker("lint-shipped", "2.2")}" names lint-shipped, which is not an open change`,
    ]);
  });

  test("reports a marker whose task the change lacks", () => {
    expect.hasAssertions();

    expect(read(`Text ${marker(CHANGE, "9.9")}.`)).toStrictEqual([
      `${PATH}: "${marker(CHANGE, "9.9")}" names task 9.9, which ${CHANGE} does not have`,
    ]);
  });

  test("reports a marker that does not read, whether it lacks its task word or is misspelt", () => {
    expect.hasAssertions();

    expect(read(`A [pending: ${CHANGE} 2.2] and a [Pending: ${CHANGE} task 2.2].`)).toStrictEqual([
      `${PATH}: "[pending: ${CHANGE} 2.2]" does not read as a pending marker`,
      `${PATH}: "[Pending: ${CHANGE} task 2.2]" does not read as a pending marker`,
    ]);
  });

  test("skips a placeholder that describes the form", () => {
    expect.hasAssertions();

    expect(read("A marker is `[pending: <change> task <n>]`.")).toStrictEqual([]);
  });
});
