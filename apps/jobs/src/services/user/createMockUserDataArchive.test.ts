import type { UserDataArchive } from "#src/models/user/UserDataArchive";

import { PassThrough } from "node:stream";
import { describe, vi } from "vitest";

// A writer is tested at the archive's own seam: the entries it adds are recorded, not zipped
export const createMockUserDataArchive = () =>
  ({
    addEntry: vi.fn<UserDataArchive["addEntry"]>(),
    addJsonEntry: vi.fn<UserDataArchive["addJsonEntry"]>(),
    end: vi.fn<UserDataArchive["end"]>(),
    output: new PassThrough(),
  }) satisfies UserDataArchive;

describe.todo("createMockUserDataArchive");
