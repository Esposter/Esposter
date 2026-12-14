import { stubResizeObserver } from "#src/services/shared/stubResizeObserver.test";
import { describe } from "vitest";

// A DOM without layout never reports a width, so every element the grid observes reports the width given.
// The spy of `stubResizeObserver` is given that behaviour.
// Its constructor call carries no target, so only an observed element reports a width.
// The spy is returned, so a test can read the callback an element's observer was made with.
export const stubGridWidth = (width: number) => {
  const observe = stubResizeObserver();
  observe.mockImplementation((callback, target) => {
    if (target === undefined) return;

    const entries = [{ contentRect: { height: 0, width }, target }] as ResizeObserverEntry[];
    queueMicrotask(() => {
      callback(entries, {} as ResizeObserver);
    });
  });

  return observe;
};

describe.todo("stubGridWidth");
