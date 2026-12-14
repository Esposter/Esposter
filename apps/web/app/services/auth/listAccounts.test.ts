import { describe, vi } from "vitest";

export const listAccounts = vi.fn<() => Promise<unknown>>();

describe.todo("listAccounts");
