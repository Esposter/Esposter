// The page's count of the frames it has drawn, run as an init script before the page's own code. A requested animation
// Frame that submits GPU work counts as one drawn frame, so a frame drawn outside the clock (from a resize notification,
// Say) is not counted, and the capture's pad reads the scene's own draws. The function is serialised into the page, so
// It names no import
export const countDrawnFrames = (): void => {
  let submissions = 0;
  window.parityFramesDrawn = 0;
  const submit = GPUQueue.prototype.submit;
  GPUQueue.prototype.submit = function (commandBuffers) {
    submissions++;
    return submit.call(this, commandBuffers);
  };
  const requestFrame = window.requestAnimationFrame;
  window.requestAnimationFrame = (callback: FrameRequestCallback) =>
    requestFrame((time) => {
      const before = submissions;
      callback(time);
      if (submissions > before) window.parityFramesDrawn = (window.parityFramesDrawn ?? 0) + 1;
    });
};
