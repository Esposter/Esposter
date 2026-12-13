import type { DevFrameStatsSampler } from "#src/models/dev/DevFrameStatsSampler";

import { computeMedianFrameTime } from "#src/services/dev/computeMedianFrameTime";
import { FRAME_STATS_HISTORY_LENGTH, FRAME_STATS_INTERVAL } from "#src/services/dev/constants";

// Keeps the last frame times, and on every sampled frame answers their median and maximum with the draw calls and
// Triangles the Renderer counted for the frame, so the overlay reads the counters rarely enough to cost no
// Frame of its own
export const createFrameStatsSampler = (): DevFrameStatsSampler => {
  const frameTimes: number[] = [];
  let frameCount = 0;
  return {
    sample: (frameMilliseconds, info) => {
      frameTimes[frameCount % FRAME_STATS_HISTORY_LENGTH] = frameMilliseconds;
      frameCount += 1;
      if (frameCount % FRAME_STATS_INTERVAL !== 0) return undefined;

      return {
        drawCalls: info.render.drawCalls,
        frameMilliseconds: computeMedianFrameTime(frameTimes),
        maxFrameMilliseconds: Math.max(...frameTimes),
        triangles: info.render.triangles,
      };
    },
  };
};
