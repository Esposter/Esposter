import type { Mock } from "vitest";

import { beforeEach, describe, expect, test } from "vitest";

// Registers the window tests every hidden-window wrapper shares, over the wrapper, its node mock and the
// Parameters it forwards ahead of the options
export const setupHiddenWindowSuite = (
  wrapper: (...parameters: unknown[]) => unknown,
  nodeFunction: Mock,
  leadingParameters: unknown[],
): void => {
  beforeEach(() => {
    nodeFunction.mockReset();
  });

  test("hides the window when the caller passes no options", () => {
    expect.hasAssertions();

    wrapper(...leadingParameters);

    expect(nodeFunction).toHaveBeenCalledExactlyOnceWith(...leadingParameters, { windowsHide: true });
  });

  test("keeps the caller's options and hides the window last", () => {
    expect.hasAssertions();

    wrapper(...leadingParameters, { timeout: 0 });

    expect(nodeFunction).toHaveBeenCalledExactlyOnceWith(...leadingParameters, { timeout: 0, windowsHide: true });
  });

  test("a caller cannot re-show the window by passing windowsHide false", () => {
    expect.hasAssertions();

    wrapper(...leadingParameters, { windowsHide: false });

    expect(nodeFunction).toHaveBeenCalledExactlyOnceWith(...leadingParameters, { windowsHide: true });
  });
};

describe.todo("setupHiddenWindowSuite");
