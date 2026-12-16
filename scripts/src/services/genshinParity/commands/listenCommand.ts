import type { SubCommandsDef } from "citty";

import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { formatBands } from "#src/services/genshinParity/commands/formatBands";
import { listenToMusic } from "#src/services/genshinParity/music/listenToMusic";
import { writeParityMusicScores } from "#src/services/genshinParity/music/writeParityMusicScores";
import { LOGIN_MUSIC_SCREEN } from "#src/services/genshinParity/shared/constants";
import { defineCommand } from "citty";

export const listenCommand: SubCommandsDef[string] = defineCommand({
  meta: {
    description:
      "Score the login's music against the game's, segment by segment: pitch agreement and each octave band's distance in decibels",
    name: "listen",
  },
  run: async () => {
    const scores = await listenToMusic(DerivedAssetComponent.Login, LOGIN_MUSIC_SCREEN);
    for (const { control, duration, id, score, sourceIds } of scores)
      console.log(
        `segment ${id} against ${sourceIds.join(", ")} (${duration.toFixed(3)} s), pitch agreement ${score.pitchAgreement.toFixed(6)}, distance ${score.distance.toFixed(3)} dB (${formatBands(score.bandDistances)}), reference delayed 250 ms ${control.pitchAgreement.toFixed(6)} / ${control.distance.toFixed(3)} dB`,
      );
    await writeParityMusicScores(LOGIN_MUSIC_SCREEN, scores);
  },
});
