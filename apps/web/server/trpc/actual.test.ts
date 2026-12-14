import { describe, vi } from "vitest";

// The real tRPC index, which the setup file's replacements for its members each read the member they wrap from
export const actual = await vi.importActual<typeof import("#server/trpc/index")>("#server/trpc/index");

describe.todo("actual");
