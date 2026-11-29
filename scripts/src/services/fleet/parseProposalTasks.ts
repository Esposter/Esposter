import type { ProposalBlocker } from "#src/models/fleet/ProposalBlocker";
import type { ProposalTaskReading } from "#src/models/fleet/ProposalTaskReading";

import { MAX_GENSHIN_PHASE } from "#src/services/fleet/constants";

// `- [ ] 3.1 [phase 6] [waits: genshin-x task 2.4] [waits: genshin-y task 1.2] Text`: a checkbox, the task's number, an
// Optional phase marker other than its Change's, then every waits marker it names, one after another. A phase past the
// Last phase is no marker, so its line reads as an ordinary task
const TASK_REGEX =
  /^- \[(?<mark>[ x])\] (?<number>\d+(?:\.\d+)+)(?: \[phase (?<phase>\d)\])?(?<blockers>(?: \[waits: [\w-]+ task \d+(?:\.\d+)+\])*)(?!\S)/gmu;
const BLOCKER_REGEX = /\[waits: (?<change>[\w-]+) task (?<task>\d+(?:\.\d+)+)\]/gu;

const parseBlockers = (text: string): ProposalBlocker[] =>
  Array.from(text.matchAll(BLOCKER_REGEX), ({ groups }) => ({
    change: groups?.change ?? "",
    task: groups?.task ?? "",
  }));

// A change's tasks from its tasks.md text, each holding its marker's phase or else the change's x-phase, and the
// Blockers its waits markers name. The pick phase is the lowest among its open tasks that carry no waits marker, so a
// Task waiting on another change is never picked; a done task's markers are read but never count
export const parseProposalTasks = (text: string, changePhase: number | undefined): ProposalTaskReading => {
  const tasks = Array.from(text.matchAll(TASK_REGEX), ({ groups }) => ({
    blockers: parseBlockers(groups?.blockers ?? ""),
    isDone: groups?.mark === "x",
    number: groups?.number ?? "",
    phase: groups?.phase === undefined || Number(groups.phase) > MAX_GENSHIN_PHASE ? changePhase : Number(groups.phase),
  }));
  const openPhases = tasks
    .filter(({ blockers, isDone }) => !isDone && blockers.length === 0)
    .flatMap(({ phase }) => (phase === undefined ? [] : [phase]));
  return { pickPhase: openPhases.length === 0 ? undefined : Math.min(...openPhases), tasks };
};
