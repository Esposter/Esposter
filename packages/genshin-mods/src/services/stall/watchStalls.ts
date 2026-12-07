import type { AgentInfo, AgentStatus, EngineInterface } from "claude-code";

import { atom, read, update } from "claude-code";

import type { BackgroundWork } from "../../../types";

import { MINUTE_MILLISECONDS } from "../constants";
import { InitialState } from "../InitialState";
import { runDetached } from "../runDetached";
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
// One check: work whose agent has ended is dropped, and the rest silent for the threshold are told once,
// In one prompt
async function checkStalls($: EngineInterface): Promise<void> {
  const { stall: isStallEnabled } = await read($, enabledModsAtom);
  const work = await read($, backgroundWorkAtom);
  if (!isStallEnabled || work.length === 0) return;

  const [agents, now] = await Promise.all([$.agent.list(), $.clock.now()]);
  const endedIds = new Set(
    work.filter(({ id, isAgent }) => isAgent && !checkIsAgentWorking(agents, id)).map(({ id }) => id),
  );
  const watched = work.filter(({ id }) => !endedIds.has(id));
  const silences = await Promise.all(
    watched.map(async (item) => ({ item, lastOutputAt: await getLastOutputAt($, item) })),
  );
  const stalled = silences
    .filter(({ item, lastOutputAt }) => checkIsStalled(item, lastOutputAt, now))
    .map(({ item, lastOutputAt }) => ({
      id: item.id,
      isAgent: item.isAgent,
      label: item.label,
      silentMilliseconds: now - lastOutputAt,
    }));
  // Sent before the told flag is set, so a prompt the engine refuses is owed again on the next check
  if (stalled.length > 0) await $.prompt.submit({ text: getStallNotice(stalled) });

  const stalledIds = new Set(stalled.map(({ id }) => id));
  await update($, backgroundWorkAtom, (value) =>
    value
      .filter(({ id }) => !endedIds.has(id))
      .map((item) => (stalledIds.has(item.id) ? { ...item, isTold: true } : item)),
  );
}
// Whether the engine still lists the agent as working, since one it no longer lists has finished
const checkIsAgentWorking = (agents: readonly AgentInfo[], id: string): boolean =>
  agents.some((agent) => agent.id === id && WORKING_AGENT_STATUSES.has(agent.status));
// The later of the launch and the last write to the work's file, or the launch while nothing has been written to it
async function getLastOutputAt($: EngineInterface, { livenessPath, startedAt }: BackgroundWork): Promise<number> {
  const [outcome] = await Promise.allSettled([$.fs.stat(livenessPath)]);
  return outcome.status === "fulfilled" ? Math.max(startedAt, outcome.value.mtimeMs) : startedAt;
}
