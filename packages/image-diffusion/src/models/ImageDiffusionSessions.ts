import type { DiffusionSession } from "#src/models/DiffusionSession";

export interface ImageDiffusionSessions {
  decoder: DiffusionSession;
  denoiser: DiffusionSession;
  textEncoder: DiffusionSession;
}
