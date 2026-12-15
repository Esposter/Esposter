import type { SubCommandsDef } from "citty";
import type { Music } from "genshin-engine";

import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { fitVoiceNoises } from "#src/services/genshinAssets/shared/fitVoiceNoises";
import { readWorldData } from "#src/services/genshinAssets/shared/readWorldData";
import { renderMusicSegments } from "#src/services/genshinParity/music/renderMusicSegments";
import {
  CHROMA_FRAME_LENGTH,
  CHROMA_HOP_LENGTH,
  LISTEN_BAND_CENTRES,
  LISTEN_SAMPLE_RATE,
  LOGIN_MUSIC_SCREEN,
} from "#src/services/genshinParity/shared/constants";
import { computeSpectrogram } from "#src/services/recreation/signal/computeSpectrogram";
import { defineCommand } from "citty";

// Both solves use the current playlist's notes. Pruning and layering happen after the instrument fit, so even
// The reference reading can differ from the stored values.
export const noiseCommand: SubCommandsDef[string] = defineCommand({
  meta: {
    description: "Compare stored voice noise with estimates from the reference and the render using the current notes",
    name: "noise",
  },
  run: async () => {
    const music = await readWorldData<Music>("login/music.json");
    const renders = await renderMusicSegments(DerivedAssetComponent.Login, LOGIN_MUSIC_SCREEN);
    for (const { game, id, index, ours } of renders) {
      const voices = music.segments[index]?.voices ?? [];
      const voiceNotesList = voices.map(({ notes }) =>
        notes.map(({ duration, pitch, start, velocity }) => ({
          amplitude: velocity,
          durationSeconds: duration,
          pitchMidi: pitch,
          startTimeSeconds: start,
        })),
      );
      const length = Math.min(game.length, ours.length);
      const [gameLevels, ourLevels] = [game, ours].map((samples) => {
        const spectrogram = computeSpectrogram(
          samples.subarray(0, length),
          LISTEN_SAMPLE_RATE,
          CHROMA_FRAME_LENGTH,
          CHROMA_HOP_LENGTH,
        );
        return fitVoiceNoises(spectrogram, voiceNotesList).levels;
      });
      console.log(`segment ${id} at source level before live gain, band / stored / reference / rendered`);
      for (const [voice, { instrument, notes }] of voices.entries())
        console.log(
          `  voice ${voice} (${notes.length} retained notes) ${LISTEN_BAND_CENTRES.map((centre, band) => `${centre} Hz ${(instrument.noiseBands[band] ?? 0).toFixed(4)} ${(gameLevels?.[voice]?.[band] ?? 0).toFixed(4)} ${(ourLevels?.[voice]?.[band] ?? 0).toFixed(4)}`).join(", ")}`,
        );
    }
  },
});
