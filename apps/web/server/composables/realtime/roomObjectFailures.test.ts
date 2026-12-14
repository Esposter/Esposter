import { describe } from "vitest";

// A method a test makes refuse, with the error its call rejects with. A method not named here resolves
export const roomObjectFailures = new Map<string, Error>();

describe.todo("roomObjectFailures");
