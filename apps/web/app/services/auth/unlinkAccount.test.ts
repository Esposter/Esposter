import { describe, vi } from "vitest";

export const unlinkAccount = vi.fn<(input: unknown) => Promise<unknown>>();

describe.todo("unlinkAccount");
