import type { SubCommandsDef } from "citty";

import { Z_IMAGE_TURBO_SNAPSHOT_DIRECTORY } from "#src/services/imageStudio/constants";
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
      default: Z_IMAGE_TURBO_SNAPSHOT_DIRECTORY,
      description:
        "The Z-Image Turbo snapshot the conversion reads, which must hold its transformer, text encoder and VAE",
      required: false,
      type: "string",
    },
  },
  meta: {
    description:
      "Convert Z-Image Turbo to int4 and int8 ONNX builds, measure each against PyTorch, and stage the smallest under the bar as the model to publish; needs uv on PATH",
    name: "convert",
  },
  async run({ args }) {
    const report = await convertImageStudioModel(args.snapshot, args.fresh);
    console.log(formatConversionReport(report));
    // Every build measuring over the bar is a result to report, not an error in the conversion
    if (report.selected === undefined) process.exitCode = 1;
  },
});
