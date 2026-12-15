import { beforeEach, describe, vi } from "vitest";

// Every mount in the suite sees an observer that never reports a card in view, so no page is drawn
export const setupIntersectionObserver = () => {
  beforeEach(() => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        disconnect() {}
        observe() {}
        unobserve() {}
      },
    );
  });
};

describe.todo("setupIntersectionObserver");
