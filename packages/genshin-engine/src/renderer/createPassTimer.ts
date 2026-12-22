import type { PassSample } from "#src/models/renderer/PassSample";
import type { Camera, Object3D, RenderTarget } from "three";
import type { ComputeNode, WebGPURenderer } from "three/webgpu";

import { computePassTimings } from "#src/renderer/computePassTimings";
import { MAX_TIMED_PASSES } from "#src/renderer/constants";
import { GPUTimer, InspectorBase } from "three/webgpu";

// The two calls three's backend takes a pass's timestamp queries in, which its types leave out
type TimedBackend = {
  beginCompute: (computeNodes: object) => void;
  beginRender: (renderContext: object) => void;
} & WebGPURenderer["backend"];
const checkIsTimedBackend = (backend: WebGPURenderer["backend"]): backend is TimedBackend =>
  "beginCompute" in backend && "beginRender" in backend;
const readSample = async (
  result: ReturnType<GPUTimer["end"]>,
  frame: number,
  label: string,
  isWebGPU: boolean,
): Promise<PassSample> => {
  const timing = await result;
  // WebGL reports duration alone. On WebGPU a null start means no pass was captured, even when delta is zero.
  const milliseconds = isWebGPU && timing?.start === null ? undefined : timing?.delta;
  return { frame, label, milliseconds };
};
// The GPU time of each render and compute pass, by name. A `GPUTimer` measures from the first pass between its
// `begin` and `end` to the last, so one wraps only the backend's call that takes a pass's queries: a timer round the
// Whole render would count the shadow maps drawn inside it. The inspector, which three tells of every pass as it
// Opens and closes, names it. `read` answers each pass's mean milliseconds a frame since the last read
export const createPassTimer = (renderer: WebGPURenderer): { read: () => Promise<Record<string, number>> } => {
  const labels: string[] = [];
  const isWebGPU = "isWebGPUBackend" in renderer.backend && renderer.backend.isWebGPUBackend === true;
  let sampleReads: Promise<PassSample>[] = [];
  let overflowed = false;

  class PassInspector extends InspectorBase {
    override beginCompute(_uid: string, computeNode: ComputeNode): void {
      labels.push(computeNode.name || "compute");
    }

    override beginRender(_uid: string, scene: Object3D, _camera: Camera, renderTarget: null | RenderTarget): void {
      labels.push(scene.name || renderTarget?.texture.name || "scene");
    }

    override finishCompute(): void {
      labels.pop();
    }

    override finishRender(): void {
      labels.pop();
    }
  }

  const time = (begin: () => void) => {
    if (sampleReads.length >= MAX_TIMED_PASSES) {
      overflowed = true;
      begin();
      return;
    }
    const timer = new GPUTimer(renderer);
    timer.begin();
    begin();
    sampleReads.push(readSample(timer.end(), renderer.info.frame, labels.at(-1) ?? "pass", isWebGPU));
  };

  renderer.inspector = new PassInspector();
  const { backend } = renderer;
  if (checkIsTimedBackend(backend)) {
    const beginCompute = backend.beginCompute.bind(backend);
    const beginRender = backend.beginRender.bind(backend);
    backend.beginCompute = (computeNodes) => {
      time(() => {
        beginCompute(computeNodes);
      });
    };
    backend.beginRender = (renderContext) => {
      time(() => {
        beginRender(renderContext);
      });
    };
  }

  return {
    read: async () => {
      // Taken before the wait, so a pass drawn during it is left for the next read
      const takenReads = sampleReads;
      const hadOverflow = overflowed;
      sampleReads = [];
      overflowed = false;
      const samples = await Promise.all(takenReads);
      if (hadOverflow) throw new RangeError("GPU pass timing buffer overflow");
      return computePassTimings(samples);
    },
  };
};
