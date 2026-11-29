import type { DiffusionSession } from "image-diffusion";

// A graph's session as the worker runs it: the pipeline's one call, and the release that hands its GPU memory back
export interface ImageStudioSession extends DiffusionSession {
  release: () => Promise<void>;
}
