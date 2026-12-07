import type { AppliedLora } from "image-diffusion";

import { fillLoraSlots } from "image-diffusion";

// One share of the slots a generation's LoRAs fill, combined and handed back without a copy
self.addEventListener("message", (event: MessageEvent<AppliedLora[]>) => {
  const fills = fillLoraSlots(event.data);
  self.postMessage(fills, { transfer: fills.flatMap(({ down, up }) => [down.buffer, up.buffer]) });
});
