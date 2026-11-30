import type { Mock } from "vitest";

import { describe } from "vitest";

// Each frame runs the callbacks the composable registered on the loop
export const renderFrame = (onBeforeRender: Mock<(callback: () => void) => void>) => {
  for (const [render] of onBeforeRender.mock.calls) render();
};

describe.todo("renderFrame");
