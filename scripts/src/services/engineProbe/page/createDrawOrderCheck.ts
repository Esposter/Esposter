import type { Renderer } from "three/webgpu";

import { InvalidOperationError, Operation } from "@esposter/shared";

// Fails a frame whose outlines do not come after every fill of their render target: switching between the two
// Pipelines at each object costs several times what the draws do
export const createDrawOrderCheck = (renderer: Renderer) => {
  const outlinedTargets = new Set<unknown>();
  let isInterleaved = false;
  let outlineCount = 0;
  const renderObject = renderer.renderObject.bind(renderer);
  renderer.renderObject = (...args) => {
    const material = args[4];
    const target = renderer.getRenderTarget();
    if (material.name === "Toon_Outline") {
      outlinedTargets.add(target);
      outlineCount++;
    } else if ("isMeshToonNodeMaterial" in material && outlinedTargets.has(target)) isInterleaved = true;
    renderObject(...args);
  };
  return {
    // Read once a frame is drawn, and cleared for the next
    checkFrame: (isOutlined: boolean) => {
      const reason = isInterleaved
        ? "outline draws interleave with fill draws"
        : isOutlined && outlineCount === 0
          ? "no outline was drawn"
          : undefined;
      outlinedTargets.clear();
      isInterleaved = false;
      outlineCount = 0;
      if (reason) throw new InvalidOperationError(Operation.Read, createDrawOrderCheck.name, reason);
    },
  };
};
