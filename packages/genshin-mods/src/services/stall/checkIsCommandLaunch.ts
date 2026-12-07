import { checkIsObject } from "../checkIsObject";

// The answer of a shell command the shell moved to the background: its task ID, and whether its owning subagent's
// Final response ends it, which sends no completion the watch could read
export const checkIsCommandLaunch = (
  value: unknown,
): value is { backgroundEndsWithFinalResponse?: unknown; backgroundTaskId: string } =>
  checkIsObject(value) && typeof value.backgroundTaskId === "string";
