import { checkIsObject } from "../checkIsObject";

// The answer of a shell command the shell moved to the background: its task ID
export const checkIsCommandLaunch = (value: unknown): value is { backgroundTaskId: string } =>
  checkIsObject(value) && typeof value.backgroundTaskId === "string";
