import type { Mock } from "vitest";

import { describe, vi } from "vitest";

// A ResizeObserver with no browser behind it. A test reports a box by calling `report` with the entries the observer
// Would receive, and `disconnect` is a spy, so a test reads whether the observer was released
export interface ResizeObserverStub {
  disconnect: Mock<() => void>;
  report: (entries: ResizeObserverEntry[]) => void;
}

export const createResizeObserverStub = (): ResizeObserverStub => {
  const disconnect = vi.fn<() => void>();
  let observed: ((entries: ResizeObserverEntry[]) => void) | undefined;
  class ResizeObserverStubClass {
    disconnect = disconnect;
    constructor(callback: (entries: ResizeObserverEntry[]) => void) {
      observed = callback;
    }
    observe() {}
  }
  vi.stubGlobal("ResizeObserver", ResizeObserverStubClass);
  return {
    disconnect,
    report: (entries) => {
      observed?.(entries);
    },
  };
};

describe.todo("createResizeObserverStub");
