import type { EngineInterface, On, ToolCallInput, ToolCallResult } from "claude-code";

import { atom, read, update } from "claude-code";

import type { BackgroundWork } from "../../../types";

import { AGENT_TOOL, SHELL_TOOLS } from "../constants";
import { InitialState } from "../InitialState";
import { readHome } from "../readHome";
import { checkIsAgentLaunch } from "./checkIsAgentLaunch";
import { checkIsCommandLaunch } from "./checkIsCommandLaunch";
import { getAgentTranscriptPath } from "./getAgentTranscriptPath";
import { getOutputPath } from "./getOutputPath";

const enabledModsAtom = atom({ key: "enabledMods", plugin: "genshin-mods" } as const, InitialState.enabledMods);
const backgroundWorkAtom = atom(
  { key: "backgroundWork", plugin: "genshin-mods" } as const,
  InitialState.backgroundWork,
);
// The work a call launched in the background, read off its answer: an agent the Agent tool started in background,
// Or a shell command the shell moved to the background. A launch a subagent makes sends its end to that subagent and
// Not the session, so it is not followed; nor is a launch whose output file cannot be named
export async function getLaunchedWork(
  $: EngineInterface,
  e: ToolCallInput,
  result: ToolCallResult,
): Promise<BackgroundWork | undefined> {
  const launch = result.result;
  if (e.tool === AGENT_TOOL) {
    if (e.agentId !== undefined || !checkIsAgentLaunch(launch)) return undefined;

    const livenessPath = getAgentTranscriptPath(
      await readHome($),
      await $.session.root(),
      await $.session.id(),
      launch.agentId,
    );
    return {
      id: launch.agentId,
      isAgent: true,
      isTold: false,
      label: e.description,
      livenessPath,
      startedAt: await $.clock.now(),
    };
  }

  if (!SHELL_TOOLS.some((tool) => tool === e.tool) || e.agentId !== undefined || !checkIsCommandLaunch(launch))
    return undefined;

  const livenessPath = getOutputPath(result.text || "");
  if (livenessPath === undefined) return undefined;

  return {
    id: launch.backgroundTaskId,
    isAgent: false,
    isTold: false,
    label: e.description || "a background command",
    livenessPath,
    startedAt: await $.clock.now(),
  };
}

async function trackLaunch($: EngineInterface, e: ToolCallInput, result: ToolCallResult): Promise<void> {
  const { stall: isStallEnabled } = await read($, enabledModsAtom);
  if (!isStallEnabled) return;

  const work = await getLaunchedWork($, e, result);
  if (work !== undefined) await update($, backgroundWorkAtom, (value) => [...value, work]);
}
// The watch reads a launch off the call's answer once the call has run, so it never holds or changes the call.
// A refused call launched nothing, and a failure in the read leaves the call's answer as it was
export const registerStallWatch = (on: On): void => {
  on("tool.call", { tool: [AGENT_TOOL, ...SHELL_TOOLS] }, async ($, e, next) => {
    const result = await next(e);
    if (result.deny === undefined) await Promise.allSettled([trackLaunch($, e, result)]);
    return result;
  });
};
