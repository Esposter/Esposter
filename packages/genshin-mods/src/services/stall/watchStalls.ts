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
  // Sent before the told flag is set, so a prompt the engine refuses is owed again on the next check
  if (stalled.length > 0) await $.prompt.submit({ text: getStallNotice(stalled) });

  const stalledIds = new Set(stalled.map(({ id }) => id));
  await update($, backgroundWorkAtom, (value) =>
    value
      .filter(({ id }) => !droppedIds.has(id))
      .map((item) => (stalledIds.has(item.id) ? { ...item, isTold: true } : item)),
  );
}
// A run is followed only while it is verifiably running: an agent the list shows as working, or a command whose output
// Has not ended. A run silent for the threshold is judged again before it is told, so a command that has ended silently
// Is dropped rather than reported
async function judgeWork(
  $: EngineInterface,
  item: BackgroundWork,
  agents: readonly AgentInfo[],
  now: number,
): Promise<{ id: string; isFollowed: boolean; stalledWork?: StalledWork }> {
  const { id, isAgent, label } = item;
  if (isAgent && !checkIsAgentWorking(agents, id)) return { id, isFollowed: false };

  const lastOutputAt = await getLastOutputAt($, item);
  if (!checkIsStalled(item, lastOutputAt, now)) return { id, isFollowed: true };
  if (!isAgent && !(await checkIsCommandRunning($, item))) return { id, isFollowed: false };

  return { id, isFollowed: true, stalledWork: { id, isAgent, label, silentMilliseconds: now - lastOutputAt } };
}
// Whether the engine still lists the agent as working, since one it no longer lists has finished
const checkIsAgentWorking = (agents: readonly AgentInfo[], id: string): boolean =>
  agents.some((agent) => agent.id === id && WORKING_AGENT_STATUSES.has(agent.status));
// A command is running only while its output can be read and does not end with the line that closes it. An output that
// Cannot be read cannot show the command running, so it is not reported
async function checkIsCommandRunning($: EngineInterface, { livenessPath }: BackgroundWork): Promise<boolean> {
  const [outcome] = await Promise.allSettled([$.fs.read(livenessPath)]);
  return outcome.status === "fulfilled" && !checkIsOutputEnded(outcome.value);
}
// The later of the launch and the last write to the work's file, or the launch while nothing has been written to it
async function getLastOutputAt($: EngineInterface, { livenessPath, startedAt }: BackgroundWork): Promise<number> {
  const [outcome] = await Promise.allSettled([$.fs.stat(livenessPath)]);
  return outcome.status === "fulfilled" ? Math.max(startedAt, outcome.value.mtimeMs) : startedAt;
}
