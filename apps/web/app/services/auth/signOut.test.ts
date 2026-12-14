import { describe, vi } from "vitest";

export const signOut = vi.fn<() => Promise<void>>();

describe.todo("signOut");
