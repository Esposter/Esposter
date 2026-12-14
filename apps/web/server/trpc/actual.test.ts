import { describe, vi } from "vitest";

// The real tRPC index. The setup file hands this module to every suite in its place
export const actual = await vi.importActual<typeof import("#server/trpc/index")>("#server/trpc/index");

describe.todo("actual");
