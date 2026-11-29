// The denoiser inputs one slot's LoRA is fed under, named by the slot. The converter names the graph's inputs the
// Same way, so a slot's matrices and scale reach the graph under its own names
export const getLoraFeedNames = (slotName: string) => ({
  down: `lora.${slotName}.down`,
  scale: `lora.${slotName}.scale`,
  up: `lora.${slotName}.up`,
});
