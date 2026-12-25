import type { SubCommandsDef } from "citty";

import { GenshinVerb } from "#src/models/GenshinVerb";
import { readGenshinContext } from "#src/services/cli/readGenshinContext";
import { MAX_VOLUME } from "#src/services/constants";
import { checkIsVolume } from "#src/services/playback/checkIsVolume";
import { writeVolume } from "#src/services/playback/writeVolume";
import { defineCommand } from "citty";

export const volumeCommand: SubCommandsDef[string] = defineCommand({
  meta: { name: GenshinVerb.Volume },
  run: async ({ args }) => {
    const { strings } = await readGenshinContext();
    const volume = args._.join(" ");
    if (!checkIsVolume(volume)) {
      console.error(strings.volumeMustBeWholeNumber(MAX_VOLUME));
      process.exitCode = 1;
      return;
    }

    writeVolume(volume);
    console.log(strings.volumeSet(volume));
  },
});
