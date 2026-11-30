import { expect } from "vitest";

// The screen's frame fits the window it is drawn in: no element of the container reaches past the window's right edge
export const expectWithinWindowWidth = (container: Element) => {
  const rightmostEdge = Math.max(
    ...Array.from(container.querySelectorAll("*"), (element) => element.getBoundingClientRect().right),
  );

  expect(rightmostEdge).toBeLessThanOrEqual(window.innerWidth);
};
