import { describe } from "vitest";

// A ResizeObserver with no layout behind it. The observer the composable makes is the latest one made, so a test
// Reports a box by calling `report` with the entries the observer would receive, and nothing when it is called bare
export const createResizeObserverStub = () => {
  let reportResize: ((entries: ResizeObserverEntry[]) => void) | undefined;

  class ResizeObserverStub {
    constructor(callback: (entries: ResizeObserverEntry[]) => void) {
      reportResize = callback;
    }
    disconnect() {}
    observe() {}
    unobserve() {}
  }

  return {
    ResizeObserverStub,
    report: (entries: ResizeObserverEntry[] = []) => {
      reportResize?.(entries);
    },
  };
};

describe.todo("createResizeObserverStub");
