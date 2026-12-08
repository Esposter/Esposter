import type { SubCommandsDef } from "citty";

import { NETA_LUMINA_SNAPSHOT_DIRECTORY } from "#src/services/imageStudio/constants";
import { convertImageStudioModel } from "#src/services/imageStudio/convertImageStudioModel";
import { formatConversionReport } from "#src/services/imageStudio/formatConversionReport";
import { defineCommand } from "citty";

export const convertCommand: SubCommandsDef[string] = defineCommand({
  args: {
    fresh: {
      default: false,
      description:
        "Make every step over, including the ones an earlier run finished, which a run otherwise skips; for a changed snapshot or converter script",
      required: false,
      type: "boolean",
    },
    snapshot: {
      default: NETA_LUMINA_SNAPSHOT_DIRECTORY,
      description:
        "The Neta Lumina snapshot the conversion reads: its unet, text encoder, tokenizer and FLUX.1-schnell autoencoder (vae), with the README of its Neta Lumina release",
      required: false,
      type: "string",
    },
  },
  meta: {
    description:
      "Convert Neta Lumina to int4 and int8 ONNX builds, measure each against PyTorch, and stage the smallest under the bar as the model to publish; needs uv on PATH",
    name: "convert",
  },
  async run({ args }) {
    const report = await convertImageStudioModel(args.snapshot, args.fresh);
    console.log(formatConversionReport(report));
    // Every build measuring over the bar is a result to report, not an error in the conversion
    if (report.selected === undefined) process.exitCode = 1;
  },
});
