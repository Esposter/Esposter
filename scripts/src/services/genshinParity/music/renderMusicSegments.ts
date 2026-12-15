import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { GameMusicSegment } from "#src/models/genshinParity/music/GameMusicSegment";
import type { MusicVoice } from "genshin-engine";

import { readGameMusicSegments } from "#src/services/genshinParity/music/readGameMusicSegments";
import { renderMusicOnPage } from "#src/services/genshinParity/music/renderMusicOnPage";
import { UNDRAWN_PAGE_SIZE } from "#src/services/genshinParity/shared/constants";
import { openParityPage } from "#src/services/genshinParity/shared/openParityPage";
import { withFinalizerAsync } from "@esposter/shared";

// Each segment of a component's music that plays anything, our render beside the game's at `LISTEN_SAMPLE_RATE`: ours
// Rendered offline on the parity page by the screen that plays it, through the notes and instruments the screen ships,
// And the game's laid out from its exported sources as the playlist's clips play them (`readGameMusicSegments`). With
// `isLayered` false ours is the synthesizer alone, without the recordings its voices play over it, and a segment
// `segmentVoicesMap` holds plays those voices in place of its own
export const renderMusicSegments = async (
  component: DerivedAssetComponent,
  screen: string,
  isLayered = true,
  segmentVoicesMap: ReadonlyMap<number, MusicVoice[]> = new Map(),
): Promise<(GameMusicSegment & { ours: Float32Array })[]> => {
  const games = await readGameMusicSegments(component);
  const { close, page } = await openParityPage({ height: UNDRAWN_PAGE_SIZE, screen, width: UNDRAWN_PAGE_SIZE });
  return withFinalizerAsync(
    async () => {
      const renders: (GameMusicSegment & { ours: Float32Array })[] = [];
      for (const segment of games) {
        const { index } = segment;
        /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- One device: the one parity page
           renders one segment at a time, on the renderer every render shares */
        const ours = await renderMusicOnPage(page, index, isLayered, segmentVoicesMap.get(index));
        renders.push({ ...segment, ours });
      }
      return renders;
    },
    () => close(),
  );
};
