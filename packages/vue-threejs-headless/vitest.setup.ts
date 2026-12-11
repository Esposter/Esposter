// The test DOM does no layout, so every element reads a box with no area and a canvas mounted in a fixture draws no
// Frame. Each element reads a one-pixel box instead, as a laid-out page's does; a test of a box with no area spies it
if (typeof HTMLElement !== "undefined")
  Object.defineProperties(HTMLElement.prototype, {
    clientHeight: { configurable: true, get: () => 1 },
    clientWidth: { configurable: true, get: () => 1 },
  });
