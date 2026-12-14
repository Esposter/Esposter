import type { useDungeonsStore as useRealDungeonsStore } from "#src/store/dungeons/index";

import { describe, vi } from "vitest";

type RealDungeonsStore = ReturnType<typeof useRealDungeonsStore>;

export const saveDungeons = vi.fn<RealDungeonsStore["saveDungeons"]>();

describe.todo("saveDungeons");
