import type { ImageStudioLora } from "#src/models/imageStudio/ImageStudioLora";

import { checkLoraCombinationTruncated } from "#src/services/imageStudio/checkLoraCombinationTruncated";
import { LORA_DEFAULT_STRENGTH } from "#src/services/imageStudio/constants";
import { readLoraFile } from "#src/services/imageStudio/readLoraFile";
import { getResultAsync } from "@esposter/shared";
import { v7 } from "uuid";

// The LoRAs the reader has added, each read on the device as it is picked
// A file the model cannot take is refused in its place, with the reason it was refused
export const useImageStudioLoras = () => {
  const loras = shallowRef<ImageStudioLora[]>([]);
  const refusal = ref("");
  const isTruncated = computed(() => checkLoraCombinationTruncated(loras.value));
  // The files are added in the order they were picked, so each waits for the one before it
  const add = async (files: File[]) => {
    const refusals: string[] = [];
    for (const file of files)
      // oxlint-disable-next-line no-await-in-loop -- Order is the contract: the LoRAs keep the order they were picked
      await getResultAsync(() => readLoraFile(file)).match(
        ({ layers, skipped }) => {
          loras.value = [
            ...loras.value,
            { id: v7(), layers, name: file.name, skipped, strength: LORA_DEFAULT_STRENGTH },
          ];
        },
        (error) => {
          refusals.push(`${file.name} was refused. ${error.message}`);
        },
      );
    refusal.value = refusals.join(" ");
  };

  const setStrength = (index: number, strength: number) => {
    loras.value = loras.value.map((lora, position) => (position === index ? { ...lora, strength } : lora));
  };
  const remove = (index: number) => {
    loras.value = loras.value.filter((_lora, position) => position !== index);
  };

  return { add, isTruncated, loras, refusal, remove, setStrength };
};
