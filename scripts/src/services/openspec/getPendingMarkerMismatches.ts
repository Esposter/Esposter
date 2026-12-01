import type { OpenChange } from "#src/models/openspec/OpenChange";

import { parseProposalTasks } from "#src/services/fleet/parseProposalTasks";

// A `[pending` marker as written in any case and spacing, through its closing bracket
const MARKER_TEXT_REGEX = /\[\s*pending\b[^\]]*\]/giu;
const MARKER_REGEX = /^\[pending: (?<change>[a-z0-9-]+) task (?<task>\d+(?:\.\d+)*)\]$/u;
// Every `[pending: <change> task <n>]` marker in a page's text that cannot be kept: one that does not read, one whose
// Change is not open, one whose task the change lacks and one whose task is ticked, since the text it marks was true
// Only until that task shipped. A marker written as a placeholder, with its `<change>` angle brackets, is a
// Description of the form and is skipped. Each mismatch is one message, so a page's markers read in order
export const getPendingMarkerMismatches = (
  pages: readonly { path: string; text: string }[],
  changes: readonly Pick<OpenChange, "id" | "tasksText">[],
): string[] => {
  const changeTasksMap = new Map(
    changes.map(({ id, tasksText }) => [id, parseProposalTasks(tasksText, undefined).tasks]),
  );
  return pages.flatMap(({ path, text }) =>
    (text.match(MARKER_TEXT_REGEX) ?? []).flatMap((marker) => {
      if (marker.includes("<")) return [];

      const { change = "", task = "" } = MARKER_REGEX.exec(marker)?.groups ?? {};
      if (!change) return [`${path}: "${marker}" does not read as a pending marker`];

      const tasks = changeTasksMap.get(change);
      if (!tasks) return [`${path}: "${marker}" names ${change}, which is not an open change`];

      const pendingTask = tasks.find(({ number }) => number === task);
      if (!pendingTask) return [`${path}: "${marker}" names task ${task}, which ${change} does not have`];
      return pendingTask.isDone
        ? [
            `${path}: "${marker}" names a task that is done, so delete the text it marks or state it as the current shape`,
          ]
        : [];
    }),
  );
};
