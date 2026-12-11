import { describe, vi } from "vitest";

// A DOM without layout never reports a box, so the observer is stood in with a constructor.
// That constructor hands the callback it is made with to the returned spy, and each observed target to the same spy.
// A test reads the callback from `mock.calls` and reports a box through it.
// `stubGridWidth` gives the spy an implementation that reports a width instead.
export const stubResizeObserver = () => {
  const observe = vi.fn<(callback: ResizeObserverCallback, target?: Element) => void>();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      readonly #callback: ResizeObserverCallback;

      constructor(callback: ResizeObserverCallback) {
        this.#callback = callback;
        observe(callback);
      }

      disconnect() {}
      observe(target: Element) {
        observe(this.#callback, target);
      }
      unobserve() {}
    },
  );

  return observe;
};

describe.todo("stubResizeObserver");
