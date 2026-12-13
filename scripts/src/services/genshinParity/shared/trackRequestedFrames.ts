// The page's one wrap of `requestAnimationFrame`, run as an init script before the page's own code. Each request is
// Marked, for the step that fires it. Where frames are counted, a requested frame that submits GPU work counts as one
// Drawn frame, so a frame drawn outside the clock (from a resize notification, say) is not counted, and the capture's
// Pad reads the scene's own draws. The function is serialised into the page, so it names no import
export const trackRequestedFrames = (isFrameCounted: boolean): void => {
  let submissions = 0;
  if (isFrameCounted) {
    window.parityFramesDrawn = 0;
    const submit = GPUQueue.prototype.submit;
    GPUQueue.prototype.submit = function (commandBuffers) {
      submissions++;
      submit.call(this, commandBuffers);
    };
  }
  const requestFrame = window.requestAnimationFrame;
  window.requestAnimationFrame = (callback: FrameRequestCallback) => {
    window.parityFrameRequested = true;
    return requestFrame(
      isFrameCounted
        ? (time) => {
            const before = submissions;
            callback(time);
            if (submissions > before) window.parityFramesDrawn = (window.parityFramesDrawn ?? 0) + 1;
          }
        : callback,
    );
  };
};
