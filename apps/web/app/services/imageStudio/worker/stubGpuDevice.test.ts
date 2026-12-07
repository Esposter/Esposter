import { env } from "onnxruntime-web/webgpu";
import { describe, vi } from "vitest";

// A card that counts what is made, written and destroyed on it, given to the runtime as the device its sessions use
export const stubGpuDevice = () => {
  const destroy = vi.fn<() => void>();
  const createBuffer = vi.fn<() => { destroy: () => void }>(() => ({ destroy }));
  const writeBuffer = vi.fn<() => void>();
  const device = { createBuffer, queue: { writeBuffer } } as unknown as GPUDevice;
  vi.stubGlobal("GPUBufferUsage", { COPY_DST: 8, COPY_SRC: 4, STORAGE: 128 });
  env.webgpu.device = device;
  return { createBuffer, destroy, device, writeBuffer };
};

describe.todo("stubGpuDevice");
