import { describe, vi } from "vitest";

// A DOM without layout never reports a box, so the observer is stood in with a constructor that hands the callback it is
// Made with to the returned spy. A test reads that callback from `mock.calls` and reports a box through it
export const stubResizeObserver = () => {
  const observe = vi.fn<(callback: ResizeObserverCallback) => void>();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: ResizeObserverCallback) {
        observe(callback);
      }

      disconnect() {}
      observe() {}
      unobserve() {}
    },
  );

  return observe;
};

describe.todo("stubResizeObserver");
