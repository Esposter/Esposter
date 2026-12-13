// The page's held frame clock, run as an init script before the page's own code. `performance.now` stands still until
// A step moves it on. `Temporal.Now.instant`, the world's clock, reads the machine's own clock, which the page's clock
// Fake does not move (it fakes `Date` alone), so it is replaced by the world's start plus the same held time: the
// World's time moves only with the frames, as the scripted clock's does. The function is serialised into the page, so
// It names no import and declares no inner function, which the TypeScript runner would rewrite with a helper the page
// Does not have
export const holdFrameClock = (worldStartMs: number): void => {
  let heldNow = 0;
  performance.now = () => heldNow;
  window.parityStepFrameClock = (ms: number) => {
    heldNow += ms;
  };
  // A display frame is a fraction of a millisecond off whole, which an Instant's milliseconds refuse
  Temporal.Now.instant = () => Temporal.Instant.fromEpochMilliseconds(worldStartMs + Math.floor(heldNow));
};
