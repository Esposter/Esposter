import type { AgentInfo, AgentStatus, EngineInterface } from "claude-code";

import { atom, read, update } from "claude-code";

import type { BackgroundWork } from "../../../types";
import type { StalledWork } from "./getStallNotice";

import { MINUTE_MILLISECONDS } from "../constants";
import { InitialState } from "../InitialState";
import { runDetached } from "../runDetached";
import { checkIsOutputEnded } from "./checkIsOutputEnded";
import { checkIsStalled } from "./checkIsStalled";
import { getStallNotice } from "./getStallNotice";
import { readOutputTail } from "./readOutputTail";

const enabledModsAtom = atom({ key: "enabledMods", plugin: "genshin-mods" } as const, InitialState.enabledMods);
const backgroundWorkAtom = atom(
  { key: "backgroundWork", plugin: "genshin-mods" } as const,
  InitialState.backgroundWork,
);
// An agent is working while pending, running or waiting on background work of its own. An idle one has ended its
// Turn and waits for a message, so it is running nothing
const WORKING_AGENT_STATUSES = new Set<AgentStatus>(["pending", "running", "waiting"]);
// Keeps the session's one stall check running, a minute apart, for as long as the session lasts. A check that fails
// Still arms the next one, so a failed read never ends the watch
export async function watchStalls($: EngineInterface): Promise<void> {
  await Promise.allSettled([checkStalls($)]);
  $.clock.after(MINUTE_MILLISECONDS, () => {
    runDetached(() => watchStalls($));
  });
}
// One check: a run that is no longer followed is dropped, and the rest silent for the threshold are told once, in one
// Prompt
async function checkStalls($: EngineInterface): Promise<void> {
  const { stall: isStallEnabled } = await read($, enabledModsAtom);
  const work = await read($, backgroundWorkAtom);
  if (!isStallEnabled || work.length === 0) return;

  const [agents, now] = await Promise.all([$.agent.list(), $.clock.now()]);
  const judgements = await Promise.all(work.map((item) => judgeWork($, item, agents, now)));
  const droppedIds = new Set(judgements.filter(({ isFollowed }) => !isFollowed).map(({ id }) => id));
  const stalled = judgements.flatMap(({ stalledWork }) => (stalledWork === undefined ? [] : [stalledWork]));
  // The list is read again before anything is sent: a run a clear or a resume dropped while the checks read its output
  // Is not told, and a run is told only while it is still listed
  const current = await read($, backgroundWorkAtom);
  const told = stalled.filter(({ id }) => current.some((item) => item.id === id));
  const toldIds = new Set(told.map(({ id }) => id));
  // Marked before the prompt is submitted, so a failed state write sends nothing and no run is told twice
  await update($, backgroundWorkAtom, (value) =>
    value
      .filter(({ id }) => !droppedIds.has(id))
      .map((item) => (toldIds.has(item.id) ? { ...item, isTold: true } : item)),
  );
  if (told.length === 0) return;

  const [outcome] = await Promise.allSettled([$.prompt.submit({ text: getStallNotice(told) })]);
  // A prompt the engine refuses unmarks its runs, so the next check owes them again
  if (outcome.status === "rejected")
    await update($, backgroundWorkAtom, (value) =>
      value.map((item) => (toldIds.has(item.id) ? { ...item, isTold: false } : item)),
    );
}
// A run is followed only while it is verifiably running: an agent the list shows as working, or a command whose
// Output has not ended. A command silent for the threshold is judged again before it is told, so one that has ended
// Silently is dropped rather than reported. A command already told is judged again on every check, so one that ends
// After its report is dropped too
async function judgeWork(
  $: EngineInterface,
  item: BackgroundWork,
  agents: readonly AgentInfo[],
  now: number,
): Promise<{ id: string; isFollowed: boolean; stalledWork?: StalledWork }> {
  const { id, isAgent, isTold, label } = item;
  if (isAgent && !checkIsAgentWorking(agents, id)) return { id, isFollowed: false };

  const lastOutputAt = await getLastOutputAt($, item);
  const isStalled = checkIsStalled(item, lastOutputAt, now);
  if (!isAgent && (isStalled || isTold) && !(await checkIsCommandRunning($, item))) return { id, isFollowed: false };
  if (!isStalled) return { id, isFollowed: true };

  return { id, isFollowed: true, stalledWork: { id, isAgent, label, silentMilliseconds: now - lastOutputAt } };
}
// Whether the engine still lists the agent as working, since one it no longer lists has finished
const checkIsAgentWorking = (agents: readonly AgentInfo[], id: string): boolean =>
  agents.some((agent) => agent.id === id && WORKING_AGENT_STATUSES.has(agent.status));
// A command is running only while the tail of its output can be read and does not end with the line that closes it. An
// Output that cannot be read cannot show the command running, so it is not reported
async function checkIsCommandRunning($: EngineInterface, { livenessPath }: BackgroundWork): Promise<boolean> {
  const tail = await readOutputTail($, livenessPath);
  return tail !== undefined && !checkIsOutputEnded(tail);
}
// The later of the launch and the last write to the work's file, or the launch while nothing has been written to it
async function getLastOutputAt($: EngineInterface, { livenessPath, startedAt }: BackgroundWork): Promise<number> {
  const [outcome] = await Promise.allSettled([$.fs.stat(livenessPath)]);
  return outcome.status === "fulfilled" ? Math.max(startedAt, outcome.value.mtimeMs) : startedAt;
}
