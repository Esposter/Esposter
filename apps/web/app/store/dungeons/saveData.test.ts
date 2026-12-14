import type { useDungeonsStore as useRealDungeonsStore } from "#src/store/dungeons/index";

import { describe, vi } from "vitest";

type RealDungeonsStore = ReturnType<typeof useRealDungeonsStore>;

export const saveData = vi.fn<RealDungeonsStore["saveData"]>();

describe.todo("saveData");
