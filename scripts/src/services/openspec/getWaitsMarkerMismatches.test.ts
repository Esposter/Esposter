import { getWaitsMarkerMismatches } from "#src/services/openspec/getWaitsMarkerMismatches";
import { describe, expect, test } from "vitest";

describe(getWaitsMarkerMismatches, () => {
  const FIRST = "genshin-first";
  const SECOND = "genshin-second";
  const SECOND_TASKS = "- [ ] 2.1 text\n";

  test("reports nothing for a marker that reads and names an open change and a task it has", () => {
    expect.hasAssertions();

    expect(
      getWaitsMarkerMismatches([
        { id: FIRST, tasksText: `- [ ] 1.1 [phase 2] [waits: ${SECOND} task 2.1] text\n` },
        { id: SECOND, tasksText: SECOND_TASKS },
      ]),
    ).toStrictEqual([]);
  });

  test("reports a marker the parser does not read, whether it is a range, lacks its task word or is misspelt", () => {
    expect.hasAssertions();

    const markers = [
      `[waits: ${SECOND} task 2.1-2.3]`,
      `[waits: ${SECOND} 2.1]`,
      `[wait: ${SECOND} task 2.1]`,
      `[Waits: ${SECOND} task 2.1]`,
    ];

    expect(
      getWaitsMarkerMismatches([
        { id: FIRST, tasksText: markers.map((marker) => `- [ ] 1.1 ${marker} text`).join("\n") },
        { id: SECOND, tasksText: SECOND_TASKS },
      ]),
    ).toStrictEqual(markers.map((marker) => `${FIRST}: "${marker}" does not read as a waits marker on a task`));
  });

  test("reports a line holding two markers, since the parser reads only the first", () => {
    expect.hasAssertions();

    const line = `- [ ] 1.1 [waits: ${SECOND} task 2.1] [waits: ${SECOND} task 2.1] text`;

    expect(
      getWaitsMarkerMismatches([
        { id: FIRST, tasksText: line },
        { id: SECOND, tasksText: SECOND_TASKS },
      ]),
    ).toStrictEqual([`${FIRST}: "${line}" holds 2 waits markers, and only one is read`]);
  });

  test("reports a waits marker written before its phase marker, since the parser drops the phase after it", () => {
    expect.hasAssertions();

    const line = `- [ ] 1.1 [waits: ${SECOND} task 2.1] [phase 2] text`;

    expect(
      getWaitsMarkerMismatches([
        { id: FIRST, tasksText: line },
        { id: SECOND, tasksText: SECOND_TASKS },
      ]),
    ).toStrictEqual([`${FIRST}: "[waits: ${SECOND} task 2.1]" comes before a phase marker the parser does not read`]);
  });

  test("reports a marker naming a change that is not open", () => {
    expect.hasAssertions();

    expect(
      getWaitsMarkerMismatches([{ id: FIRST, tasksText: "- [ ] 1.1 [waits: genshin-gone task 2.1] text\n" }]),
    ).toStrictEqual([`${FIRST}: "[waits: genshin-gone task 2.1]" names genshin-gone, which is not an open change`]);
  });

  test("reports a marker naming a task number its change does not have", () => {
    expect.hasAssertions();

    expect(
      getWaitsMarkerMismatches([
        { id: FIRST, tasksText: `- [ ] 1.1 [waits: ${SECOND} task 2.2] text\n` },
        { id: SECOND, tasksText: SECOND_TASKS },
      ]),
    ).toStrictEqual([`${FIRST}: "[waits: ${SECOND} task 2.2]" names task 2.2, which ${SECOND} does not have`]);
  });
});
