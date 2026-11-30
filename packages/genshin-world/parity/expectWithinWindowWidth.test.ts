import { describe, expect } from "vitest";

export const expectWithinWindowWidth = (container: Element) => {
  const rightmostEdge = Math.max(
    ...Array.from(container.querySelectorAll("*"), (element) => element.getBoundingClientRect().right),
  );
  expect(rightmostEdge).toBeLessThanOrEqual(window.innerWidth);
};

describe.todo("expectWithinWindowWidth");
