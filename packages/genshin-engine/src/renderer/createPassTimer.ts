import type { Camera, Object3D, RenderTarget } from "three";
import type { ComputeNode, WebGPURenderer } from "three/webgpu";

import { computePassTimings } from "#src/renderer/computePassTimings";
import { MAX_TIMED_PASSES } from "#src/renderer/constants";
import { InspectorBase, TimestampQuery } from "three/webgpu";

// Three's backend holds each resolved time by its uid, which its types leave out. The pool's map is read rather than
// The backend's getTimestamp, which warns and answers zero for a query it has no time for
type TimestampBackend = {
  timestampQueryPool: Partial<Record<string, { timestamps: ReadonlyMap<string, number> } | null>>;
} & WebGPURenderer["backend"];
const checkIsTimestampBackend = (backend: WebGPURenderer["backend"]): backend is TimestampBackend =>
  "timestampQueryPool" in backend;
// The GPU time of each render and compute pass, by name, for a renderer made with `isTimed`. It takes the renderer's
// Inspector, which three tells of every pass with the uid its timestamp query is filed under. `read` resolves the
// Queries of the frames since the last read and answers each pass's mean milliseconds a frame
export const createPassTimer = (renderer: WebGPURenderer): { read: () => Promise<Record<string, number>> } => {
  const passLabelMap = new Map<string, string>();
  const addPass = (uid: string, label: string) => {
    if (passLabelMap.size >= MAX_TIMED_PASSES) passLabelMap.clear();
    passLabelMap.set(uid, label);
  };

  class PassInspector extends InspectorBase {
    override beginCompute(uid: string, computeNode: ComputeNode): void {
      addPass(uid, computeNode.name || "compute");
    }

    override beginRender(uid: string, scene: Object3D, _camera: Camera, renderTarget: null | RenderTarget): void {
      addPass(uid, scene.name || renderTarget?.texture.name || "scene");
    }
  }

  renderer.inspector = new PassInspector();
  return {
    read: async () => {
      // Taken before the wait, so a frame drawn during it keeps its labels for the next read
      const readLabelMap = new Map(passLabelMap);
      passLabelMap.clear();
      await renderer.resolveTimestampsAsync(TimestampQuery.RENDER);
      await renderer.resolveTimestampsAsync(TimestampQuery.COMPUTE);
      const { backend } = renderer;
      const timings = checkIsTimestampBackend(backend)
        ? computePassTimings(readLabelMap, (uid) => {
            const type = uid.startsWith("c:") ? TimestampQuery.COMPUTE : TimestampQuery.RENDER;
            return backend.timestampQueryPool[type]?.timestamps.get(uid);
          })
        : {};
      return timings;
    },
  };
};
