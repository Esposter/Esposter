import type { AppliedLora, LoraSlotFill } from "image-diffusion";

import { checkLoraCombinationTruncated } from "#src/services/imageStudio/checkLoraCombinationTruncated";
import { InvalidOperationError, Operation, takeOne, withFinalizerAsync } from "@esposter/shared";
import { fillLoraSlots } from "image-diffusion";

const CombineWorker = takeOne(
  Object.values(
    import.meta.glob<new () => Worker>("#src/workers/imageStudioCombine", {
      eager: true,
      import: "default",
      query: "?worker",
    }),
  ),
);
// Every slot the LoRAs fill. Files within their slots' ranks are only copied side by side, which costs less than
// Starting a helper. Truncating is seconds of work, each slot its own, so it is split across helper workers: the image
// Worker only waits meanwhile, so it reads a cancel, which ends the helpers where they are
export const combineLoraSlots = (loras: readonly AppliedLora[], signal: AbortSignal): Promise<LoraSlotFill[]> => {
  signal.throwIfAborted();
  if (!checkLoraCombinationTruncated(loras)) return Promise.resolve(fillLoraSlots(loras));

  const slotNames = [...new Set(loras.flatMap(({ layers }) => layers.map(({ slotName }) => slotName)))];
  // Half the machine's threads, which leaves the page the rest
  const count = Math.min(slotNames.length, Math.ceil(self.navigator.hardwareConcurrency / 2));
  const workers: Worker[] = [];
  const { promise: aborted, reject: rejectAborted } = Promise.withResolvers<never>();
  const abort = () => {
    rejectAborted(signal.reason);
  };
  signal.addEventListener("abort", abort, { once: true });
  return withFinalizerAsync(
    async () => {
      const shares = Array.from({ length: count }, (_value, index) => {
        // Dealt round the helpers, so each takes the same mix of layer sizes
        const share = new Set(slotNames.filter((_slotName, position) => position % count === index));
        const worker = new CombineWorker();
        workers.push(worker);
        const { promise, reject, resolve } = Promise.withResolvers<LoraSlotFill[]>();
        worker.addEventListener("message", (event: MessageEvent<LoraSlotFill[]>) => {
          resolve(event.data);
        });
        worker.addEventListener("error", () => {
          reject(new InvalidOperationError(Operation.Create, combineLoraSlots.name, "a LoRA helper worker stopped"));
        });
        worker.postMessage(
          loras.map(({ layers, strength }) => ({
            layers: layers.filter(({ slotName }) => share.has(slotName)),
            strength,
          })),
        );
        return promise;
      });
      const combined = await Promise.race([Promise.all(shares), aborted]);
      return combined.flat();
    },
    () => {
      signal.removeEventListener("abort", abort);
      for (const worker of workers) worker.terminate();
    },
  );
};
