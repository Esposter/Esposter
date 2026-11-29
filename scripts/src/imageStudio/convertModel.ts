import { Z_IMAGE_TURBO_SNAPSHOT_DIRECTORY } from "#src/services/imageStudio/constants";
import { convertImageStudioModel } from "#src/services/imageStudio/convertImageStudioModel";
import { formatConversionReport } from "#src/services/imageStudio/formatConversionReport";
import { runCommand } from "#src/services/timing/runCommand";
import { defineCommand } from "citty";

await runCommand(
  defineCommand({
    args: {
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
        "Convert Z-Image Turbo to int4 and int8 ONNX builds in the machine cache, measure each against PyTorch, and name the smaller build under the bar; needs uv on PATH",
      name: "image-studio:convert",
    },
    async run({ args }) {
      const report = await convertImageStudioModel(args.snapshot);
      console.log(formatConversionReport(report));
      // Every build measuring over the bar is a result to report, not an error in the conversion
      if (report.selected === undefined) process.exitCode = 1;
    },
  }),
);
