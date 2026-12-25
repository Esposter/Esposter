import type { IconGrid } from "#src/models/genshinAssets/fit/IconGrid";

// The whole cells a drawn mesh is moved by to cover an icon best, `drawn` a wider picture's faces as `projectMesh`
// Gives them: the move whose cells inside the icon's square overlap the icon's over the two together the most, and that
// Share
export const findBestShift = (
  drawn: Int32Array,
  { cells, covered, coveredCount }: IconGrid,
): { columns: number; rows: number; share: number } => {
  const width = Math.sqrt(drawn.length);
  const places: number[] = [];
  for (const [cell, face] of drawn.entries()) if (face >= 0) places.push(cell % width, Math.floor(cell / width));
  let best = { columns: 0, rows: 0, share: 0 };
  for (let rows = 1 - width; rows < cells; rows++)
    for (let columns = 1 - width; columns < cells; columns++) {
      let insideCount = 0;
      let sharedCount = 0;
      for (let place = 0; place < places.length; place += 2) {
        const column = (places[place] ?? 0) + columns;
        const row = (places[place + 1] ?? 0) + rows;
        if (column < 0 || row < 0 || column >= cells || row >= cells) continue;
        insideCount++;
        sharedCount += covered[row * cells + column] ?? 0;
      }
      const share = sharedCount / (coveredCount + insideCount - sharedCount);
      if (share > best.share) best = { columns, rows, share };
    }
  return best;
};
