import { writeLoraSlots } from "#src/services/imageStudio/writeLoraSlots";
import { runCommand } from "#src/services/timing/runCommand";
import { defineCommand } from "citty";

await runCommand(
  defineCommand({
    args: {
      build: {
        description:
          "The build whose denoiser graph the slots are read from, as its folder under the builds, such as int8",
        required: true,
        type: "positional",
      },
    },
    meta: {
      description: "Write the web app's LoRA slot list from a converted build's denoiser graph; needs uv on PATH",
      name: "image-studio:slots",
    },
    async run({ args }) {
      const count = await writeLoraSlots(args.build);
      console.log(`Wrote ${count} LoRA slots`);
    },
  }),
);
