import { describe, vi } from "vitest";

export const updateUser = vi.fn<(input: unknown) => Promise<unknown>>();

describe.todo("updateUser");
