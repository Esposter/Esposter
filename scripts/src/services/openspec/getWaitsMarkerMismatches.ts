import type { ProposalTask } from "#src/models/fleet/ProposalTask";
import type { OpenChange } from "#src/models/openspec/OpenChange";

import { parseProposalTasks } from "#src/services/fleet/parseProposalTasks";

// A `[waits` marker as written in any case and spacing, through its closing bracket, so a message quotes it and not
// The whole line
const MARKER_TEXT_REGEX = /\[\s*waits?\b[^\]]*\]?/giu;

// Every marker in an open change's tasks that the parser does not read as exactly one waits marker on a task line, and
// Every one it does read that names a change which is not open or a task that change lacks. Each mismatch is one
// Message, so a change's tasks read in order
export const getWaitsMarkerMismatches = (changes: readonly Pick<OpenChange, "id" | "tasksText">[]): string[] => {
  const changeTasksMap = new Map<string, ProposalTask[]>(
    changes.map(({ id, tasksText }): [string, ProposalTask[]] => [id, parseProposalTasks(tasksText, undefined).tasks]),
  );
  return changes.flatMap(({ id, tasksText }) =>
    tasksText.split(/\r?\n/u).flatMap((line) => {
      const markers = line.match(MARKER_TEXT_REGEX) ?? [];
      if (markers.length === 0) return [];
      if (markers.length > 1)
        return [`${id}: "${line.trim()}" holds ${markers.length} waits markers, and only one is read`];

      const [marker = ""] = markers;
      const [task] = parseProposalTasks(line, undefined).tasks;
      if (!task?.blockerChange) return [`${id}: "${marker}" does not read as a waits marker on a task`];
      // The parser reads a phase marker only before a waits marker, so one written after it is dropped without a word
      if (line.indexOf("[phase ") > line.indexOf(marker))
        return [`${id}: "${marker}" comes before a phase marker the parser does not read`];

      const blockerTasks = changeTasksMap.get(task.blockerChange);
      if (!blockerTasks) return [`${id}: "${marker}" names ${task.blockerChange}, which is not an open change`];
      if (!blockerTasks.some(({ number }) => number === task.blockerTask))
        return [`${id}: "${marker}" names task ${task.blockerTask}, which ${task.blockerChange} does not have`];
      return [];
    }),
  );
};
