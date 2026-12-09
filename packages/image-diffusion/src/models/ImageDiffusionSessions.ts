import type { DiffusionSession } from "#src/models/DiffusionSession";

export interface ImageDiffusionSessions {
  decoder: DiffusionSession;
  denoiser: DiffusionSession;
  // Encodes a picture into the latent a generation starts from, so only a picture's generation runs it
  encoder: DiffusionSession;
  textEncoder: DiffusionSession;
}
