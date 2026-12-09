import { getResultAsync, InvalidOperationError, Operation } from "@esposter/shared";

// The page's WebGPU device, requested once and shared by every statistic read on the page
let device: Promise<GPUDevice> | undefined;
const requestSurfaceStatisticsDevice = async (): Promise<GPUDevice> => {
  const adapter = await window.navigator.gpu.requestAdapter({ powerPreference: "high-performance" });
  if (!adapter) throw new InvalidOperationError(Operation.Read, "WebGPU adapter", "none on the parity page");
  return adapter.requestDevice();
};
// A failed request is forgotten, so a later read asks again rather than replaying the failure
export const getSurfaceStatisticsDevice = (): Promise<GPUDevice> => {
  device ??= requestSurfaceStatisticsDevice();
  const pending = device;
  return getResultAsync(() => pending).match(
    (gpuDevice) => gpuDevice,
    (error) => {
      if (device === pending) device = undefined;
      throw error;
    },
  );
};
