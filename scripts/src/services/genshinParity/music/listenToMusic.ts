import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { MusicComparison } from "#src/models/genshinParity/music/MusicComparison";

import { computeChromaSpectrogram } from "#src/services/genshinParity/music/computeChromaSpectrogram";
import { renderMusicSegments } from "#src/services/genshinParity/music/renderMusicSegments";
import { scoreMusicSegment } from "#src/services/genshinParity/music/scoreMusicSegment";
import { LISTEN_SAMPLE_RATE } from "#src/services/genshinParity/shared/constants";

// Each segment of a component's music that plays anything, our render scored against the game's
export const listenToMusic = async (component: DerivedAssetComponent, screen: string): Promise<MusicComparison[]> =>
  (await renderMusicSegments(component, screen)).map(({ game, id, ours, sourceIds }) => {
    const reference = computeChromaSpectrogram(game, LISTEN_SAMPLE_RATE);
    // Hold the reference timeline fixed and delay a copy by a quarter second, including the opening silence
    const delay = Math.round(LISTEN_SAMPLE_RATE / 4);
    const delayed = new Float32Array(game.length);
    if (game.length > delay) delayed.set(game.subarray(0, game.length - delay), delay);
    return {
      control: scoreMusicSegment(computeChromaSpectrogram(delayed, LISTEN_SAMPLE_RATE), reference),
      duration: game.length / LISTEN_SAMPLE_RATE,
      id,
      score: scoreMusicSegment(computeChromaSpectrogram(ours, LISTEN_SAMPLE_RATE), reference),
      sourceIds,
    };
  });
