import { parseProposalTasks } from "#src/services/fleet/parseProposalTasks";
import { describe, expect, test } from "vitest";

describe(parseProposalTasks, () => {
  const OTHER_CHANGE = "genshin-x";

  test("a task holds its change's phase unless it names another", () => {
    expect.hasAssertions();

    expect(
      parseProposalTasks("- [ ] 1.1 [phase 6] text\n- [ ] 1.2 text\n- [ ] 1.3 [phase 8] text\n", 4).tasks,
    ).toStrictEqual([
      { blockerChange: "", blockerTask: "", isDone: false, number: "1.1", phase: 6 },
      { blockerChange: "", blockerTask: "", isDone: false, number: "1.2", phase: 4 },
      { blockerChange: "", blockerTask: "", isDone: false, number: "1.3", phase: 4 },
    ]);
  });

  test("a task's waits marker names the change and task it waits on, after its phase marker", () => {
    expect.hasAssertions();

    expect(
      parseProposalTasks(
        "- [ ] 1.1 [phase 0] [waits: genshin-assets-interface-art task 1.1] text\n- [ ] 1.2 [waits: genshin-x task 2.10] text\n",
        4,
      ).tasks,
    ).toStrictEqual([
      { blockerChange: "genshin-assets-interface-art", blockerTask: "1.1", isDone: false, number: "1.1", phase: 0 },
      { blockerChange: OTHER_CHANGE, blockerTask: "2.10", isDone: false, number: "1.2", phase: 4 },
    ]);
  });

  test("a change's pick phase is its lowest open task's", () => {
    expect.hasAssertions();

    expect(parseProposalTasks("- [x] 1.1 text\n- [ ] 1.2 [phase 6] text\n", 4)).toStrictEqual({
      pickPhase: 6,
      tasks: [
        { blockerChange: "", blockerTask: "", isDone: true, number: "1.1", phase: 4 },
        { blockerChange: "", blockerTask: "", isDone: false, number: "1.2", phase: 6 },
      ],
    });
  });

  test("a change's pick phase is its lowest open task's with no waits marker", () => {
    expect.hasAssertions();

    expect(
      parseProposalTasks(`- [ ] 1.1 [phase 2] [waits: ${OTHER_CHANGE} task 1.1] text\n- [ ] 1.2 [phase 5] text\n`, 4)
        .pickPhase,
    ).toBe(5);
  });

  test("a change whose every open task waits on a marker is picked at no phase", () => {
    expect.hasAssertions();

    expect(parseProposalTasks(`- [ ] 1.1 [waits: ${OTHER_CHANGE} task 1.1] text\n`, 4).pickPhase).toBeUndefined();
  });

  test("a done task's marker is read but never sets the pick phase", () => {
    expect.hasAssertions();

    expect(
      parseProposalTasks(
        `- [ ] 1.1 [phase 6] text\n- [ ] 1.2 text\n- [x] 1.3 [phase 2] text\n- [x] 1.4 [waits: ${OTHER_CHANGE} task 2.1] text\n`,
        4,
      ),
    ).toStrictEqual({
      pickPhase: 4,
      tasks: [
        { blockerChange: "", blockerTask: "", isDone: false, number: "1.1", phase: 6 },
        { blockerChange: "", blockerTask: "", isDone: false, number: "1.2", phase: 4 },
        { blockerChange: "", blockerTask: "", isDone: true, number: "1.3", phase: 2 },
        { blockerChange: OTHER_CHANGE, blockerTask: "2.1", isDone: true, number: "1.4", phase: 4 },
      ],
    });
  });
});
