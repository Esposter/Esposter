import type { ProposalTask } from "#src/models/fleet/ProposalTask";
import type { OpenChange } from "#src/models/openspec/OpenChange";

import { parseProposalTasks } from "#src/services/fleet/parseProposalTasks";

// A `[waits` marker as written in any case and spacing, through its closing bracket, so a message quotes it and not
// The whole line
const MARKER_TEXT_REGEX = /\[\s*waits?\b[^\]]*\]?/giu;

// Every waits marker in an open change's tasks that the parser does not read as one of its task's blockers, and every
// One it does read that names a change which is not open or a task that change lacks. Each mismatch is one message, so
// A change's tasks read in order
export const getWaitsMarkerMismatches = (changes: readonly Pick<OpenChange, "id" | "tasksText">[]): string[] => {
  const changeTasksMap = new Map<string, ProposalTask[]>(
    changes.map(({ id, tasksText }): [string, ProposalTask[]] => [id, parseProposalTasks(tasksText, undefined).tasks]),
  );
  return changes.flatMap(({ id, tasksText }) =>
    tasksText.split(/\r?\n/u).flatMap((line) => {
      const [task] = parseProposalTasks(line, undefined).tasks;
      return (line.match(MARKER_TEXT_REGEX) ?? []).flatMap((marker) => {
        const blocker = task?.blockers.find(
          ({ change, task: blockerTask }) => `[waits: ${change} task ${blockerTask}]` === marker,
        );
        if (!blocker) return [`${id}: "${marker}" does not read as a waits marker on a task`];
        // The parser reads a phase marker only before a waits marker, so one written after it is dropped without a word
        if (line.indexOf("[phase ") > line.indexOf(marker))
          return [`${id}: "${marker}" comes before a phase marker the parser does not read`];

        const blockerTasks = changeTasksMap.get(blocker.change);
        if (!blockerTasks) return [`${id}: "${marker}" names ${blocker.change}, which is not an open change`];
        if (!blockerTasks.some(({ number }) => number === blocker.task))
          return [`${id}: "${marker}" names task ${blocker.task}, which ${blocker.change} does not have`];
        return [];
      });
    }),
  );
};
