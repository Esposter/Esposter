import { convertedLoraSlotSchema } from "#src/models/imageStudio/ConvertedLoraSlot";
import { BUILDS_DIRECTORY, IMAGE_STUDIO_LORA_SLOTS_PATH } from "#src/services/imageStudio/constants";
import { readLastLine } from "#src/services/imageStudio/readLastLine";
import { runConvertStep } from "#src/services/imageStudio/runConvertStep";
import { jsonDateParse } from "@esposter/shared";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";

// The web app's list of LoRA slots, read off a build's denoiser graph and written as the module the app imports, so the
// List is the graph's and never a second declaration of it. Returns how many slots it wrote
export const writeLoraSlots = async (build: string): Promise<number> => {
  const output = await runConvertStep("listLoraSlots.py", ["--src", join(BUILDS_DIRECTORY, build, "denoiser.onnx")]);
  const slots = z.array(convertedLoraSlotSchema).parse(jsonDateParse(readLastLine(output)));
  const entries = slots.map((slot) => JSON.stringify(slot)).join(",\n  ");
  await writeFile(
    IMAGE_STUDIO_LORA_SLOTS_PATH,
    `import type { LoraSlot } from "image-diffusion";

// The denoiser's LoRA slots, written from the published build's graph by \`pnpm -C scripts image-studio:slots <build>\`.
// A LoRA key that maps to no slot is refused as made for another model rather than guessed at
export const imageStudioLoraSlots: readonly LoraSlot[] = [
  ${entries},
];
`,
  );
  return slots.length;
};
