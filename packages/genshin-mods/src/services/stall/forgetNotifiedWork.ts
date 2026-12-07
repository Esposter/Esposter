import type { EngineInterface, PromptSubmitInput } from "claude-code";

import { atom, update } from "claude-code";

import { InitialState } from "../InitialState";
import { getNotifiedTaskId } from "./getNotifiedTaskId";

const backgroundWorkAtom = atom(
  { key: "backgroundWork", plugin: "genshin-mods" } as const,
  InitialState.backgroundWork,
);
// A background command's end reaches the session as a task notification, submitted as a prompt, so that command is
// Finished and no longer followed. An agent's end is read off the engine's agent list by the watch instead
export async function forgetNotifiedWork(
  $: EngineInterface,
  { origin, text }: Pick<PromptSubmitInput, "origin" | "text">,
): Promise<void> {
  const taskId = origin.kind === "task-notification" ? getNotifiedTaskId(text) : undefined;
  if (taskId !== undefined) await update($, backgroundWorkAtom, (value) => value.filter(({ id }) => id !== taskId));
}
