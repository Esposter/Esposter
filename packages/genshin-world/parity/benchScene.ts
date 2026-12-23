import type { SceneBench } from "#parity/models/SceneBench";
import type { SceneContext } from "#src/models/scene/SceneContext";

import { countSceneKinds } from "#parity/countSceneKinds";
import { InvalidOperationError, Operation } from "@esposter/shared";

// A scene's cost over the frames it draws: the time between each frame and the last, and from its renderer's own count
// Of the frame, the passes it renders, their draw calls and triangles, and what it keeps on the device, its pipelines,
// Geometries and textures, which grow from one bench to the next when a scene leaks them; and the objects it draws by
// Kind, each a draw call of its own in every pass it is drawn in
export const benchScene = async (context: SceneContext | undefined, frameCount: number): Promise<SceneBench> => {
  if (!context) throw new InvalidOperationError(Operation.Read, "scene", "the scene has not rendered yet");
  const { info } = context.renderer;
  const intervals: number[] = [];
  const { autoReset } = info;
  // Anchor the counters and the clock on the same frame. Reuse one callback for the entire sample.
  await new Promise<void>((resolve) => {
    let lastTime: number | undefined;
    const record = (time: number) => {
      if (lastTime === undefined) {
        info.autoReset = false;
        info.reset();
      } else intervals.push(time - lastTime);
      lastTime = time;
      if (intervals.length < frameCount) window.requestAnimationFrame(record);
      else resolve();
    };
    window.requestAnimationFrame(record);
  });
  info.autoReset = autoReset;
  const kindCounts = countSceneKinds(context.scene);
  const {
    memory: { geometries, programs, textures },
    render: { drawCalls, frameCalls, triangles },
  } = info;
  return {
    drawCalls: drawCalls / frameCount,
    frameCalls: frameCalls / frameCount,
    geometries,
    intervals,
    kindCounts,
    programs,
    textures,
    triangles: triangles / frameCount,
  };
};
