import type { useDungeonsStore as useRealDungeonsStore } from "#src/store/dungeons/index";

import { describe, vi } from "vitest";

type RealDungeonsStore = ReturnType<typeof useRealDungeonsStore>;

export const setDungeons = vi.fn<RealDungeonsStore["setDungeons"]>();

describe.todo("setDungeons");
