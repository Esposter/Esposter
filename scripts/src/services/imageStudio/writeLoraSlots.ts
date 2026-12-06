import { convertedLoraSlotSchema } from "#src/models/imageStudio/ConvertedLoraSlot";
import { formatSource } from "#src/services/format/formatSource";
import { BUILDS_DIRECTORY, IMAGE_STUDIO_LORA_SLOTS_PATH } from "#src/services/imageStudio/constants";
import { readLastLine } from "#src/services/imageStudio/readLastLine";
import { runConvertStep } from "#src/services/imageStudio/runConvertStep";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { toRepositoryPath } from "#src/services/shared/toRepositoryPath";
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
  const source = `import type { LoraSlot } from "image-diffusion";

// The denoiser's LoRA slots, written from the published build's graph by \`pnpm -C scripts image-studio:slots <build>\`.
// A LoRA none of whose keys maps to a slot is refused as made for another model rather than guessed at
export const imageStudioLoraSlots: readonly LoraSlot[] = [
  ${entries},
];
`;
  // The module is committed as the formatter writes it, so it goes through the formatter under its repository path
  const relativePath = toRepositoryPath(IMAGE_STUDIO_LORA_SLOTS_PATH);
  await writeFile(
    IMAGE_STUDIO_LORA_SLOTS_PATH,
    formatSource(source, relativePath, REPOSITORY_ROOT, REPOSITORY_ROOT) ?? source,
  );
  return slots.length;
};
