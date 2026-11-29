import type { ProposalTaskReading } from "#src/models/fleet/ProposalTaskReading";

import { MAX_GENSHIN_PHASE } from "#src/services/fleet/constants";

// `- [ ] 3.1 [phase 6] [waits: genshin-x task 2.4] Text`: a checkbox, the task's number, then optional markers naming
// A phase other than its Change's and the task it waits on. A phase past the last phase is no marker, so its line reads
// As an ordinary task
const TASK_REGEX =
  /^- \[(?<mark>[ x])\] (?<number>\d+(?:\.\d+)+)(?: \[phase (?<phase>\d)\])?(?: \[waits: (?<blockerChange>[\w-]+) task (?<blockerTask>\d+(?:\.\d+)+)\])?(?!\S)/gmu;

// A change's tasks from its tasks.md text, each holding its marker's phase or else the change's x-phase, and the
// Blocker its waits marker names. The pick phase is the lowest among its open tasks that carry no waits marker, so a
// Task waiting on another change is never picked; a done task's markers are read but never count
export const parseProposalTasks = (text: string, changePhase: number | undefined): ProposalTaskReading => {
  const tasks = Array.from(text.matchAll(TASK_REGEX), ({ groups }) => ({
    isDone: groups?.mark === "x",
    number: groups?.number ?? "",
    phase: groups?.phase === undefined || Number(groups.phase) > MAX_GENSHIN_PHASE ? changePhase : Number(groups.phase),
    blockerChange: groups?.blockerChange || "",
    blockerTask: groups?.blockerTask || "",
  }));
  const openPhases = tasks
    .filter(({ blockerChange, isDone }) => !isDone && !blockerChange)
    .flatMap(({ phase }) => (phase === undefined ? [] : [phase]));
  return { pickPhase: openPhases.length === 0 ? undefined : Math.min(...openPhases), tasks };
};
