import { describe, vi } from "vitest";

// Every RPC a person's object was sent, in order, with the person it was sent to.
// The stub exists only inside the Worker, so a test asserts what was called rather than what the object then did.
export interface UserObjectCall {
  args: unknown[];
  method: string;
  userId: string;
}
const userObjectCallsHolder = vi.hoisted(() => ({ userObjectCalls: [] as UserObjectCall[] }));
export const userObjectCalls = userObjectCallsHolder.userObjectCalls;

describe.todo("userObjectCalls");
