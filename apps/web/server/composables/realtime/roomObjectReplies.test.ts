import { describe } from "vitest";

// A method a test makes answer with a value, computed from the arguments of the call. A method not named here resolves
export const roomObjectReplies = new Map<string, (...args: unknown[]) => unknown>();

describe.todo("roomObjectReplies");
