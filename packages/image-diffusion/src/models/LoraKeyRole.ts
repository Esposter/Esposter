// The tensors a LoRA layer's keys name: its down and up matrices, and the alpha its scale is read from
export const LoraKeyRole = { Alpha: "alpha", Down: "down", Up: "up" } as const;
export type LoraKeyRole = (typeof LoraKeyRole)[keyof typeof LoraKeyRole];
