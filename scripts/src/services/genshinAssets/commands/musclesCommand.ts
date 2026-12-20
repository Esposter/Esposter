import type { SubCommandsDef } from "citty";

import { MUSCLE_CHOICES } from "#src/services/genshinAssets/motion/constants";
import { measureMuscleConversion } from "#src/services/genshinAssets/motion/measureMuscleConversion";
import { readMuscleClips } from "#src/services/genshinAssets/motion/readMuscleClips";
import { readMuscleRig } from "#src/services/genshinAssets/motion/readMuscleRig";
import { defineCommand } from "citty";

export const musclesCommand: SubCommandsDef[string] = defineCommand({
  args: {
    avatar: {
      description: "The Avatar asset AnimeStudio exports as JSON, such as avatars/PlayerGirl/Avatar/<name>.json",
      required: true,
      type: "positional",
    },
    clips: {
      description: "The clips JSON `clips` writes for the same character: Standby and Walk fit, Run and Sprint judge",
      required: true,
      type: "positional",
    },
  },
  meta: {
    description:
      "Measure the muscle conversion of a rig: fit the goals' offsets and scale on two clips, then print each effector's error in centimetres on the fit clips and on the two clips it was not fitted on",
    name: "muscles",
  },
  run: async ({ args }) => {
    const rig = await readMuscleRig(args.avatar);
    const clips = await readMuscleClips(args.clips);
    const measure = measureMuscleConversion(rig, clips, MUSCLE_CHOICES);
    console.log(JSON.stringify(measure, undefined, 2));
  },
});
