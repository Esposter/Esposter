// The names the converter gives the tensors the four sessions read and write, which the converter must match. The
// Encoder reads an image and writes the latent the denoiser starts from, so both names are shared with the other graphs
export const SessionTensor = {
  AttentionMask: "attention_mask",
  Image: "image",
  InputIds: "input_ids",
  Latent: "latent",
  PromptEmbeds: "prompt_embeds",
  Timestep: "timestep",
  Velocity: "velocity",
} as const;
