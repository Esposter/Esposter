import type { Tensor } from "onnxruntime-web/webgpu";

// The denoiser's LoRA feeds, held on the graphics card until released
export interface ImageStudioLoraFeeds {
  feeds: Record<string, Tensor>;
  release: () => void;
}
