import type { useDungeonsStore as useRealDungeonsStore } from "#src/store/dungeons/index";

import { describe, vi } from "vitest";

type RealDungeonsStore = ReturnType<typeof useRealDungeonsStore>;

export const fadeSwitchToScene = vi.fn<RealDungeonsStore["fadeSwitchToScene"]>();

describe.todo("fadeSwitchToScene");
