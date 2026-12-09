// The names the converter gives the tensors the three sessions read and write, which the converter must match
export const SessionTensor = {
  AttentionMask: "attention_mask",
  Image: "image",
  InputIds: "input_ids",
  Latent: "latent",
  PromptEmbeds: "prompt_embeds",
  Timestep: "timestep",
  Velocity: "velocity",
} as const;
