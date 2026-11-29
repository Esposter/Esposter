import { getResultAsync } from "@esposter/shared";

// Whether the browser has a WebGPU adapter with the half-precision shader the model's graphs run in. A browser without
// WebGPU has no navigator.gpu, and one whose adapter lacks shader-f16 cannot run them
export const checkWebGpuSupport = (): Promise<boolean> =>
  getResultAsync(async () => {
    const adapter = await window.navigator.gpu?.requestAdapter();
    return adapter?.features.has("shader-f16") ?? false;
  }).match(
    (isSupported) => isSupported,
    // A browser with no adapter to read is the answer this check exists to give, so the failure reads as unsupported
    () => false,
  );
