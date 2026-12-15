import type { MusicComparison } from "#src/models/genshinParity/music/MusicComparison";

import { PARITY_MUSIC_SCORES_PATH } from "#src/services/genshinParity/music/constants";
import { formatBand } from "#src/services/genshinParity/music/formatBand";
import { LISTEN_BAND_CENTRES, LISTEN_SAMPLE_RATE } from "#src/services/genshinParity/shared/constants";
import { writeFile } from "node:fs/promises";

// The committed report of the music's last `listen`, every segment that plays anything, rewritten whole each run
export const writeParityMusicScores = (screen: string, scores: MusicComparison[]): Promise<void> =>
  writeFile(
    PARITY_MUSIC_SCORES_PATH,
    `${[
      "# Parity music scores",
      "",
      `\`pnpm -C scripts genshin:parity listen\` compares each offline render at ${LISTEN_SAMPLE_RATE} Hz with its decoded playlist sources after trimming.`,
      "Live gain, rests and door effects are excluded. The control delays the reference by 250 ms and trims the tail.",
      "Pitch agreement measures the balance of pitch classes, with 1 meaning identical. Lower mean absolute band error is better.",
      "Negative bias means the render is quieter. A control is a comparison point and sets no pass threshold.",
      "",
      "| Segment | Source ids | Seconds | Delayed pitch | Delayed error |",
      "| :------ | :--------- | ------: | ------------: | ------------: |",
      ...scores.map(
        ({ control, duration, id, sourceIds }) =>
          `| \`${id}\` | ${sourceIds.join(", ")} | ${duration.toFixed(3)} | ${control.pitchAgreement.toFixed(6)} | ${control.distance.toFixed(3)} dB |`,
      ),
      "",
      `| Screen | Segment | Pitch agreement | Distance | ${LISTEN_BAND_CENTRES.map((centre) => formatBand(centre)).join(" | ")} |`,
      `| :----- | :------ | --------------: | -------: | ${LISTEN_BAND_CENTRES.map(() => "---:").join(" | ")} |`,
      ...scores.map(
        ({ id, score: { bandDistances, distance, pitchAgreement } }) =>
          `| \`${screen}\` | \`${id}\` | ${pitchAgreement.toFixed(6)} | ${distance.toFixed(3)} dB | ${bandDistances.map((bandDistance) => bandDistance.toFixed(1)).join(" | ")} |`,
      ),
      "",
      `| Screen | Segment | ${LISTEN_BAND_CENTRES.map((centre) => `${formatBand(centre)} bias`).join(" | ")} |`,
      `| :----- | :------ | ${LISTEN_BAND_CENTRES.map(() => "---:").join(" | ")} |`,
      ...scores.map(
        ({ id, score: { bandBiases } }) =>
          `| \`${screen}\` | \`${id}\` | ${bandBiases.map((bias) => bias.toFixed(1)).join(" | ")} |`,
      ),
    ].join("\n")}\n`,
  );
